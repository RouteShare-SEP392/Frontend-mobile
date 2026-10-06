import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import type { VehicleItem } from '@/graphql/queries/driver.queries';
import { getVehicleTypesForLicense } from '@/lib/driver-kyc';
import { useVehicleForm } from '@/hooks/use-vehicle-form';
import { RejectionNotice } from './rejection-notice';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';
import { VehicleFormFields } from './vehicle-form-fields';

interface Props {
  /** Class of the driver's latest GPLX — narrows the vehicle types offered. */
  licenseClass?: string | null;
  /** Resubmitting the registration paper of this vehicle instead of adding a new one. */
  existingVehicle?: VehicleItem | null;
  onDone: () => void;
  /** "Để sau" — only offered in the wizard, not when resubmitting. */
  onSkip?: () => void;
}

export function VehicleStep({ licenseClass, existingVehicle, onDone, onSkip }: Props) {
  const allowedTypes = getVehicleTypesForLicense(licenseClass);
  const form = useVehicleForm({ allowedTypes, existingVehicleId: existingVehicle?.id });

  const handleNext = async () => {
    if (await form.submit()) onDone();
  };

  return (
    <>
      {form.isUploading && <UploadProgressBanner message={form.uploadProgress} />}
      <ScrollView
        className="flex-1 px-5 pt-5"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-lg font-bold text-ink">
          {existingVehicle ? 'Nộp lại cà-vẹt xe' : 'Phương tiện của bạn'}
        </Text>
        <Text className="text-xs text-muted mt-1 mb-4">
          {existingVehicle
            ? `${existingVehicle.make} ${existingVehicle.model} · ${existingVehicle.plateNumber}`
            : 'Xe dùng để chở hành khách đi cùng. Bạn có thể thêm xe khác sau.'}
        </Text>

        {existingVehicle?.verificationStatus === 'REJECTED' && (
          <View className="mb-4">
            <RejectionNotice reason={existingVehicle.rejectReason} />
          </View>
        )}

        <VehicleFormFields
          form={form}
          allowedTypes={allowedTypes}
          licenseHint={
            licenseClass && allowedTypes.length < 3
              ? `Chỉ hiện loại xe phù hợp với bằng hạng ${licenseClass}.`
              : undefined
          }
        />
      </ScrollView>
      <StepFooter
        primaryLabel={existingVehicle ? 'Nộp lại' : 'Hoàn tất'}
        onPrimary={handleNext}
        loading={form.submitting}
        disabled={form.isUploading}
        secondaryLabel={onSkip ? 'Để sau' : undefined}
        onSecondary={onSkip}
      />
    </>
  );
}
