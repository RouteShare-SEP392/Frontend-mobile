import React, { useState } from 'react';
import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Clock3, MapPin, Phone } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import type { ActiveTripView } from '@/types/active-trip';
import { activeTime } from '@/lib/active-trip-presentation';
import { colors } from '@/theme/colors';

export function ActiveTripNextStop({ view, fresh }: { view: ActiveTripView; fresh: boolean }) {
  const next = view.milestones[0];
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  if (!next) return null;
  const labels: Record<string, string> = {
    PICKUP: 'Đón khách',
    DROPOFF: 'Trả khách',
    REST: 'Nghỉ',
    DESTINATION: 'Điểm đến',
  };
  const phone = next.passengerPhone?.replace(/[\s().-]/g, '');
  const callable = phone && /^\+?\d{8,15}$/.test(phone);
  const avatar = next.passengerAvatarUrl;
  return (
    <View>
      <View style={s.typeRow}>
        <Icon icon={MapPin} size="sm" tone="primary" />
        <Text style={s.type}>{labels[next.type] ?? 'Điểm tiếp theo'}</Text>
        {fresh && view.distanceToNextMeters != null && (
          <Text style={s.distance}>{(view.distanceToNextMeters / 1000).toFixed(1)} km</Text>
        )}
      </View>
      <Text style={s.place}>{next.label}</Text>
      <View style={s.times}>
        <Icon icon={Clock3} size="xs" tone="muted" />
        {!!next.appointment && (
          <Text style={s.muted}>
            Hẹn <Text style={s.time}>{activeTime(next.appointment)}</Text> ·{' '}
          </Text>
        )}
        <Text style={s.muted}>
          Xe tới{' '}
          <Text style={s.time}>{fresh && next.eta ? activeTime(next.eta) : 'Đang cập nhật'}</Text>
        </Text>
      </View>
      {!!next.passengerName && (
        <View style={s.customer}>
          {avatar && failedAvatar !== avatar ? (
            <Image
              accessibilityLabel={`Ảnh ${next.passengerName}`}
              source={{ uri: avatar }}
              style={s.avatar}
              onError={() => setFailedAvatar(avatar)}
            />
          ) : (
            <View style={[s.avatar, s.fallback]}>
              <Text style={s.initials}>
                {next.passengerName
                  .trim()
                  .split(/\s+/)
                  .map((part) => part[0])
                  .slice(-2)
                  .join('')
                  .toUpperCase()}
              </Text>
            </View>
          )}
          <View style={s.identity}>
            <Text style={s.name}>
              {next.passengerName}
              <Text style={s.muted}> · {next.seats} chỗ</Text>
            </Text>
            {!!next.passengerPhone && <Text style={s.number}>{next.passengerPhone}</Text>}
          </View>
          {!!callable && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Gọi khách ${next.passengerName}`}
              style={s.call}
              onPress={() => {
                void Linking.openURL(`tel:${phone}`).catch(() =>
                  Alert.alert('Không thể mở cuộc gọi', 'Vui lòng gọi số điện thoại hiển thị.'),
                );
              }}
            >
              <Icon icon={Phone} size="md" tone="primary" />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  type: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  distance: { marginLeft: 'auto', color: colors.textMuted, fontSize: 12 },
  place: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 6, marginBottom: 8 },
  times: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  muted: { fontSize: 12, color: colors.textMuted, fontWeight: '400' },
  time: { fontSize: 14, fontWeight: '700', color: colors.text },
  customer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingTop: 10,
    marginTop: 12,
  },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  fallback: {
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  identity: { flex: 1 },
  name: { fontSize: 13, fontWeight: '600', color: colors.text },
  number: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  call: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
