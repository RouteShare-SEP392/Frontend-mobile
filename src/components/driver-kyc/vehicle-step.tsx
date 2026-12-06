import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import type { VehicleItem, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { getVehicleTypesForLicenses, latestVerification } from '@/lib/driver-kyc';
import { useVehicleForm } from '@/hooks/use-vehicle-form';
import { RejectionNotice } from './rejection-notice';
import { StepHeading } from './step-heading';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';
import { VehicleFormFields } from './vehicle-form-fields';

interface Props {
  licenses?: DriverVerificationItem[];
  existingVehicle?: VehicleItem | null;
  onDone: () => void;
  onSkip?: () => void;
}

export function VehicleStep({ licenses = [], existingVehicle, onDone, onSkip }: Props) {
  const allowedTypes = getVehicleTypesForLicenses(licenses);
  const previousRegistration = latestVerification(
    (existingVehicle?.verifications ?? []).filter((v) => v.documentType === 'VEHICLE_REGISTRATION'),
  );
  const form = useVehicleForm({
    allowedTypes,
    existingVehicleId: existingVehicle?.id,
    previousRegistration,
  });

  const handleNext = async () => {
    if (await form.submit()) onDone();
  };

  const blocked = !existingVehicle && allowedTypes.length === 0;
  return (
    <>
      {form.isUploading && <UploadProgressBanner message={form.uploadProgress} />}
      <ScrollView
        className="flex-1 px-5 pt-5"
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <StepHeading step="vehicle" />
        {existingVehicle && (
          <Text className="text-base font-semibold text-ink mb-4">
            {existingVehicle.make} {existingVehicle.model} · {existingVehicle.plateNumber}
          </Text>
        )}

        {existingVehicle?.verificationStatus === 'REJECTED' && (
          <View className="mb-3">
            <RejectionNotice reason={existingVehicle.rejectReason} />
          </View>
        )}

        {blocked ? (
          <Text className="text-sm text-muted">
            Bạn cần giấy phép lái xe đã được duyệt trước khi đăng ký xe. Xem trạng thái trong Hồ sơ
            tài xế.
          </Text>
        ) : (
          <VehicleFormFields
            form={form}
            allowedTypes={allowedTypes}
            licenseHint={
              !existingVehicle && allowedTypes.length < 3
                ? allowedTypes.includes('MOTORBIKE')
                  ? 'Chỉ hiện loại xe phù hợp với bằng lái của bạn.'
                  : 'Bổ sung bằng lái xe máy (A1, A2 hoặc A) trong Hồ sơ tài xế để đăng ký xe máy.'
                : undefined
            }
          />
        )}
        {form.registrationUnchanged && (
          <Text className="text-sm text-muted mt-4 leading-5">
            Đây là cà-vẹt bạn đã nộp. Sửa số hoặc chụp lại ảnh để gửi bản cập nhật.
          </Text>
        )}
      </ScrollView>
      <StepFooter
        primaryLabel={existingVehicle ? 'Nộp cà-vẹt' : 'Hoàn tất'}
        onPrimary={handleNext}
        loading={form.submitting}
        disabled={blocked || form.isUploading || form.registrationUnchanged}
        secondaryLabel={onSkip ? 'Để sau' : undefined}
        onSecondary={onSkip}
      />
    </>
  );
}
