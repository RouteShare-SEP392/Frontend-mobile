import { useState } from 'react';
import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import { Pencil, UserPlus } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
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
}: {
  bookingId: string;
  onChange?: () => void;
  initialPreference?: PreferenceResult;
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
  const title = preference ? 'Sửa ưu đãi' : 'Thêm khách quen';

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

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        className="min-h-11 flex-row items-center gap-1 px-2"
        onPress={() => {
          setSelected(
            preference && preference.discountPercent <= maxPercent
              ? preference.discountPercent
              : undefined,
          );
          setError('');
          setOpen(true);
        }}
      >
        <ActionIcon size={16} color={colors.primaryDark} />
        <Text className="text-brand-700 font-semibold">
          {preference
            ? initialPreference
              ? 'Sửa'
              : effective
                ? `−${effective}%`
                : 'Đã tắt'
            : 'Thêm'}
        </Text>
      </Pressable>
      <Modal
        transparent
        animationType="fade"
        visible={open}
        onRequestClose={() => !busy && setOpen(false)}
      >
        <View className="flex-1 justify-center px-5 bg-ink/40">
          <View
            accessibilityViewIsModal
            className="bg-surface rounded-2xl p-4 gap-3 border border-border"
          >
            <Text className="text-lg font-bold text-ink">{title}</Text>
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
                  className={`px-3 min-h-11 justify-center rounded-xl ${selected === rate ? 'bg-primary' : 'bg-surface-muted'}`}
                >
                  <Text className={selected === rate ? 'text-on-primary' : 'text-ink'}>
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
            <View className="flex-row justify-end gap-3">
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
            {preference?.active && (
              <Pressable
                disabled={busy}
                className="min-h-11 justify-center"
                onPress={() =>
                  Alert.alert(
                    'Tắt ưu đãi cho các lượt đặt mới?',
                    'Các lượt đặt đã tạo vẫn giữ mức giảm.',
                    [
                      { text: 'Hủy', style: 'cancel' },
                      { text: 'Tắt ưu đãi', style: 'destructive', onPress: () => void turnOff() },
                    ],
                  )
                }
              >
                <Text className="text-danger">Tắt ưu đãi</Text>
              </Pressable>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}
