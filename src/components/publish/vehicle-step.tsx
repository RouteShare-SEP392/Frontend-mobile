import React from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRight,
  Backpack,
  Ban,
  BriefcaseBusiness,
  Luggage,
  Minus,
  Plus,
  type LucideIcon,
} from 'lucide-react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import type { VehicleItem } from '@/graphql/queries/driver.queries';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { CircleCheck } from '@/components/ui/solid-icons';
import { LoadingState } from '@/components/ui/states';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { VEHICLE_TYPES } from '@/constants/driver-kyc';
import { vehicleTile } from '@/lib/driver-kyc';
import { colors } from '@/theme/colors';

type Wizard = ReturnType<typeof usePublishTrip>;
interface Props {
  wizard: Wizard;
  onAddVehicle: () => void;
}

/** Values mirror the backend `luggage_capacity` enum; labels only are presentational. */
const luggage: { key: Wizard['luggageAllowed']; label: string; icon: LucideIcon }[] = [
  { key: 'NO_LUGGAGE', label: 'Không hành lý', icon: Ban },
  { key: 'SMALL', label: 'Balo nhỏ', icon: Backpack },
  { key: 'MEDIUM', label: 'Vali vừa', icon: BriefcaseBusiness },
  { key: 'LARGE', label: 'Vali lớn', icon: Luggage },
];

/** Shared seats exclude the driver's own seat (same rule as `usePublishTrip`). */
const maxSharedSeats = (v: VehicleItem) => Math.max(1, v.seatCapacity - 1);
/**
 * Seats as drivers name the class ("Ô tô 4 chỗ" → 4, "Ô tô 7 chỗ" → 7), not the registration
 * total incl. the driver (a 4-seat car is registered as 5). Motorbikes use the registration.
 */
const classSeats = (v: VehicleItem) => {
  const label = VEHICLE_TYPES.find((t) => t.id === v.vehicleType)?.label ?? '';
  const match = /(\d+) chỗ/.exec(label);
  return match ? Number(match[1]) : v.seatCapacity;
};
const animate = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

/**
 * Step 1 of the publish wizard: vehicle, shared seats and passenger luggage.
 * Plain native styles keep the vehicle-selection render independent of CSS interop.
 * The "continue" CTA lives in `VehicleStepFooter`, pinned outside the scroll view.
 */
