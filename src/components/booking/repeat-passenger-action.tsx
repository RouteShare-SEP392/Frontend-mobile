import { useState } from 'react';
import { Modal, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import { ChevronRight, Tag } from 'lucide-react-native';
import { Pencil, UserPlus } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { confirmDialog } from '@/lib/dialog';
import { colors } from '@/theme/colors';

const fields = gql`
  fragment RepeatPreferenceFields on RepeatPassengerPreference {
    passengerId
    discountPercent
    active
  }
`;
const lookup = gql`
  query RepeatPreferenceForBooking($bookingId: ID!) {
    repeatPassengerPreferenceForBooking(bookingId: $bookingId) {
      maxPercent
      preference {
        ...RepeatPreferenceFields
      }
    }
  }
  ${fields}
`;
const save = gql`
  mutation SaveRepeatPreference($bookingId: ID!, $discountPercent: Int!) {
    saveRepeatPassengerPreference(bookingId: $bookingId, discountPercent: $discountPercent) {
      maxPercent
      preference {
        ...RepeatPreferenceFields
      }
    }
  }
  ${fields}
`;
const disable = gql`
  mutation DisableRepeatPreference($passengerId: ID!) {
    disableRepeatPassengerPreference(passengerId: $passengerId) {
      ...RepeatPreferenceFields
    }
  }
  ${fields}
`;

export type RepeatPreference = { passengerId: string; discountPercent: number; active: boolean };
type PreferenceResult = { maxPercent: number; preference: RepeatPreference | null };

export function RepeatPassengerAction({
  bookingId,
  onChange,
  initialPreference,
  trigger = 'button',
  passengerName,
}: {
  bookingId: string;
  onChange?: () => void;
  initialPreference?: PreferenceResult;
  /** "pill" shows the current discount ("Giảm 10%") as the tappable control (Khách quen list). */
  trigger?: 'button' | 'pill';
  /** Used in the pill's accessibility label. */
  passengerName?: string;
}) {
  const {
    data,
    error: lookupError,
    refetch,
  } = useQuery<{ repeatPassengerPreferenceForBooking: PreferenceResult }>(lookup, {
    variables: { bookingId },
    fetchPolicy: 'cache-and-network',
    skip: initialPreference !== undefined,
  });
  const [savePreference] = useMutation<{ saveRepeatPassengerPreference: PreferenceResult }>(save);
  const [disablePreference] = useMutation<{ disableRepeatPassengerPreference: RepeatPreference }>(
    disable,
  );
  const [override, setOverride] = useState<{
    bookingId: string;
    source: PreferenceResult | undefined;
    value: PreferenceResult;
  }>();
  const { fontScale } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const source = initialPreference ?? data?.repeatPassengerPreferenceForBooking;
  const current =
    override?.bookingId === bookingId && override.source === source ? override.value : source;
  const updatePreference = (value: PreferenceResult) => setOverride({ bookingId, source, value });
  if (!current)
    return lookupError ? (
      <Pressable
        accessibilityRole="button"
        className="min-h-11 justify-center px-2"
        onPress={() => void refetch().catch(() => undefined)}
      >
        <Text className="text-primary">Tải lại ưu đãi</Text>
      </Pressable>
    ) : null;
  const { maxPercent, preference } = current;
  const effective = preference?.active ? Math.min(maxPercent, preference.discountPercent) : 0;
  const ActionIcon = preference ? Pencil : UserPlus;
  const title = preference ? 'Sửa mức giảm' : 'Thêm khách quen';

  async function submit() {
    if (busy || selected == null) return;
    setBusy(true);
    setError('');
    try {
      const response = await savePreference({
        variables: { bookingId, discountPercent: selected },
      });
      const updated = response.data?.saveRepeatPassengerPreference;
      if (!updated) throw new Error();
      if (!updated.preference) {
        updatePreference({ ...updated, preference: preference ?? null });
        setSelected(undefined);
        setError(`Mức giảm tối đa hiện là ${updated.maxPercent}%. Vui lòng chọn lại.`);
        return;
      }
      updatePreference(updated);
      setOpen(false);
      onChange?.();
      if (initialPreference === undefined) void refetch().catch(() => undefined);
    } catch {
      setError('Chưa lưu được ưu đãi. Thử lại.');
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    if (!preference || busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await disablePreference({
        variables: { passengerId: preference.passengerId },
      });
      const updated = response.data?.disableRepeatPassengerPreference;
      if (!updated) throw new Error();
      updatePreference({ maxPercent, preference: updated });
      setOpen(false);
      onChange?.();
      if (!initialPreference) void refetch().catch(() => undefined);
    } catch {
      setError('Chưa lưu được ưu đãi. Thử lại.');
    } finally {
      setBusy(false);
    }
  }

  const openSheet = () => {
    setSelected(
      preference && preference.discountPercent <= maxPercent
        ? preference.discountPercent
        : undefined,
    );
    setError('');
    setOpen(true);
  };

  return (
    <>
      {trigger === 'pill' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sửa mức giảm${passengerName ? ` cho ${passengerName}` : ''}, ${
            effective ? `đang giảm ${effective}%` : 'đang tắt'
          }`}
          hitSlop={8}
          className="min-h-11 justify-center"
          onPress={openSheet}
        >
          {({ pressed }) => (
            <View
              className={`flex-row items-center gap-1 rounded-full py-1.5 pl-2.5 pr-1.5 ${
                effective ? 'bg-primary-soft' : 'bg-surface-muted'
              } ${pressed ? 'opacity-70' : ''}`}
            >
              {effective ? <Icon icon={Tag} size="xs" tone="primary" /> : null}
              <Text className={`text-xs font-bold ${effective ? 'text-primary' : 'text-muted'}`}>
                {effective ? `Giảm ${effective}%` : 'Đã tắt'}
              </Text>
              <Icon icon={ChevronRight} size="xs" tone={effective ? 'primary' : 'muted'} />
            </View>
          )}
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={title}
          className="min-h-11 flex-row items-center gap-1 px-2"
          onPress={openSheet}
        >
          <ActionIcon size={16} color={colors.primaryDark} />
          <Text className="text-brand-700 font-semibold">
            {preference
              ? initialPreference
                ? 'Sửa'
                : effective
                  ? `Khách quen · giảm ${effective}%`
                  : 'Khách quen · đã tắt'
              : 'Thêm khách quen'}
          </Text>
        </Pressable>
      )}
      <Modal
        transparent
        animationType="slide"
        visible={open}
        onRequestClose={() => {
          if (!busy) setOpen(false);
        }}
      >
        <View className="flex-1 justify-end bg-ink/40">
          <Pressable
            className="absolute inset-0"
            accessibilityRole="button"
            accessibilityLabel="Đóng"
            disabled={busy}
            onPress={() => setOpen(false)}
          />
          <View accessibilityViewIsModal className="bg-surface rounded-t-3xl px-5 pt-3 pb-8 gap-3">
            <View className="w-10 h-1 rounded-full bg-border-strong self-center mb-1" />
            <Text className="text-lg font-bold text-ink">{title}</Text>
            <Text className="text-sm text-muted">
              Áp dụng cho các lượt đặt mới của khách này. Lượt đặt đã tạo giữ nguyên mức cũ.
            </Text>
            {preference?.active && preference.discountPercent !== effective && (
              <Text className="text-muted">
                Đang áp dụng {effective}% · Mức đã đặt {preference.discountPercent}%
              </Text>
            )}
            <View className="flex-row flex-wrap gap-2">
              {Array.from({ length: maxPercent / 5 }, (_, i) => (i + 1) * 5).map((rate) => (
                <Pressable
                  key={rate}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selected === rate }}
                  disabled={busy}
                  onPress={() => setSelected(rate)}
                  style={{ minWidth: Math.max(44, Math.ceil(32 * fontScale + 8)) }}
                  className={`min-h-11 flex-1 items-center justify-center rounded-xl px-1 py-2 ${selected === rate ? 'bg-primary' : 'bg-surface-muted'}`}
                >
                  <Text
                    className={
                      selected === rate ? 'text-center text-on-primary' : 'text-center text-ink'
                    }
                  >
                    {rate}%
                  </Text>
                </Pressable>
              ))}
            </View>
            {!!error && (
              <Text accessibilityRole="alert" className="text-danger">
                {error}
              </Text>
            )}
            <View className="flex-row flex-wrap items-center justify-end gap-3">
              {preference?.active && (
                <Pressable
                  disabled={busy}
                  accessibilityRole="button"
                  className="mr-auto min-h-11 justify-center py-2"
                  onPress={() =>
                    confirmDialog({
                      title: 'Tắt ưu đãi cho các lượt đặt mới?',
                      message: 'Các lượt đặt đã tạo vẫn giữ mức giảm.',
                      confirmText: 'Tắt ưu đãi',
                      onConfirm: () => void turnOff(),
                    })
                  }
                >
                  <Text className="text-danger">Tắt ưu đãi</Text>
                </Pressable>
              )}
              <Pressable
                disabled={busy}
                className="min-h-11 justify-center px-3"
                onPress={() => setOpen(false)}
              >
                <Text className="text-ink">Hủy</Text>
              </Pressable>
              <Pressable
                disabled={busy || selected == null}
                accessibilityRole="button"
                className={`min-h-11 justify-center px-4 rounded-xl ${selected == null || busy ? 'bg-border-strong' : 'bg-primary'}`}
                onPress={() => void submit()}
              >
                <Text className="text-on-primary font-semibold">{busy ? 'Đang lưu…' : 'Lưu'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
