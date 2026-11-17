import { useState } from 'react';
import { notifyDialog } from '@/lib/dialog';
import { useMutation } from '@apollo/client/react';
import { SUBMIT_DRIVER_VERIFICATION } from '@/graphql/mutations/driver.mutations';
import type { DriverDocumentType, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { useAzureUpload } from '@/hooks/use-azure-upload';
import { DRIVER_KYC_REFETCH_QUERIES } from '@/hooks/use-driver-kyc';
import { toStorageSubmitKey } from '@/utils/storage-key';

const DOCUMENT_LABEL: Record<DriverDocumentType, string> = {
  IDENTITY_CARD: 'CCCD',
  DRIVER_LICENSE: 'GPLX',
};

/**
 * Steps ② CCCD and ③ GPLX. A rejected document is pre-filled with its number
 * so the driver only re-takes what was wrong, but photos must be uploaded again.
 * `update` replaces a pending/approved document: same rule (number kept, new photos),
 * submitted through the existing submitDriverVerification as a new review row.
 */
export function useDriverDocumentForm(
  type: DriverDocumentType,
  previous: DriverVerificationItem | null,
  { update = false }: { update?: boolean } = {},
) {
  const keepPrevious = !update && previous?.status !== 'REJECTED';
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

  const handleDocumentNumberChange = (raw: string) => {
    // Chỉ nhận chữ số, tự động lọc khoảng cách và ký tự lạ
    const digits = raw.replace(/\D/g, '');
    setDocumentNumber(digits);
  };

  const validation = (() => {
    const num = documentNumber.trim();
    if (!num) return { isValid: false, error: null };
    if (type === 'IDENTITY_CARD') {
      if (num.length < 12) {
        return { isValid: false, error: `Cần đủ 12 số (${num.length}/12)` };
      }
      if (num.length > 12 || /^(\d)\1{11}$/.test(num)) {
        return { isValid: false, error: 'Số CCCD không hợp lệ' };
      }
      return { isValid: true, error: null };
    }
    if (type === 'DRIVER_LICENSE') {
      if (num.length < 9) {
        return { isValid: false, error: `Cần 9-12 số` };
      }
      if (num.length > 12 || /^(\d)\1{8,}$/.test(num)) {
        return { isValid: false, error: 'Số GPLX không hợp lệ' };
      }
      return { isValid: true, error: null };
    }
    return { isValid: true, error: null };
  })();

  /**
   * Revisiting an already-submitted (pending/approved) document via "Quay lại" without
   * editing it: continuing must not create a duplicate review row.
   */
  const unchanged =
    keepPrevious &&
    !!previous &&
    documentNumber.trim() === (previous.documentNumber ?? '') &&
    (type !== 'DRIVER_LICENSE' || licenseClass === (previous.licenseClass ?? null)) &&
    frontUrl === (previous.frontPhotoUrl ?? '') &&
    backUrl === (previous.backPhotoUrl ?? '');

  /** Resolves true when the document was sent for review (or is already under review unchanged). */
  const submit = async (): Promise<boolean> => {
    if (unchanged) return true;
    const number = documentNumber.trim();

    if (type === 'IDENTITY_CARD') {
      if (number.length !== 12 || /^(\d)\1{11}$/.test(number)) {
        notifyDialog('Số CCCD chưa đúng', 'Số Căn cước công dân phải gồm đúng 12 chữ số.');
        return false;
      }
    }
    if (type === 'DRIVER_LICENSE') {
      if (!licenseClass) {
        notifyDialog('Thiếu thông tin', 'Vui lòng chọn hạng giấy phép lái xe.');
        return false;
      }
      if (number.length < 9 || number.length > 12 || /^(\d)\1{8,}$/.test(number)) {
        notifyDialog('Số GPLX chưa đúng', 'Số Giấy phép lái xe phải gồm từ 9 đến 12 chữ số.');
        return false;
      }
    }
    if (!frontUrl || !backUrl) {
      notifyDialog('Thiếu ảnh', `Vui lòng tải đủ ảnh mặt trước và mặt sau ${label}.`);
      return false;
    }

    try {
      await submitVerification({
        variables: {
          input: {
            type,
            documentNumber: number,
            licenseClass: type === 'DRIVER_LICENSE' ? licenseClass : undefined,
            frontPhotoUrl: toStorageSubmitKey(frontUrl)!,
            backPhotoUrl: toStorageSubmitKey(backUrl)!,
          },
        },
      });
      return true;
    } catch (err: any) {
      if (update) {
        notifyDialog(
          `Chưa gửi được bản cập nhật ${label}`,
          'Hệ thống chưa nhận bản cập nhật giấy tờ. Giấy tờ hiện tại của bạn vẫn giữ nguyên, vui lòng thử lại sau.',
        );
      } else {
        notifyDialog(`Không thể nộp ${label}`, err.message || 'Vui lòng thử lại sau.');
      }
      return false;
    }
  };

  return {
    documentNumber,
    setDocumentNumber,
    handleDocumentNumberChange,
    validation,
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
    unchanged,
  };
}