export function VehicleStep({ wizard: w, onAddVehicle }: Props) {
  const vehicle = w.selectedVehicle;
  return (
    <View cssInterop={false} style={styles.container}>
      <View cssInterop={false} style={styles.section}>
        <Text cssInterop={false} style={styles.heading}>
          1. Chọn phương tiện
        </Text>
        {w.loadingVehicles ? (
          <LoadingState />
        ) : w.approvedVehicles.length === 0 ? (
          <View cssInterop={false} style={[styles.card, styles.empty]}>
            <UberTileIcon name="car-empty" size={64} />
            <Text cssInterop={false} style={styles.name}>
              Chưa có xe được duyệt
            </Text>
            <Text cssInterop={false} style={[styles.meta, styles.center]}>
              Vui lòng thêm xe và chờ xét duyệt cà-vẹt trước khi đăng chuyến.
            </Text>
            <Pressable
              cssInterop={false}
              onPress={onAddVehicle}
              accessibilityRole="button"
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            >
              <Icon icon={Plus} size="sm" tone="primary" />
              <Text cssInterop={false} style={styles.addText}>
                Thêm phương tiện mới
              </Text>
            </Pressable>
          </View>
        ) : (
          <View
            cssInterop={false}
            accessibilityRole="radiogroup"
            accessibilityLabel="Phương tiện"
            style={styles.list}
          >
            {w.approvedVehicles.map((v) => (
              <VehicleCard
                key={v.id}
                vehicle={v}
                selected={v.id === vehicle?.id}
                onSelect={() => {
                  animate();
                  w.setSelectedVehicleId(v.id);
                }}
              />
            ))}
          </View>
        )}
      </View>

      {vehicle && <SeatStepper wizard={w} max={maxSharedSeats(vehicle)} />}

      {vehicle && (
        <View cssInterop={false} style={styles.section}>
          <Text cssInterop={false} style={styles.heading}>
            3. Hành lý hành khách được mang theo
          </Text>
          <View
            cssInterop={false}
            accessibilityRole="radiogroup"
            accessibilityLabel="Hành lý hành khách được mang theo"
            style={styles.grid}
          >
            {luggage
              .filter(
                (l) =>
                  vehicle.vehicleType !== 'MOTORBIKE' ||
                  l.key === 'SMALL' ||
                  l.key === 'NO_LUGGAGE',
              )
              .map((l) => {
                const selected = w.luggageAllowed === l.key;
                return (
                  <Pressable
                    cssInterop={false}
                    key={l.key}
                    onPress={() => {
                      animate();
                      w.setLuggageAllowed(l.key);
                    }}
                    accessibilityRole="radio"
                    accessibilityLabel={l.label}
                    accessibilityState={{ checked: selected }}
                    style={({ pressed }) => [
                      styles.chip,
                      selected && styles.selected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Icon icon={l.icon} size="md" tone={selected ? 'primary' : 'muted'} />
                    <Text
                      cssInterop={false}
                      numberOfLines={2}
                      style={[styles.chipText, selected && styles.chipTextSelected]}
                    >
                      {l.label}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        </View>
      )}
    </View>
  );
}

function VehicleCard({
  vehicle: v,
  selected,
  onSelect,
}: {
  vehicle: VehicleItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const name = `${v.make} ${v.model}`.trim();
  const seats = `${classSeats(v)} chỗ`;
  return (
    <Pressable
      cssInterop={false}
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityLabel={`${name}, biển số ${v.plateNumber}, ${seats}`}
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [
        styles.card,
        styles.vehicle,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <View cssInterop={false} style={styles.tile}>
        <UberTileIcon name={vehicleTile(v.vehicleType)} size={48} />
      </View>
      <View cssInterop={false} style={styles.flex}>
        <Text cssInterop={false} numberOfLines={1} style={styles.name}>
          {name}
        </Text>
        <Text cssInterop={false} numberOfLines={1} style={styles.meta}>
          {v.plateNumber} · {seats}
        </Text>
      </View>
      {selected ? (
        <Icon icon={CircleCheck} size="lg" tone="primary" />
      ) : (
        <View cssInterop={false} style={styles.ring} />
      )}
    </Pressable>
  );
}

function SeatStepper({ wizard: w, max }: { wizard: Wizard; max: number }) {
  const seats = w.seatsOffered;
  const canDecrease = seats > 1;
  const canIncrease = seats < max;
  return (
    <View cssInterop={false} style={styles.section}>
      <Text cssInterop={false} style={styles.heading}>
        2. Số ghế muốn chia sẻ
      </Text>
      <View cssInterop={false} style={[styles.card, styles.seats]}>
        <View cssInterop={false} style={styles.flex}>
          <Text cssInterop={false} style={styles.seatValue}>
            {seats}
            <Text cssInterop={false} style={styles.seatMax}>
              {' '}
              / {max} ghế tối đa
            </Text>
          </Text>
          {/* <Text cssInterop={false} style={styles.meta}>
            Không bao gồm ghế tài xế
          </Text> */}
        </View>
        <StepButton
          icon={Minus}
          label="Giảm số ghế"
          disabled={!canDecrease}
          onPress={() => w.setSeatsOffered(Math.max(1, seats - 1))}
        />
        <StepButton
          icon={Plus}
          label="Tăng số ghế"
          disabled={!canIncrease}
          onPress={() => w.setSeatsOffered(Math.min(max, seats + 1))}
        />
      </View>
    </View>
  );
}

function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      cssInterop={false}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.step,
        disabled && styles.stepDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Icon icon={icon} size="md" tone={disabled ? 'subtle' : 'primary'} strokeWidth={2.5} />
    </Pressable>
  );
}

/** Sticky footer for step 1: always visible above the tab bar, outside the scroll view. */
export function VehicleStepFooter({ wizard: w }: { wizard: Wizard }) {
  const ready = Boolean(w.selectedVehicle) && !w.loadingVehicles && w.seatsOffered >= 1;
  return (
    <View cssInterop={false} style={styles.footer}>
      <Button
        size="xl"
        fullWidth
        rightIcon={ArrowRight}
        disabled={!ready || w.isSubmitting}
        onPress={() => w.setCurrentStep(2)}
      >
        Tiếp tục: Chọn lộ trình
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
  section: { gap: 10 },
  list: { gap: 10 },
  heading: { color: colors.text, fontSize: 16, fontWeight: '700' },
  card: {
    padding: 14,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 16,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.85 },
  flex: { flex: 1, minWidth: 0 },
  vehicle: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76 },
  // No grey box behind the vehicle art: the tile is cropped tight and fills its space.
  tile: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.text, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  center: { textAlign: 'center' },
  ring: {
    width: 22,
    height: 22,
    margin: 1,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
  },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 20 },
  addButton: {
    minHeight: 44,
    marginTop: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  addText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  seats: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  seatValue: { color: colors.text, fontSize: 24, fontWeight: '700' },
  seatMax: { color: colors.textSecondary, fontSize: 14, fontWeight: '500' },
  step: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.white,
  },
  stepDisabled: { borderColor: colors.border, backgroundColor: colors.surfaceMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipText: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '500' },
  chipTextSelected: { color: colors.primary, fontWeight: '700' },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});
