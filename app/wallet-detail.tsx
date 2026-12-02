import { colors } from '@/theme/colors';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Search, CircleCheck } from 'lucide-react-native';
import { ReceivingBankPicker } from '@/components/payment/receiving-bank-picker';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { useWalletOverview, useWalletBankAccounts, type Balance } from '@/hooks/use-wallet-detail';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WalletTopupForm } from '@/components/payment/wallet-topup-form';
import { WalletWithdrawalForm } from '@/components/payment/wallet-withdrawal-form';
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
          <WalletBankAccounts
            ownerId={user?.id}
            availableVnd={balance.availableVnd}
            refreshWallet={walletQuery.refetch}
          />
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

function WalletBankAccounts({
  ownerId,
  availableVnd,
  refreshWallet,
}: {
  ownerId?: string;
  availableVnd: string;
  refreshWallet: () => Promise<unknown>;
}) {
  const { query, add, saving, lookup, looking } = useWalletBankAccounts();
  const [editing, setEditing] = useState(false);
  const [account, setAccount] = useState(emptyAccount);
  const [error, setError] = useState('');
  const accounts = query.data?.myWalletBankAccounts ?? [];
  const banks = query.data?.receivingBanks ?? [];
  const canLookUp = Boolean(account.bankBin) && /^\d{5,32}$/.test(account.accountNumber);
  const busy = saving.loading || looking.loading;

  async function findBeneficiary() {
    setError('');
    setAccount((current) => ({ ...current, accountHolder: '' }));
    try {
      const { data } = await lookup({
        variables: { bankBin: account.bankBin, accountNumber: account.accountNumber },
      });
      const accountHolder = data?.lookupWalletBankBeneficiary;
      if (!accountHolder) throw new Error();
      setAccount((current) =>
        current.bankBin === account.bankBin && current.accountNumber === account.accountNumber
          ? { ...current, accountHolder }
          : current,
      );
    } catch {
      setError('Chưa xác minh được người thụ hưởng. Kiểm tra số tài khoản và thử lại.');
    }
  }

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
          <Text className="text-sm text-muted">
            {saved.status === 'APPROVED' ? 'Đã xác minh' : 'Cần xác minh lại'}
          </Text>
        </View>
      ))}
      {editing ? (
        <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
          <ReceivingBankPicker
            banks={banks}
            value={account.bankBin}
            disabled={busy}
            onChange={(bankBin) => {
              setError('');
              setAccount((prev) => ({ ...prev, bankBin, accountHolder: '' }));
            }}
          />
          <View className="flex-row items-end gap-2">
            <View className="min-w-0 flex-1">
              <Field
                label="Số tài khoản"
                keyboardType="number-pad"
                maxLength={32}
                editable={!busy}
                value={account.accountNumber}
                onChangeText={(accountNumber) => {
                  setError('');
                  setAccount((prev) => ({
                    ...prev,
                    accountNumber: accountNumber.replace(/\D/g, ''),
                    accountHolder: '',
                  }));
                }}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kiểm tra tài khoản"
              accessibilityState={{ disabled: busy || !canLookUp, busy: looking.loading }}
              disabled={busy || !canLookUp}
              onPress={() => void findBeneficiary()}
              className="min-h-12 min-w-12 items-center justify-center rounded-xl bg-primary-soft disabled:opacity-50"
            >
              {looking.loading ? (
                <ActivityIndicator />
              ) : (
                <Search size={21} color={colors.primary} />
              )}
            </Pressable>
          </View>
          {account.accountHolder ? (
            <View className="flex-row items-center gap-3 rounded-xl bg-primary-soft p-3">
              <CircleCheck size={20} color={colors.primary} />
              <View className="min-w-0 flex-1">
                <Text className="text-sm text-muted">Người thụ hưởng</Text>
                <Text className="font-semibold text-ink">{account.accountHolder}</Text>
              </View>
            </View>
          ) : null}
          {error ? (
            <Text accessibilityRole="alert" className="text-danger">
              {error}
            </Text>
          ) : null}
          <Button
            disabled={busy || !account.accountHolder}
            loading={saving.loading}
            onPress={() => void save()}
          >
            Lưu tài khoản
          </Button>
          <Button
            variant="ghost"
            disabled={busy}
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
      {ownerId && (
        <WalletWithdrawalForm
          key={ownerId}
          ownerId={ownerId}
          availableVnd={availableVnd}
          destinations={accounts
            .filter(({ status }) => status === 'APPROVED')
            .map((saved) => ({
              ...saved,
              bankName: banks.find(({ bin }) => bin === saved.bankBin)?.name ?? saved.bankBin,
            }))}
          refreshWallet={refreshWallet}
        />
      )}
    </View>
  );
}
