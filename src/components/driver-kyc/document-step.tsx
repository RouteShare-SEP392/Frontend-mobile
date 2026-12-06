import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import type { DriverDocumentType, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { useDriverDocumentForm } from '@/hooks/use-driver-document-form';
import { LicenseClassPicker } from './license-class-picker';
import { PhotoUploadField } from './photo-upload-field';
import { RejectionNotice } from './rejection-notice';
import { FIELD_INPUT_CLASS, FieldLabel, StepHeading } from './step-heading';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';
import { KycStatusBadge } from './kyc-status-badge';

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

  if (
    type === 'DRIVER_LICENSE' &&
    !update &&
    (previous?.status === 'APPROVED' || previous?.status === 'PENDING')
  ) {
    return (
      <>
        <ScrollView className="flex-1 px-5 pt-5">
          <StepHeading step="license" />
          <View className="flex-row flex-wrap items-center gap-2">
            {previous.licenseClass && (
              <Text className="font-semibold text-ink">Hạng {previous.licenseClass}</Text>
            )}
            <KycStatusBadge status={previous.status} />
          </View>
        </ScrollView>
        <StepFooter primaryLabel="Tiếp tục" onPrimary={onDone} />
      </>
    );
  }

  return (
    <>
      {form.isUploading && <UploadProgressBanner message={form.uploadProgress} />}
      <ScrollView
        className="flex-1 px-5 pt-5"
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <StepHeading step={type === 'IDENTITY_CARD' ? 'identity' : 'license'} />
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

        <View>
          {type === 'DRIVER_LICENSE' && (
            <View className="mb-5">
              <FieldLabel>Hạng bằng lái *</FieldLabel>
              <LicenseClassPicker value={form.licenseClass} onChange={form.setLicenseClass} />
            </View>
          )}

          <FieldLabel>{copy.numberLabel}</FieldLabel>
          <TextInput
            value={form.documentNumber}
            onChangeText={form.handleDocumentNumberChange}
            keyboardType="number-pad"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={copy.maxLength}
            placeholder={copy.placeholder}
            className={`${FIELD_INPUT_CLASS} ${
              form.validation.error
                ? 'border-danger'
                : form.validation.isValid
                  ? 'border-primary'
                  : ''
            }`}
          />
          {form.validation.error ? (
            <Text className="text-xs text-danger mt-1.5 mb-4">{form.validation.error}</Text>
          ) : (
            <View className="mb-6" />
          )}

          <View className="bg-info-soft rounded-xl px-4 py-3 mb-4">
            <Text className="text-sm text-ink leading-5">
              Chụp rõ nét, đủ 4 góc thẻ và không bị lóa sáng.
            </Text>
          </View>
          <View className={type === 'DRIVER_LICENSE' ? 'flex-row gap-3' : 'gap-5'}>
            <View className={type === 'DRIVER_LICENSE' ? 'min-w-0 flex-1' : undefined}>
              <PhotoUploadField
                card
                label="Mặt trước *"
                uri={form.frontUrl}
                onPress={form.uploadFront}
                disabled={form.isUploading}
              />
            </View>
            <View className={type === 'DRIVER_LICENSE' ? 'min-w-0 flex-1' : undefined}>
              <PhotoUploadField
                card
                label="Mặt sau *"
                uri={form.backUrl}
                onPress={form.uploadBack}
                disabled={form.isUploading}
              />
            </View>
          </View>
        </View>
      </ScrollView>
      <StepFooter
        primaryLabel={
          update
            ? 'Gửi cập nhật'
            : form.unchanged
              ? 'Tiếp tục'
              : previous?.status === 'REJECTED'
                ? 'Nộp lại'
                : 'Nộp & tiếp tục'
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
