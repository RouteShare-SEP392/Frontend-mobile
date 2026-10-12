import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { colors } from '@/theme/colors';

interface Props {
  wizard: ReturnType<typeof usePublishTrip>;
  onAddVehicle: () => void;
}
const luggage = [
  { key: 'NO_LUGGAGE', label: 'Không hành lý' },
  { key: 'SMALL', label: 'Balo nhỏ' },
  { key: 'MEDIUM', label: 'Vali vừa' },
  { key: 'LARGE', label: 'Vali lớn' },
] as const;

/** Plain native styles keep the vehicle-selection render independent of CSS interop. */
export function VehicleStep({ wizard: w, onAddVehicle }: Props) {
  const vehicle = w.selectedVehicle;
  const maxSeats = Math.max(1, (vehicle?.seatCapacity ?? 2) - 1);
  return (
    <View cssInterop={false} style={styles.container}>
      <Text cssInterop={false} style={styles.title}>
        1. Chọn phương tiện cho chuyến đi
      </Text>
      {w.loadingVehicles ? (
        <ActivityIndicator cssInterop={false} color={colors.primary} />
      ) : w.approvedVehicles.length === 0 ? (
        <View cssInterop={false} style={styles.card}>
          <Text cssInterop={false} style={styles.title}>
            Chưa có xe được duyệt
          </Text>
          <Text cssInterop={false} style={styles.detail}>
            Vui lòng thêm xe và chờ xét duyệt cà-vẹt trước khi đăng chuyến.
          </Text>
          <Pressable cssInterop={false} onPress={onAddVehicle} style={styles.button}>
            <Text cssInterop={false} style={styles.buttonText}>
              Thêm phương tiện mới
            </Text>
          </Pressable>
        </View>
      ) : (
        w.approvedVehicles.map((v) => (
          <Pressable
            cssInterop={false}
            key={v.id}
            onPress={() => w.setSelectedVehicleId(v.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: v.id === w.selectedVehicleId }}
            style={[styles.card, v.id === w.selectedVehicleId && styles.selected]}
          >
            <Text cssInterop={false} style={styles.title}>
              {v.make} {v.model}
              {v.id === w.selectedVehicleId ? ' ✓' : ''}
            </Text>
            <Text cssInterop={false} style={styles.detail}>
              Biển số: {v.plateNumber} · {v.seatCapacity} chỗ
            </Text>
          </Pressable>
        ))
      )}
      {vehicle && (
        <View cssInterop={false} style={styles.card}>
          <View cssInterop={false} style={styles.row}>
            <View cssInterop={false} style={styles.flex}>
              <Text cssInterop={false} style={styles.title}>
                Số ghế trống chia sẻ
              </Text>
              <Text cssInterop={false} style={styles.detail}>
                Tối đa {maxSeats} ghế (trừ ghế tài xế)
              </Text>
            </View>
            <Pressable
              cssInterop={false}
              accessibilityLabel="Giảm số ghế"
              onPress={() => w.setSeatsOffered(Math.max(1, w.seatsOffered - 1))}
              style={styles.counter}
            >
              <Text cssInterop={false} style={styles.title}>
                −
              </Text>
            </Pressable>
            <Text cssInterop={false} style={styles.title}>
              {w.seatsOffered}
            </Text>
            <Pressable
              cssInterop={false}
              accessibilityLabel="Tăng số ghế"
              onPress={() => w.setSeatsOffered(Math.min(maxSeats, w.seatsOffered + 1))}
              style={styles.counter}
            >
              <Text cssInterop={false} style={styles.title}>
                +
              </Text>
            </Pressable>
          </View>
          <Text cssInterop={false} style={[styles.title, styles.section]}>
            Hành lý mang theo
          </Text>
          <View cssInterop={false} style={styles.row}>
            {luggage
              .filter(
                (l) =>
                  vehicle.vehicleType !== 'MOTORBIKE' ||
                  l.key === 'SMALL' ||
                  l.key === 'NO_LUGGAGE',
              )
              .map((l) => (
                <Pressable
                  cssInterop={false}
                  key={l.key}
                  onPress={() => w.setLuggageAllowed(l.key)}
                  style={[styles.chip, w.luggageAllowed === l.key && styles.selected]}
                >
                  <Text cssInterop={false} style={styles.chipText}>
                    {l.label}
                  </Text>
                </Pressable>
              ))}
          </View>
          <View cssInterop={false} style={[styles.row, styles.section]}>
            <View cssInterop={false} style={styles.flex}>
              <Text cssInterop={false} style={styles.title}>
                Duyệt tự động
              </Text>
              <Text cssInterop={false} style={styles.detail}>
                Yêu cầu đặt chỗ đủ điều kiện được duyệt ngay. Bạn chịu trách nhiệm có thể dừng
                đón/trả tại vị trí khách chọn trên tuyến.
              </Text>
            </View>
            <Switch
              value={w.isInstantBooking}
              onValueChange={w.setIsInstantBooking}
              accessibilityLabel="Duyệt tự động"
            />
          </View>
        </View>
      )}
      <Pressable
        cssInterop={false}
        disabled={!vehicle}
        onPress={() => w.setCurrentStep(2)}
        style={[styles.button, !vehicle && styles.disabled]}
      >
        <Text cssInterop={false} style={styles.buttonText}>
          Tiếp tục: Chọn lộ trình →
        </Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { gap: 16 },
  title: { color: colors.text, fontSize: 14, fontWeight: '700' },
  detail: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  card: {
    padding: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  counter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  section: { marginTop: 20, marginBottom: 12 },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  chipText: { textAlign: 'center', color: colors.textSecondary, fontSize: 12 },
  button: {
    padding: 16,
    marginTop: 8,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  buttonText: { color: colors.white, fontSize: 14, fontWeight: '700' },
  disabled: { backgroundColor: colors.borderStrong },
});
