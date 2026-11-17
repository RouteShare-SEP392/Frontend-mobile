import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Check } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import type { VehicleItem, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { getVehicleTypesForLicenses } from '@/lib/driver-kyc';
import { useVehicleForm } from '@/hooks/use-vehicle-form';
import { RejectionNotice } from './rejection-notice';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';
import { VehicleFormFields } from './vehicle-form-fields';

interface Props {
  licenseClass?: string | null;
  licenseClasses?: (DriverVerificationItem | string | null | undefined)[];
  existingVehicle?: VehicleItem | null;
  /** Last step of a first registration: ask the driver to confirm the data is accurate. */
  requireConsent?: boolean;
  onDone: () => void;
  onSkip?: () => void;
  /** Back to the previous screen; takes the place of "Để sau" when given. */
  onBack?: () => void;
}

export function VehicleStep({
  licenseClass,
  licenseClasses,
  existingVehicle,
  requireConsent = false,
  onDone,
  onSkip,
  onBack,
}: Props) {
  const [consented, setConsented] = useState(false);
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
        className="flex-1 px-5 pt-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {existingVehicle && (
          <Text className="text-sm font-semibold text-ink mb-3">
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
        {requireConsent && (
          <Pressable
            onPress={() => setConsented((c) => !c)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: consented }}
            className="mb-6 flex-row items-start rounded-2xl border border-border bg-surface p-4"
          >
            <View
              className={`mr-3 mt-0.5 h-5 w-5 items-center justify-center rounded-md border-2 ${
                consented ? 'border-primary bg-primary' : 'border-border-strong bg-surface'
              }`}
            >
              {consented ? <Icon icon={Check} size="xs" tone="on-primary" /> : null}
            </View>
            <Text className="flex-1 text-sm text-ink">
              Tôi cam kết các thông tin và giấy tờ đã cung cấp là chính xác, và là chủ xe hoặc được
              chủ xe cho phép sử dụng xe để đi chung.
            </Text>
          </Pressable>
        )}
      </ScrollView>
      <StepFooter
        primaryLabel={existingVehicle ? 'Nộp cà-vẹt' : 'Gửi hồ sơ'}
        onPrimary={handleNext}
        loading={form.submitting}
        disabled={form.isUploading || (requireConsent && !consented)}
        secondaryLabel={onBack ? 'Quay lại' : onSkip ? 'Để sau' : undefined}
        onSecondary={onBack ?? onSkip}
      />
    </>
  );
}
