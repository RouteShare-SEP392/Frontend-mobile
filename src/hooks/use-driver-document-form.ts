import { useState } from 'react';
import { Alert } from 'react-native';
import { useMutation } from '@apollo/client/react';
import { SUBMIT_DRIVER_VERIFICATION } from '@/graphql/mutations/driver.mutations';
import type { DriverDocumentType, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { IDENTITY_CARD_PATTERN } from '@/constants/driver-kyc';
import { useAzureUpload } from '@/hooks/use-azure-upload';
import { DRIVER_KYC_REFETCH_QUERIES } from '@/hooks/use-driver-kyc';

const DOCUMENT_LABEL: Record<DriverDocumentType, string> = {
  IDENTITY_CARD: 'CCCD',
  DRIVER_LICENSE: 'GPLX',
};

/**
 * Steps ② CCCD and ③ GPLX. A rejected document is pre-filled with its number
 * so the driver only re-takes what was wrong, but photos must be uploaded again.
 */
export function useDriverDocumentForm(
  type: DriverDocumentType,
  previous: DriverVerificationItem | null,
) {
  const keepPrevious = previous?.status !== 'REJECTED';
  const [documentNumber, setDocumentNumber] = useState(previous?.documentNumber ?? '');
  const [licenseClass, setLicenseClass] = useState<string | null>(previous?.licenseClass ?? null);
  const [frontUrl, setFrontUrl] = useState(keepPrevious ? (previous?.frontPhotoUrl ?? '') : '');
  const [backUrl, setBackUrl] = useState(keepPrevious ? (previous?.backPhotoUrl ?? '') : '');

  const { isUploading, uploadProgress, selectAndUpload } = useAzureUpload();
  const [submitVerification, { loading: submitting }] = useMutation(SUBMIT_DRIVER_VERIFICATION, {
    refetchQueries: DRIVER_KYC_REFETCH_QUERIES,
    awaitRefetchQueries: true,
  });

  const label = DOCUMENT_LABEL[type];

  const uploadFront = async () => {
    const res = await selectAndUpload(type, `Ảnh mặt trước ${label}`);
    if (res) setFrontUrl(res.fileUrl);
  };

  const uploadBack = async () => {
    const res = await selectAndUpload(type, `Ảnh mặt sau ${label}`);
    if (res) setBackUrl(res.fileUrl);
  };

  /** Resolves true when the document was sent for review. */
  const submit = async (): Promise<boolean> => {
    const number = documentNumber.replace(/\s/g, '');

    if (type === 'IDENTITY_CARD' && !IDENTITY_CARD_PATTERN.test(number)) {
      Alert.alert('Số CCCD chưa đúng', 'Số CCCD gồm đúng 12 chữ số.');
      return false;
    }
    if (type === 'DRIVER_LICENSE') {
      if (!licenseClass) {
        Alert.alert('Thiếu thông tin', 'Vui lòng chọn hạng giấy phép lái xe.');
        return false;
      }
      if (number.length < 8) {
        Alert.alert('Số GPLX chưa đúng', 'Vui lòng nhập đầy đủ số trên giấy phép lái xe.');
        return false;
      }
    }
    if (!frontUrl || !backUrl) {
      Alert.alert('Thiếu ảnh', `Vui lòng tải đủ ảnh mặt trước và mặt sau ${label}.`);
      return false;
    }

    try {
      await submitVerification({
        variables: {
          input: {
            type,
            documentNumber: number,
            licenseClass: type === 'DRIVER_LICENSE' ? licenseClass : undefined,
            frontPhotoUrl: frontUrl,
            backPhotoUrl: backUrl,
          },
        },
      });
      return true;
    } catch (err: any) {
      Alert.alert(`Không thể nộp ${label}`, err.message || 'Vui lòng thử lại sau.');
      return false;
    }
  };

  return {
    documentNumber,
    setDocumentNumber,
    licenseClass,
    setLicenseClass,
    frontUrl,
    backUrl,
    uploadFront,
    uploadBack,
    isUploading,
    uploadProgress,
    submitting,
    submit,
  };
}
