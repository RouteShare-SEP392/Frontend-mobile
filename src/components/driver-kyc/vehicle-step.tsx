import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import type { VehicleItem, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { getVehicleTypesForLicenses } from '@/lib/driver-kyc';
import { useVehicleForm } from '@/hooks/use-vehicle-form';
import { RejectionNotice } from './rejection-notice';
import { StepHeading } from './step-heading';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';
import { VehicleFormFields } from './vehicle-form-fields';

interface Props {
  licenseClass?: string | null;
  licenseClasses?: (DriverVerificationItem | string | null | undefined)[];
  existingVehicle?: VehicleItem | null;
  onDone: () => void;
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

        <VehicleFormFields
          form={form}
          allowedTypes={allowedTypes}
          licenseHint={
            allLicenses.length > 0 && allowedTypes.length < 3
              ? 'Chỉ hiện loại xe phù hợp với bằng lái của bạn.'
              : undefined
          }
        />
      </ScrollView>
      <StepFooter
        primaryLabel={existingVehicle ? 'Nộp cà-vẹt' : 'Hoàn tất'}
        onPrimary={handleNext}
        loading={form.submitting}
        disabled={form.isUploading}
        secondaryLabel={onSkip ? 'Để sau' : undefined}
        onSecondary={onSkip}
      />
    </>
  );
}
