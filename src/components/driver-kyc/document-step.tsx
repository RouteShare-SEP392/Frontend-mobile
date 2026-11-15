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
  /** Replace a pending/approved document instead of a first or rejected submission. */
  update?: boolean;
  onDone: () => void;
  onBack?: () => void;
}

export function DocumentStep({ type, previous, update = false, onDone, onBack }: Props) {
  const form = useDriverDocumentForm(type, previous, { update });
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
        {update && (
          <View className="mb-3 rounded-2xl border border-info-soft bg-info-soft px-4 py-3">
            <Text className="text-sm font-bold text-info-strong">
              Cập nhật {type === 'IDENTITY_CARD' ? 'căn cước công dân' : 'giấy phép lái xe'}
            </Text>
            <Text className="mt-1 text-xs text-ink">
              Sửa số nếu bạn đã đổi thẻ mới và chụp lại cả hai mặt. Bản cập nhật sẽ được gửi để
              duyệt lại.
            </Text>
          </View>
        )}
        {!update && previous?.status === 'REJECTED' && (
          <View className="mb-3">
            <RejectionNotice reason={previous.rejectReason} />
          </View>
        )}

        <View className="bg-surface rounded-2xl p-4 border border-border mb-6">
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
                ? 'border-danger'
                : form.validation.isValid
                  ? 'border-primary'
                  : 'border-border'
            }`}
          />
          {form.validation.error ? (
            <Text className="text-[11px] text-danger mt-1 mb-3">{form.validation.error}</Text>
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
        primaryLabel={
          update ? 'Gửi cập nhật' : previous?.status === 'REJECTED' ? 'Nộp lại' : 'Nộp & tiếp tục'
        }
        onPrimary={handleNext}
        loading={form.submitting}
        disabled={form.isUploading}
        secondaryLabel={onBack ? 'Quay lại' : undefined}
        onSecondary={onBack}
      />
    </>
  );
}
