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
  { title: string; subtitle: string; numberLabel: string; placeholder: string; maxLength: number }
> = {
  IDENTITY_CARD: {
    title: 'Căn cước công dân',
    subtitle: 'Chụp rõ 2 mặt, không mất góc, không loá sáng.',
    numberLabel: 'Số CCCD (12 chữ số) *',
    placeholder: 'VD: 079201001234',
    maxLength: 12,
  },
  DRIVER_LICENSE: {
    title: 'Giấy phép lái xe',
    subtitle: 'Hạng bằng phải phù hợp với loại xe bạn sẽ đăng ký.',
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
        className="flex-1 px-5 pt-5"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-lg font-bold text-ink">{copy.title}</Text>
        <Text className="text-xs text-muted mt-1 mb-4">{copy.subtitle}</Text>

        {previous?.status === 'REJECTED' && (
          <View className="mb-4">
            <RejectionNotice reason={previous.rejectReason} />
          </View>
        )}

        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-6">
          {type === 'DRIVER_LICENSE' && (
            <View className="mb-4">
              <Text className="text-xs font-bold text-ink mb-1">Hạng bằng lái *</Text>
              <LicenseClassPicker value={form.licenseClass} onChange={form.setLicenseClass} />
            </View>
          )}

          <Text className="text-xs font-bold text-ink mb-1">{copy.numberLabel}</Text>
          <TextInput
            value={form.documentNumber}
            onChangeText={form.handleDocumentNumberChange}
            keyboardType="number-pad"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={copy.maxLength}
            placeholder={copy.placeholder}
            className={`bg-canvas border rounded-xl px-4 py-3 text-sm text-ink mb-1 ${
              form.validation.error
                ? 'border-red-400'
                : form.validation.isValid
                  ? 'border-emerald-500'
                  : 'border-gray-200'
            }`}
          />
          <View className="mb-4">
            {form.validation.error ? (
              <Text className="text-[11px] text-red-500">{form.validation.error}</Text>
            ) : form.validation.isValid ? (
              <Text className="text-[11px] text-emerald-600 font-medium">
                {type === 'IDENTITY_CARD' ? '✓ Số CCCD hợp lệ' : '✓ Số GPLX hợp lệ'}
              </Text>
            ) : (
              <Text className="text-[11px] text-gray-400">
                {type === 'IDENTITY_CARD'
                  ? 'Gồm đúng 12 chữ số'
                  : 'Gồm từ 9 đến 12 chữ số in trên bằng lái'}
              </Text>
            )}
          </View>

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
