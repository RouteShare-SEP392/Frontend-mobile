import React from 'react';
import { Image, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/primitives';
import { LoadingState } from '@/components/ui/states';
import { KycStatusBadge } from '@/components/driver-kyc/kyc-status-badge';
import { AttentionPill } from '@/components/driver-kyc/document-row';
import { RejectionNotice } from '@/components/driver-kyc/rejection-notice';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { confirmDialog } from '@/lib/dialog';
import { documentAttention, documentTitle, formatFullDate } from '@/lib/driver-document';
import type { DriverVerificationItem } from '@/graphql/queries/driver.queries';

type Params = { type?: 'identity' | 'license'; licenseClass?: string; id?: string };

function Photo({ label, uri }: { label: string; uri?: string | null }) {
  return (
    <View className="flex-1">
      <Text className="mb-1.5 text-xs font-semibold text-muted">{label}</Text>
      {uri ? (
        <Image
          source={{ uri }}
          accessibilityLabel={label}
          className="h-28 w-full rounded-xl border border-border bg-surface-muted"
          resizeMode="cover"
        />
      ) : (
        <View className="h-28 w-full items-center justify-center rounded-xl border border-dashed border-border-strong bg-canvas">
          <Text className="text-xs text-muted">Chưa có ảnh</Text>
        </View>
      )}
    </View>
  );
}

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View
      className={`flex-row items-center justify-between px-4 py-3 ${last ? '' : 'border-b border-border'}`}
    >
      <Text className="text-sm text-muted">{label}</Text>
      <Text className="ml-3 flex-1 text-right text-sm font-semibold text-ink">{value}</Text>
    </View>
  );
}

/** Detail of one CCCD or GPLX: photos, number, dates and the update/resubmit action. */
export default function DriverDocumentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const { summary, initialLoading } = useDriverKyc();
  const [now] = React.useState(() => Date.now());

  // A licence is looked up by class first, so the newest submission shows after an update.
  const doc: DriverVerificationItem | null =
    params.type === 'identity'
      ? summary.identity
      : (summary.licenses.find(
          (l) => params.licenseClass && l.licenseClass === params.licenseClass,
        ) ??
        summary.licenses.find((l) => l.id === params.id) ??
        null);

  const header = <ScreenHeader title={doc ? documentTitle(doc) : 'Giấy tờ tài xế'} />;

  if (initialLoading) {
    return (
      <Screen header={header}>
        <LoadingState message="Đang tải giấy tờ..." />
      </Screen>
    );
  }
  if (!doc) {
    return (
      <Screen header={header} contentClassName="p-4">
        <EmptyState
          art="shield"
          title="Không tìm thấy giấy tờ"
          body="Giấy tờ này không còn trong hồ sơ của bạn."
        />
      </Screen>
    );
  }

  const isIdentity = doc.type === 'IDENTITY_CARD';
  const shortName = isIdentity ? 'CCCD' : 'GPLX';
  const attention = documentAttention(doc, now);
  const step = isIdentity ? 'identity' : 'license';

  const openStep = (mode?: 'update') =>
    router.push({
      pathname: '/driver-onboarding',
      params: { step, ...(isIdentity ? {} : { licenseId: doc.id }), ...(mode ? { mode } : {}) },
    });

  const footer =
    doc.status === 'REJECTED' ? (
      <Button onPress={() => openStep()} variant="danger" size="lg" fullWidth>
        Nộp lại {shortName}
      </Button>
    ) : (
      <Button
        onPress={() =>
          confirmDialog({
            title: `Cập nhật ${shortName}?`,
            message: 'Bạn sẽ chụp lại giấy tờ mới. Bản cập nhật sẽ được gửi để duyệt lại.',
            confirmText: 'Cập nhật',
            onConfirm: () => openStep('update'),
          })
        }
        size="lg"
        fullWidth
      >
        Cập nhật {shortName}
      </Button>
    );

  return (
    <Screen header={header} footer={footer} scroll contentClassName="p-4 gap-4">
      <View className="flex-row flex-wrap items-center gap-2">
        <KycStatusBadge status={doc.status} />
        {attention === 'EXPIRING' || attention === 'EXPIRED' ? (
          <AttentionPill attention={attention} />
        ) : null}
      </View>

      {doc.status === 'REJECTED' && <RejectionNotice reason={doc.rejectReason} />}

      <View className="flex-row gap-3">
        <Photo label="Mặt trước" uri={doc.frontPhotoUrl} />
        <Photo label="Mặt sau" uri={doc.backPhotoUrl} />
      </View>

      <View className="overflow-hidden rounded-2xl border border-border bg-surface">
        <InfoRow label={isIdentity ? 'Số CCCD' : 'Số GPLX'} value={doc.documentNumber} />
        {!isIdentity && (
          <>
            <InfoRow label="Hạng" value={doc.licenseClass || 'Chưa có'} />
            <InfoRow label="Ngày cấp" value={formatFullDate(doc.issuedAt) || 'Chưa cập nhật'} />
            <InfoRow
              label="Hạn dùng"
              value={formatFullDate(doc.expiresAt) || 'Chưa cập nhật'}
              last={!doc.createdAt}
            />
          </>
        )}
        {doc.createdAt ? (
          <InfoRow label="Ngày nộp" value={formatFullDate(doc.createdAt)} last />
        ) : null}
      </View>
    </Screen>
  );
}
