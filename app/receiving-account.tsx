import React, { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useReceivingSettings } from '@/hooks/use-direct-transfer';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { PaymentCard } from '@/components/payment/payment-card';
import { ReceivingBankPicker } from '@/components/payment/receiving-bank-picker';
import { Field } from '@/components/ui/primitives';
import { colors } from '@/theme/colors';

const empty = { bankBin: '', accountNumber: '', accountHolder: '', enabled: true };
const title = 'Tài khoản nhận chuyển khoản';
const accountInput =
  'min-h-14 rounded-2xl border border-border-strong bg-surface px-4 py-3 text-lg font-semibold text-ink';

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
  const edit = (change: Partial<typeof empty>) => {
    setDraft({ ...account, ...change });
    setMessage('');
  };

  return (
    <Screen
      scroll
      keyboardAvoiding
      header={<ScreenHeader title={title} />}
      contentClassName="p-4 gap-3"
    >
      {query.loading ? (
        <Text className="text-muted">Đang tải…</Text>
      ) : query.error || !query.data ? (
        <Button onPress={() => void query.refetch().catch(() => {})}>Thử tải lại</Button>
      ) : (
        <>
          <PaymentCard
            label="Nhận cước chuyến qua VietQR"
            status={
              savedAccount ? (savedAccount.enabled ? 'Đang bật' : 'Đang tắt') : 'Chưa thiết lập'
            }
            detail="Khách trả cước trực tiếp vào tài khoản của bạn. Đây không phải tài khoản RouteShare nhận tiền nạp Ví phí."
          />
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
          {!!message && (
            <Text accessibilityLiveRegion="polite" className={failed ? 'text-danger' : 'text-ink'}>
              {message}
            </Text>
          )}
        </>
      )}
    </Screen>
  );
}
