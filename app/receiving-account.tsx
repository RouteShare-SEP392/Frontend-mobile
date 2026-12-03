import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import { Pencil, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useReceivingSettings } from '@/hooks/use-direct-transfer';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { BankLogo, ReceivingBankPicker } from '@/components/payment/receiving-bank-picker';
import { Field } from '@/components/ui/primitives';
import { colors } from '@/theme/colors';

const empty = { bankBin: '', accountNumber: '', accountHolder: '', enabled: true };
const title = 'Tài khoản nhận tiền chuyến';
const accountInput =
  'min-h-12 rounded-xl border border-border-strong bg-surface px-3 py-2 text-base text-ink';

export default function ReceivingAccountScreen() {
  const approved = useIsDriverApproved();
  return approved ? (
    <ReceivingAccountForm />
  ) : (
    <Screen header={<ScreenHeader title={title} />} contentClassName="p-4">
      <Text className="text-ink">
        Chỉ tài xế đã được duyệt mới có thể thiết lập tài khoản nhận tiền.
      </Text>
    </Screen>
  );
}

function ReceivingAccountForm() {
  const { query, save, saving } = useReceivingSettings();
  const [draft, setDraft] = useState<typeof empty>();
  const [lastSaved, setLastSaved] = useState<typeof empty>();
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const savedAccount = lastSaved ?? query.data?.myReceivingAccount;
  const account = draft ?? savedAccount ?? empty;
  const banks = query.data?.receivingBanks ?? [];
  const savedBank = banks.find(({ bin }) => bin === savedAccount?.bankBin);
  const close = () => {
    if (saving) return;
    setDraft(undefined);
    setMessage('');
  };
  const edit = (change: Partial<typeof empty>) => {
    setDraft({ ...account, ...change });
    setMessage('');
  };

  return (
    <Screen
      scroll
      keyboardAvoiding
      header={<ScreenHeader title={title} />}
      contentClassName="gap-2 px-4 py-3"
    >
      {query.loading ? (
        <Text className="text-muted">Đang tải…</Text>
      ) : query.error || !query.data ? (
        <Button onPress={() => void query.refetch().catch(() => {})}>Thử tải lại</Button>
      ) : (
        <>
          <Text className="text-sm text-muted">Khách chuyển cước chuyến trực tiếp qua VietQR.</Text>
          {savedAccount ? (
            <View className="gap-2 rounded-2xl border border-border bg-surface px-3 py-2">
              <View className="flex-row items-center gap-2">
                <BankLogo bank={savedBank} />
                <View className="min-w-0 flex-1">
                  <Text className="font-semibold text-ink">
                    {savedBank?.name ?? savedAccount.bankBin} · ••••{' '}
                    {savedAccount.accountNumber.slice(-4)}
                  </Text>
                  <Text className="text-sm text-muted">{savedAccount.accountHolder}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Sửa tài khoản"
                  className="min-h-12 min-w-12 items-center justify-center"
                  onPress={() => {
                    setMessage('');
                    setDraft(savedAccount);
                  }}
                >
                  <Pencil size={19} color={colors.primary} />
                </Pressable>
              </View>
              <Text className="text-sm text-muted">
                {savedAccount.enabled ? 'Đang nhận chuyển khoản' : 'Đã tắt nhận chuyển khoản'}
              </Text>
            </View>
          ) : (
            <Button
              onPress={() => {
                setMessage('');
                setDraft(empty);
              }}
            >
              Thêm tài khoản
            </Button>
          )}
          {message && !draft ? (
            <Text accessibilityLiveRegion="polite" className="text-sm text-muted">
              {message}
            </Text>
          ) : null}
          <Modal
            visible={Boolean(draft)}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={close}
          >
            <SafeAreaView className="flex-1 bg-surface">
              <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              >
                <ScrollView
                  contentContainerClassName="gap-2 p-4"
                  keyboardShouldPersistTaps="handled"
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="flex-1 text-lg font-semibold text-ink">
                      {savedAccount ? 'Sửa tài khoản nhận tiền' : 'Thêm tài khoản nhận tiền'}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Đóng"
                      disabled={saving}
                      className="min-h-12 min-w-12 items-center justify-center"
                      onPress={close}
                    >
                      <X size={20} color={colors.primary} />
                    </Pressable>
                  </View>
                  <ReceivingBankPicker
                    banks={banks}
                    value={account.bankBin}
                    disabled={saving}
                    onChange={(bankBin) => edit({ bankBin })}
                  />
                  <Field
                    label="Số tài khoản"
                    accessibilityLabel="Số tài khoản"
                    editable={!saving}
                    className={`${accountInput} tabular-nums`}
                    placeholder="Nhập số tài khoản"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    maxLength={32}
                    value={account.accountNumber}
                    onChangeText={(accountNumber) => edit({ accountNumber })}
                  />
                  <Field
                    label="Tên chủ tài khoản"
                    accessibilityLabel="Tên chủ tài khoản"
                    editable={!saving}
                    className={accountInput}
                    placeholder="Nhập tên chủ tài khoản"
                    placeholderTextColor={colors.textMuted}
                    maxLength={80}
                    value={account.accountHolder}
                    onChangeText={(accountHolder) => edit({ accountHolder })}
                  />
                  <View className="flex-row items-center justify-between">
                    <Text className="text-ink">Nhận chuyển khoản</Text>
                    <Switch
                      accessibilityLabel="Nhận chuyển khoản"
                      disabled={saving}
                      value={account.enabled}
                      onValueChange={(enabled) => edit({ enabled })}
                    />
                  </View>
                  <Text className="text-muted">Thay đổi không áp dụng cho mã QR đã tạo.</Text>
                  <Button
                    loading={saving}
                    disabled={
                      !account.bankBin ||
                      !/^\d{1,32}$/.test(account.accountNumber) ||
                      !account.accountHolder.trim()
                    }
                    onPress={async () => {
                      try {
                        const { data } = await save({
                          variables: {
                            input: {
                              bankBin: account.bankBin,
                              accountNumber: account.accountNumber,
                              accountHolder: account.accountHolder.trim(),
                              enabled: account.enabled,
                            },
                          },
                        });
                        if (!data?.saveReceivingAccount) throw new Error();
                        setLastSaved(data.saveReceivingAccount);
                        setDraft(undefined);
                        setFailed(false);
                        setMessage('Đã lưu tài khoản nhận chuyển khoản.');
                      } catch {
                        setFailed(true);
                        setMessage('Chưa lưu được tài khoản. Vui lòng thử lại.');
                      }
                    }}
                  >
                    Lưu tài khoản
                  </Button>
                  {failed && !!message && (
                    <Text
                      accessibilityLiveRegion="polite"
                      className={failed ? 'text-danger' : 'text-ink'}
                    >
                      {message}
                    </Text>
                  )}
                </ScrollView>
              </KeyboardAvoidingView>
            </SafeAreaView>
          </Modal>
        </>
      )}
    </Screen>
  );
}
