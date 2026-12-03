import { useState } from 'react';
import { Image, Pressable, Text, TextInput, View, type ImageSourcePropType } from 'react-native';
import { Check, ChevronDown, ChevronUp, Landmark, Search } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/primitives';

type Bank = { bin: string; name: string };
const logos: Record<string, ImageSourcePropType> = {
  '970403': require('../../../assets/banks/970403.png'),
  '970405': require('../../../assets/banks/970405.png'),
  '970407': require('../../../assets/banks/970407.png'),
  '970415': require('../../../assets/banks/970415.png'),
  '970416': require('../../../assets/banks/970416.png'),
  '970418': require('../../../assets/banks/970418.png'),
  '970422': require('../../../assets/banks/970422.png'),
  '970423': require('../../../assets/banks/970423.png'),
  '970432': require('../../../assets/banks/970432.png'),
  '970436': require('../../../assets/banks/970436.png'),
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

export function BankLogo({ bank }: { bank?: Bank }) {
  const logo = bank ? logos[bank.bin] : undefined;
  return (
    <View className="h-10 w-20 shrink-0 items-center justify-center rounded-lg bg-surface">
      {logo ? (
        <Image accessible={false} source={logo} resizeMode="contain" className="h-7 w-16" />
      ) : (
        <Icon icon={Landmark} size="md" tone="primary" />
      )}
    </View>
  );
}

export function ReceivingBankPicker({
  banks,
  value,
  onChange,
  disabled,
}: {
  banks: Bank[];
  value: string;
  onChange: (bin: string) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const current = banks.find((bank) => bank.bin === value);
  const term = normalize(search.trim());
  const matches = banks.filter((bank) => normalize(`${bank.name} ${bank.bin}`).includes(term));

  return (
    <View className="gap-2">
      <Text className="font-semibold text-ink">Ngân hàng</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={current ? `Đổi ngân hàng, ${current.name}` : 'Chọn ngân hàng'}
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={() => {
          setOpen(!open);
          setSearch('');
        }}
        className="min-h-16 flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-2"
      >
        <BankLogo bank={current} />
        <Text className="flex-1 font-semibold text-ink">{current?.name ?? 'Chọn ngân hàng'}</Text>
        <Icon icon={open ? ChevronUp : ChevronDown} size="md" tone="muted" />
      </Pressable>
      {open && (
        <Card className="gap-2 p-2">
          <View className="min-h-12 flex-row items-center gap-2 rounded-xl bg-surface-muted px-3">
            <Icon icon={Search} size="sm" tone="muted" />
            <TextInput
              accessibilityLabel="Tìm ngân hàng"
              placeholder="Tìm theo tên ngân hàng"
              value={search}
              onChangeText={setSearch}
              editable={!disabled}
              className="min-h-12 flex-1 text-ink"
            />
          </View>
          {matches.map((bank) => {
            const selected = value === bank.bin;
            return (
              <Pressable
                key={bank.bin}
                accessibilityRole="radio"
                accessibilityLabel={bank.name}
                accessibilityState={{ checked: selected, disabled }}
                disabled={disabled}
                onPress={() => {
                  onChange(bank.bin);
                  setOpen(false);
                  setSearch('');
                }}
                className={`min-h-14 flex-row items-center gap-3 rounded-xl border px-2 py-2 ${selected ? 'border-primary-border bg-primary-soft' : 'border-border bg-surface'}`}
              >
                <BankLogo bank={bank} />
                <Text className="flex-1 font-semibold text-ink">{bank.name}</Text>
                {selected && <Icon icon={Check} size="md" tone="primary" />}
              </Pressable>
            );
          })}
          {!matches.length && (
            <Text className="px-2 py-3 text-muted">Không tìm thấy ngân hàng phù hợp.</Text>
          )}
        </Card>
      )}
    </View>
  );
}
