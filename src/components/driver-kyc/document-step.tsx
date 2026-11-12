import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import type { DriverDocumentType, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { useDriverDocumentForm } from '@/hooks/use-driver-document-form';
import { LicenseClassPicker } from './license-class-picker';
import { PhotoUploadField } from './photo-upload-field';
import { RejectionNotice } from './rejection-notice';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';

const COPY: Record<
  DriverDocumentType,
  { numberLabel: string; placeholder: string; maxLength: number }
> = {
  IDENTITY_CARD: {
    numberLabel: 'Số CCCD (12 chữ số) *',
    placeholder: 'VD: 079201001234',
    maxLength: 12,
  },
  DRIVER_LICENSE: {
    numberLabel: 'Số GPLX *',
    placeholder: 'Số in trên thẻ GPLX',
    maxLength: 15,
  },
};

interface Props {
  type: DriverDocumentType;
  previous: DriverVerificationItem | null;
  onDone: () => void;
  onBack?: () => void;
}

export function DocumentStep({ type, previous, onDone, onBack }: Props) {
  const form = useDriverDocumentForm(type, previous);
  const copy = COPY[type];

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
        {previous?.status === 'REJECTED' && (
          <View className="mb-3">
            <RejectionNotice reason={previous.rejectReason} />
          </View>
        )}

        <View className="bg-white rounded-2xl p-4 border border-gray-100 mb-6">
          {type === 'DRIVER_LICENSE' && (
            <View className="mb-4">
              <Text className="text-xs font-bold text-ink mb-1.5">Hạng bằng lái *</Text>
              <LicenseClassPicker value={form.licenseClass} onChange={form.setLicenseClass} />
            </View>
          )}

          <Text className="text-xs font-bold text-ink mb-1.5">{copy.numberLabel}</Text>
          <TextInput
            value={form.documentNumber}
            onChangeText={form.handleDocumentNumberChange}
            keyboardType="number-pad"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={copy.maxLength}
            placeholder={copy.placeholder}
            className={`bg-canvas border rounded-xl px-4 py-3 text-sm text-ink ${
              form.validation.error
                ? 'border-red-400'
                : form.validation.isValid
                  ? 'border-brand-700'
                  : 'border-gray-200'
            }`}
          />
          {form.validation.error ? (
            <Text className="text-[11px] text-red-500 mt-1 mb-3">{form.validation.error}</Text>
          ) : (
            <View className="mb-4" />
          )}

          <View className="flex-row">
            <View className="flex-1 mr-3">
              <PhotoUploadField
                label="Mặt trước *"
                uri={form.frontUrl}
                onPress={form.uploadFront}
                disabled={form.isUploading}
              />
            </View>
            <PhotoUploadField
              label="Mặt sau *"
              uri={form.backUrl}
              onPress={form.uploadBack}
              disabled={form.isUploading}
            />
          </View>
        </View>
      </ScrollView>
      <StepFooter
        primaryLabel={previous?.status === 'REJECTED' ? 'Nộp lại' : 'Nộp & tiếp tục'}
        onPrimary={handleNext}
        loading={form.submitting}
        disabled={form.isUploading}
        secondaryLabel={onBack ? 'Quay lại' : undefined}
        onSecondary={onBack}
      />
    </>
  );
}
