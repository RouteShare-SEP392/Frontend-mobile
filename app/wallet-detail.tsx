import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { ReceivingBankPicker } from '@/components/payment/receiving-bank-picker';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { useWalletOverview, useWalletBankAccounts, type Balance } from '@/hooks/use-wallet-detail';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WalletTopupForm } from '@/components/payment/wallet-topup-form';
import { useAuth } from '@/context/auth.context';

const emptyAccount = { bankBin: '', accountNumber: '', accountHolder: '' };

function formattedVnd(value: string) {
  return BigInt(value).toLocaleString('vi-VN');
}

export default function WalletDetailScreen() {
  const { user } = useAuth();
  const { walletQuery, wallet, open, opening } = useWalletOverview();
  const profile = walletQuery.data?.myDriverProfile;
  const canOpen =
    profile?.verificationStatus === 'APPROVED' &&
    profile.verifications?.some(
      ({ type, status }) => type === 'IDENTITY_CARD' && status === 'APPROVED',
    );
  const [error, setError] = useState('');
  const [openedWallet, setOpenedWallet] = useState<Balance>();
  const balance = wallet ?? openedWallet;

  async function openWallet() {
    setError('');
    try {
      const { data } = await open();
      if (!data?.openDriverWallet) throw new Error();
      setOpenedWallet(data.openDriverWallet);
    } catch {
      setError('Chưa thể mở ví. Vui lòng thử lại.');
    }
  }

  return (
    <Screen
      header={<ScreenHeader title="Ví" />}
      scroll
      keyboardAvoiding
      contentClassName="gap-5 px-4 py-5"
    >
      {balance ? (
        <>
          <View className="rounded-3xl bg-primary-soft p-5">
            <Text className="text-base font-semibold text-primary">Số dư khả dụng</Text>
            <View className="mt-2 flex-row flex-wrap items-center gap-3">
              <Text
                accessibilityLabel={formattedVnd(balance.availableVnd) + ' đồng'}
                className="text-4xl font-bold text-ink"
              >
                {formattedVnd(balance.availableVnd)}
              </Text>
              <View
                accessible={false}
                className="h-9 w-9 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-200"
                style={{ borderBottomWidth: 5 }}
              >
                <Text className="font-bold text-amber-900">R</Text>
              </View>
            </View>
            {BigInt(balance.heldVnd) > 0n && (
              <Text className="mt-3 text-sm text-ink">
                Chờ rút · {formattedVnd(balance.heldVnd)} đ
              </Text>
            )}
          </View>
          {user?.id && (
            <WalletTopupForm key={user.id} ownerId={user.id} refreshWallet={walletQuery.refetch} />
          )}
          <WalletBankAccounts />
        </>
      ) : walletQuery.loading ? (
        <ActivityIndicator accessibilityLabel="Đang tải ví" />
      ) : walletQuery.error ? (
        <View className="gap-3">
          <Text className="text-ink">Chưa thể tải thông tin ví.</Text>
          <Button variant="outline" onPress={() => void walletQuery.refetch().catch(() => {})}>
            Thử lại
          </Button>
        </View>
      ) : (
        <View className="gap-3 rounded-2xl border border-border bg-surface p-5">
          <Text className="text-xl font-semibold text-ink">Mở ví tài xế</Text>
          <Text className="text-muted">
            {canOpen
              ? 'Quản lý số dư và tài khoản nhận tiền.'
              : 'Bạn cần hồ sơ tài xế và CCCD đã duyệt để mở ví.'}
          </Text>
          {error ? (
            <Text accessibilityRole="alert" className="text-danger">
              {error}
            </Text>
          ) : null}
          {canOpen ? (
            <Button loading={opening.loading} onPress={() => void openWallet()}>
              Mở ví
            </Button>
          ) : null}
        </View>
      )}
    </Screen>
  );
}

function WalletBankAccounts() {
  const { query, add, saving } = useWalletBankAccounts();
  const [editing, setEditing] = useState(false);
  const [account, setAccount] = useState(emptyAccount);
  const [error, setError] = useState('');
  const accounts = query.data?.myWalletBankAccounts ?? [];
  const banks = query.data?.receivingBanks ?? [];
  const valid =
    Boolean(account.bankBin) &&
    /^\d{5,32}$/.test(account.accountNumber) &&
    account.accountHolder.trim().length >= 2;

  async function save() {
    setError('');
    try {
      const { data } = await add({
        variables: { ...account, accountHolder: account.accountHolder.trim() },
      });
      if (!data?.submitWalletBankAccount) throw new Error();
      setEditing(false);
      setAccount(emptyAccount);
    } catch {
      setError('Chưa thể lưu tài khoản. Vui lòng kiểm tra thông tin và thử lại.');
      return;
    }
    await query.refetch().catch(() => {});
  }

  return (
    <View className="gap-3">
      <Text className="text-lg font-semibold text-ink">Tài khoản nhận tiền</Text>
      {query.loading && !query.data ? (
        <ActivityIndicator accessibilityLabel="Đang tải tài khoản" />
      ) : null}
      {query.error ? (
        <View className="gap-2">
          <Text className="text-ink">Chưa thể tải tài khoản nhận tiền.</Text>
          <Button variant="outline" onPress={() => void query.refetch().catch(() => {})}>
            Thử lại
          </Button>
        </View>
      ) : null}
      {query.data && accounts.length === 0 ? (
        <Text className="text-muted">Chưa có tài khoản nhận tiền.</Text>
      ) : null}
      {accounts.map((saved) => (
        <View key={saved.id} className="gap-1 rounded-2xl border border-border bg-surface p-4">
          <Text className="font-semibold text-ink">
            {banks.find(({ bin }) => bin === saved.bankBin)?.name ?? saved.bankBin} · ••••{' '}
            {saved.lastFour}
          </Text>
          <Text className="text-muted">{saved.accountHolder}</Text>
        </View>
      ))}
      {editing ? (
        <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
          <ReceivingBankPicker
            banks={banks}
            value={account.bankBin}
            disabled={saving.loading}
            onChange={(bankBin) => setAccount((prev) => ({ ...prev, bankBin }))}
          />
          <Field
            label="Số tài khoản"
            keyboardType="number-pad"
            maxLength={32}
            editable={!saving.loading}
            value={account.accountNumber}
            onChangeText={(accountNumber) => setAccount((prev) => ({ ...prev, accountNumber }))}
          />
          <Field
            label="Tên chủ tài khoản"
            maxLength={150}
            editable={!saving.loading}
            value={account.accountHolder}
            onChangeText={(accountHolder) => setAccount((prev) => ({ ...prev, accountHolder }))}
          />
          <Text className="text-sm text-muted">Kiểm tra thông tin tài khoản trước khi lưu.</Text>
          {error ? (
            <Text accessibilityRole="alert" className="text-danger">
              {error}
            </Text>
          ) : null}
          <Button disabled={!valid} loading={saving.loading} onPress={() => void save()}>
            Lưu tài khoản
          </Button>
          <Button
            variant="ghost"
            disabled={saving.loading}
            onPress={() => {
              setEditing(false);
              setAccount(emptyAccount);
              setError('');
            }}
          >
            Hủy
          </Button>
        </View>
      ) : banks.length ? (
        <Button variant="outline" onPress={() => setEditing(true)}>
          Thêm tài khoản
        </Button>
      ) : null}
    </View>
  );
}
