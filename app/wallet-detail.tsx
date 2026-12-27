import { LoadingState } from '@/components/ui/states';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { colors } from '@/theme/colors';
import { art, palette } from '@/theme/tokens';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { CircleCheck, Plus, X } from 'lucide-react-native';
import { WalletCoin, WalletMovementIcon } from '@/components/payment/wallet-movement-icon';
import { EmptyWalletIcon } from '@/components/payment/empty-wallet-icon';
import { BankLogo, ReceivingBankPicker } from '@/components/payment/receiving-bank-picker';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { useWalletOverview, useWalletBankAccounts, type Balance } from '@/hooks/use-wallet-detail';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WalletTopupForm } from '@/components/payment/wallet-topup-form';
import { WalletHistory } from '@/components/payment/wallet-history';
import { WalletWithdrawalForm } from '@/components/payment/wallet-withdrawal-form';
import { useAuth } from '@/context/auth.context';
import { useLocalSearchParams, useRouter } from 'expo-router';

const emptyAccount = { bankBin: '', accountNumber: '', accountHolder: '' };

function formattedVnd(value: string) {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function WalletDetailScreen() {
  const router = useRouter();
  const { fromPublish } = useLocalSearchParams<{ fromPublish?: string }>();
  const { user } = useAuth();
  const { walletQuery, wallet, locked, open, opening, refreshWallet } = useWalletOverview();
  const profile = walletQuery.data?.myDriverProfile;
  const profileApproved = profile?.verificationStatus === 'APPROVED';
  const identityApproved = Boolean(
    profile?.verifications?.some(
      ({ type, status }) => type === 'IDENTITY_CARD' && status === 'APPROVED',
    ),
  );
  const canOpen = profileApproved && identityApproved;
  const [error, setError] = useState('');
  const [openedWallet, setOpenedWallet] = useState<Balance>();
  const [action, setAction] = useState<'topup' | 'withdraw' | undefined>(
    fromPublish === '1' ? 'topup' : undefined,
  );
  const balance = wallet ?? openedWallet;
  const publicationMinimum = walletQuery.data?.appSettings?.walletMinPublicationBalanceVnd;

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
      scroll={Boolean(balance) || !walletQuery.loading}
      keyboardAvoiding
      contentClassName={
        !balance && walletQuery.loading ? 'items-center justify-center' : 'gap-3 px-4 py-3'
      }
    >
      {fromPublish === '1' && router.canGoBack() && (
        <Button variant="outline" onPress={() => router.back()}>
          Quay lại đăng chuyến
        </Button>
      )}
      {balance ? (
        <>
          <View className="overflow-hidden rounded-3xl bg-warning p-4">
            <View pointerEvents="none" className="absolute inset-0" accessible={false}>
              <Svg width="100%" height="100%">
                <Defs>
                  <LinearGradient id="walletBalance" x1="0%" y1="75%" x2="100%" y2="15%">
                    <Stop offset="0%" stopColor={palette.amber[600]} />
                    <Stop offset="100%" stopColor={palette.amber[500]} />
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#walletBalance)" />
              </Svg>
            </View>
            <View className="flex-row items-center gap-3">
              <View className="min-w-0 flex-1 gap-1">
                <Text className="font-semibold" style={{ color: palette.white }}>
                  Số dư khả dụng
                </Text>
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text
                    className="text-4xl font-bold tabular-nums"
                    style={{ color: palette.white }}
                  >
                    {formattedVnd(balance.availableVnd)}
                  </Text>
                  <View accessible accessibilityLabel="xu">
                    <WalletCoin size={24} />
                  </View>
                </View>
                {publicationMinimum != null && !locked ? (
                  <View className="mt-1 flex-row flex-wrap items-center gap-x-1">
                    <Text className="text-sm font-medium" style={{ color: palette.white }}>
                      Tối thiểu để đăng chuyến: {formattedVnd(String(publicationMinimum))}
                    </Text>
                    <View accessible accessibilityLabel="xu">
                      <WalletCoin size={14} />
                    </View>
                  </View>
                ) : null}
              </View>
              <View accessible={false} className="shrink-0">
                <UberTileIcon name="wallet" size={62} />
              </View>
            </View>
            {BigInt(balance.heldVnd) > 0n ? (
              <View className="mt-3 flex-row flex-wrap items-center gap-1">
                <Text className="font-medium" style={{ color: palette.white }}>
                  Chờ rút · {formattedVnd(balance.heldVnd)}
                </Text>
                <View accessible accessibilityLabel="xu">
                  <WalletCoin size={14} />
                </View>
              </View>
            ) : null}
            <View className="mt-4 flex-row flex-wrap gap-3">
              {[
                { label: 'Tổng nạp', value: balance.depositedVnd, dot: art['amber-hi'] },
                { label: 'Đã nhận', value: balance.withdrawnVnd, dot: art['green-hi'] },
              ].map(({ label, value, dot }) => (
                <View
                  key={label}
                  className="min-w-28 flex-1 flex-row items-center gap-2.5 px-3 py-3"
                  style={{
                    borderRadius: 16,
                    borderWidth: 1,
                    backgroundColor: `${palette.amber[700]}66`,
                    borderColor: `${palette.white}66`,
                  }}
                >
                  <View
                    accessible={false}
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dot }}
                  />
                  <View className="min-w-0 flex-1 gap-1">
                    <Text className="shrink text-sm font-medium" style={{ color: palette.white }}>
                      {label}
                    </Text>
                    <View className="flex-row flex-wrap items-center gap-1">
                      <Text className="font-bold" style={{ color: palette.white }}>
                        {formattedVnd(value)}
                      </Text>
                      <View accessible accessibilityLabel="xu">
                        <WalletCoin size={14} />
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {(
              [
                { key: 'topup', label: 'Nạp tiền' },
                { key: 'withdraw', label: 'Rút tiền' },
              ] as const
            )
              .filter(({ key }) => !locked || key === 'withdraw')
              .map(({ key, label }) => (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: action === key }}
                  onPress={() => setAction(action === key ? undefined : key)}
                  className={`min-h-14 min-w-32 flex-1 flex-row items-center justify-center gap-2 rounded-2xl border px-2 py-2 ${key === 'topup' ? (action === key ? 'border-success bg-success-soft' : 'border-success bg-surface') : action === key ? 'border-danger bg-danger-soft' : 'border-danger bg-surface'}`}
                >
                  <WalletMovementIcon incoming={key === 'topup'} />
                  <Text
                    className={`shrink font-semibold ${key === 'topup' ? 'text-success' : 'text-danger-strong'}`}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
          </View>
          {user?.id && !locked && action === 'topup' && (
            <WalletTopupForm
              key={`wallet-topup:${user.id}`}
              ownerId={user.id}
              refreshWallet={refreshWallet}
            />
          )}
          {user?.id && action === 'withdraw' && (
            <WalletBankAccounts
              ownerId={user.id}
              availableVnd={balance.availableVnd}
              canAdd={!locked}
              refreshWallet={refreshWallet}
            />
          )}
          {user?.id && <WalletHistory key={`wallet-history:${user.id}`} />}
        </>
      ) : walletQuery.loading ? (
        <LoadingState message="Đang tải ví…" />
      ) : walletQuery.error ? (
        <View className="gap-3">
          <Text className="text-ink">Chưa thể tải thông tin ví.</Text>
          <Button variant="outline" onPress={() => void walletQuery.refetch().catch(() => {})}>
            Thử lại
          </Button>
        </View>
      ) : locked ? (
        <Text className="text-ink">Bạn chưa mở ví nên không có số dư để rút.</Text>
      ) : (
        <View className="gap-4 pt-2">
          <View className="overflow-hidden rounded-3xl bg-primary-soft p-5">
            <View className="mb-3 items-center">
              <EmptyWalletIcon />
            </View>
            <Text accessibilityRole="header" className="text-3xl font-bold text-ink">
              Ví tài xế
            </Text>
            <Text className="mt-2 text-base text-muted">
              Theo dõi số dư, nạp rút tiền và đối chiếu phí nền tảng theo chuyến.
            </Text>
          </View>
          {!canOpen ? (
            <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
              <Text accessibilityRole="header" className="font-bold text-ink">
                Điều kiện mở ví
              </Text>
              {[
                { label: 'Hồ sơ tài xế', approved: profileApproved },
                { label: 'Căn cước công dân', approved: identityApproved },
              ].map(({ label, approved }) => (
                <View
                  key={label}
                  className="flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1"
                >
                  <Text className="shrink font-medium text-ink">{label}</Text>
                  <Text className={approved ? 'text-success' : 'text-muted'}>
                    {approved ? 'Đã duyệt' : 'Chưa được duyệt'}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {error ? (
            <Text accessibilityRole="alert" className="text-danger">
              {error}
            </Text>
          ) : (
            <Button size="lg" onPress={() => router.push('/driver-onboarding')}>
              {profile ? 'Xem hồ sơ tài xế' : 'Đăng ký tài xế'}
            </Button>
          )}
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
  canAdd,
  refreshWallet,
}: {
  ownerId?: string;
  availableVnd: string;
  /** Locked accounts withdraw only to accounts verified before the lock. */
  canAdd: boolean;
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
    if (!editing || !canLookUp || busy || account.accountHolder) return;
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
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      setError(
        message.includes('Chưa xác minh được người thụ hưởng')
          ? 'Chưa xác minh được người thụ hưởng. Kiểm tra ngân hàng và số tài khoản.'
          : 'Dịch vụ tra cứu chưa khả dụng. Vui lòng thử lại sau.',
      );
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
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 text-base font-semibold text-ink">Tài khoản nhận tiền rút ví</Text>
        {canAdd && banks.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Thêm tài khoản"
            className="min-h-12 min-w-12 items-center justify-center"
            onPress={() => setEditing(true)}
          >
            <Plus size={22} color={colors.primary} />
          </Pressable>
        )}
      </View>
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
      {accounts
        .filter(({ status }) => status !== 'APPROVED')
        .map((saved) => {
          const bank = banks.find(({ bin }) => bin === saved.bankBin);
          return (
            <View
              key={saved.id}
              className="flex-row items-center gap-2 rounded-2xl border border-border bg-surface p-3"
            >
              <BankLogo bank={bank} />
              <View className="min-w-0 flex-1 gap-0.5">
                <Text className="font-semibold text-ink">
                  {bank?.name ?? saved.bankBin} · •••• {saved.lastFour}
                </Text>
                <Text className="text-sm text-muted">{saved.accountHolder}</Text>
                {saved.status !== 'APPROVED' && (
                  <Text className="text-sm text-muted">Cần xác minh lại</Text>
                )}
              </View>
              {saved.status === 'APPROVED' && (
                <CircleCheck size={18} color={colors.primary} accessibilityLabel="Đã xác minh" />
              )}
            </View>
          );
        })}
      <Modal
        visible={editing}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => {
          if (busy) return;
          setEditing(false);
          setAccount(emptyAccount);
          setError('');
        }}
      >
        <KeyboardAvoidingView
          className="flex-1 bg-surface"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            className="flex-1"
            contentContainerClassName="gap-2 p-4"
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View className="flex-row items-center gap-2">
              <Text className="flex-1 text-lg font-semibold text-ink">
                Thêm tài khoản nhận tiền
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng"
                disabled={busy}
                className="min-h-12 min-w-12 items-center justify-center"
                onPress={() => {
                  setEditing(false);
                  setAccount(emptyAccount);
                  setError('');
                }}
              >
                <X size={20} color={colors.primary} />
              </Pressable>
            </View>
            <ReceivingBankPicker
              banks={banks}
              value={account.bankBin}
              disabled={busy}
              onChange={(bankBin) => {
                setError('');
                setAccount((prev) => ({ ...prev, bankBin, accountHolder: '' }));
              }}
            />
            <Field
              label="Số tài khoản"
              keyboardType="number-pad"
              maxLength={32}
              editable={!busy && Boolean(account.bankBin)}
              value={account.accountNumber}
              onBlur={() => void findBeneficiary()}
              onSubmitEditing={Keyboard.dismiss}
              onChangeText={(accountNumber) => {
                setError('');
                setAccount((prev) => ({
                  ...prev,
                  accountNumber: accountNumber.replace(/\D/g, ''),
                  accountHolder: '',
                }));
              }}
            />
            {looking.loading && (
              <ActivityIndicator accessibilityLabel="Đang tra cứu người thụ hưởng" />
            )}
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
              <View className="gap-1">
                <Text accessibilityRole="alert" className="text-danger">
                  {error}
                </Text>
                {!account.accountHolder && (
                  <Button
                    variant="ghost"
                    disabled={busy || !canLookUp}
                    onPress={() => void findBeneficiary()}
                  >
                    Tra lại
                  </Button>
                )}
              </View>
            ) : null}
            <Button
              disabled={busy || !account.accountHolder}
              loading={saving.loading}
              onPress={() => void save()}
            >
              Lưu tài khoản
            </Button>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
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
