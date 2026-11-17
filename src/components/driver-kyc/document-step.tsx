import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import type { DriverDocumentType, DriverVerificationItem } from '@/graphql/queries/driver.queries';
import { useDriverDocumentForm } from '@/hooks/use-driver-document-form';
import { LicenseClassPicker } from './license-class-picker';
import { CaptureTips, DocumentPhotoSlot } from './capture-guide';
import { RejectionNotice } from './rejection-notice';
import { StepFooter } from './step-footer';
import { UploadProgressBanner } from './upload-progress-banner';

const COPY: Record<
  DriverDocumentType,
  { heading: string; short: string; numberLabel: string; placeholder: string; maxLength: number }
> = {
  IDENTITY_CARD: {
    heading: 'Chụp căn cước công dân',
    short: 'CCCD',
    numberLabel: 'Số CCCD (12 chữ số) *',
    placeholder: 'VD: 079201001234',
    maxLength: 12,
  },
  DRIVER_LICENSE: {
    heading: 'Chụp giấy phép lái xe',
    short: 'GPLX',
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

        {!update && (
          <View className="mb-4">
            <Text className="text-xl font-bold text-ink">{copy.heading}</Text>
            <Text className="mt-1 text-sm text-muted">
              Chụp rõ 2 mặt, sau đó kiểm tra lại thông tin trên thẻ.
            </Text>
          </View>
        )}

        <CaptureTips />

        <View className="mt-5 gap-4">
          <DocumentPhotoSlot
            label={`Mặt trước ${copy.short}`}
            uri={form.frontUrl}
            onPress={form.uploadFront}
            disabled={form.isUploading}
          />
          <DocumentPhotoSlot
            label={`Mặt sau ${copy.short}`}
            uri={form.backUrl}
            onPress={form.uploadBack}
            disabled={form.isUploading}
          />
        </View>

        <Text className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wider text-muted">
          Thông tin trên thẻ
        </Text>
        <View className="mb-6 rounded-2xl border border-border bg-surface p-4">
          {type === 'DRIVER_LICENSE' && (
            <View className="mb-4">
              <Text className="mb-1.5 text-xs font-bold text-ink">Hạng bằng lái *</Text>
              <LicenseClassPicker value={form.licenseClass} onChange={form.setLicenseClass} />
            </View>
          )}

          <Text className="mb-1.5 text-xs font-bold text-ink">{copy.numberLabel}</Text>
          <TextInput
            value={form.documentNumber}
            onChangeText={form.handleDocumentNumberChange}
            keyboardType="number-pad"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={copy.maxLength}
            placeholder={copy.placeholder}
            className={`rounded-xl border bg-canvas px-4 py-3 text-sm text-ink ${
              form.validation.error
                ? 'border-danger'
                : form.validation.isValid
                  ? 'border-primary'
                  : 'border-border'
            }`}
          />
          {form.validation.error ? (
            <Text className="mt-1 text-xs text-danger">{form.validation.error}</Text>
          ) : null}
        </View>
      </ScrollView>
      <StepFooter
        primaryLabel={
          update ? 'Gửi cập nhật' : previous?.status === 'REJECTED' ? 'Nộp lại' : 'Gửi duyệt'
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
