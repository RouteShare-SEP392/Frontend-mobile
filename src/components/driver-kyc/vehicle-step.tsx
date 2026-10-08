import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import type { VehicleItem, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { getVehicleTypesForLicenses } from '@/lib/driver-kyc';
import { useVehicleForm } from '@/hooks/use-vehicle-form';
import { RejectionNotice } from './rejection-notice';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';
import { VehicleFormFields } from './vehicle-form-fields';

interface Props {
  /** Class of the driver's latest GPLX — narrows the vehicle types offered. */
  licenseClass?: string | null;
  /** Or list of all driver licenses */
  licenseClasses?: (DriverVerificationItem | string | null | undefined)[];
  /** Resubmitting the registration paper of this vehicle instead of adding a new one. */
  existingVehicle?: VehicleItem | null;
  onDone: () => void;
  /** "Để sau" — only offered in the wizard, not when resubmitting. */
  onSkip?: () => void;
}

export function VehicleStep({
  licenseClass,
  licenseClasses,
  existingVehicle,
  onDone,
  onSkip,
}: Props) {
  const allLicenses = licenseClasses ?? (licenseClass ? [licenseClass] : []);
  const allowedTypes = getVehicleTypesForLicenses(allLicenses);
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
            allLicenses.length > 0 && allowedTypes.length < 3
              ? `Chỉ hiện loại xe phù hợp với bằng lái của bạn.`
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
