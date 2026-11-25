import React, { useState } from 'react';
import { Switch, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useReceivingSettings } from '@/hooks/use-direct-transfer';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';

const empty = { bankBin: '', accountNumber: '', accountHolder: '', enabled: true };
const title = 'Tài khoản nhận chuyển khoản';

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
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const account = draft ?? query.data?.myReceivingAccount ?? empty;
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
          <Text className="text-muted">
            Hành khách chuyển tiền trực tiếp cho bạn. Hãy dùng tài khoản của chính mình và kiểm tra
            tiền vào trước khi xác nhận.
          </Text>
          <Text className="text-ink font-semibold">Ngân hàng</Text>
          <View className="flex-row flex-wrap gap-2">
            {query.data.receivingBanks.map(({ bin, name }) => (
              <Button
                key={bin}
                disabled={saving}
                accessibilityLabel={account.bankBin === bin ? `${name}, đã chọn` : name}
                variant={account.bankBin === bin ? 'primary' : 'secondary'}
                onPress={() => edit({ bankBin: bin })}
              >
                {name}
              </Button>
            ))}
          </View>
          <Text className="text-ink font-semibold">Số tài khoản</Text>
          <TextInput
            accessibilityLabel="Số tài khoản"
            editable={!saving}
            className="min-h-12 rounded-xl border border-border px-3 text-ink"
            keyboardType="number-pad"
            maxLength={32}
            value={account.accountNumber}
            onChangeText={(accountNumber) => edit({ accountNumber })}
          />
          <Text className="text-ink font-semibold">Tên chủ tài khoản</Text>
          <TextInput
            accessibilityLabel="Tên chủ tài khoản"
            editable={!saving}
            className="min-h-12 rounded-xl border border-border px-3 text-ink"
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
                setDraft(data.saveReceivingAccount);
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
