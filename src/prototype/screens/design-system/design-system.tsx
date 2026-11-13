// Design-system demo (plan §7 step 5): every colour token, icon size/tone and
// Button / IconButton variant in one dev-only screen.
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Bell, Car, Heart, MapPin, Settings, X } from 'lucide-react-native';
import { Icon, ICON_SIZES, type IconSize, type IconTone } from '@/components/ui/icon';
import { Button, type ButtonVariant } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { map, palette, semantic } from '@/theme/tokens';
import { ProtoScreen } from '../../kit/layout';
import { Card, SectionTitle } from '../../kit/primitives';

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
const TONES: IconTone[] = [
  'ink',
  'muted',
  'subtle',
  'primary',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
  'star',
];

function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <View className="w-1/3 p-1">
      <View className="h-12 rounded-lg border border-border" style={{ backgroundColor: value }} />
      <Text className="text-[11px] font-semibold text-ink mt-1" numberOfLines={1}>
        {name}
      </Text>
      <Text className="text-[10px] text-muted">{value}</Text>
    </View>
  );
}

export function DesignSystemScreen() {
  const [loading, setLoading] = useState(false);
  return (
    <ProtoScreen title="Design system" subtitle="tokens.js · Icon · Button">
      <Card className="bg-primary-soft border-primary-soft">
        <Text className="text-sm text-primary-strong">
          Màu chính tạm theo hướng A “Rêu / Chanh”, đang chờ team chốt. Đổi hướng chỉ cần sửa giá
          trị trong src/theme/tokens.js; tên token giữ nguyên.
        </Text>
      </Card>

      <SectionTitle title="Semantic tokens" />
      <View className="flex-row flex-wrap -mx-1">
        {Object.entries(semantic).map(([name, value]) => (
          <Swatch key={name} name={name} value={value} />
        ))}
      </View>

      <SectionTitle title="Neutral ramp (thay gray-*)" />
      <View className="flex-row flex-wrap -mx-1">
        {Object.entries(palette.neutral).map(([shade, value]) => (
          <Swatch key={shade} name={`neutral-${shade}`} value={value} />
        ))}
      </View>

      <SectionTitle title="Map roles" />
      <View className="flex-row flex-wrap -mx-1">
        {Object.entries(map).map(([name, value]) => (
          <Swatch key={name} name={`map-${name}`} value={value} />
        ))}
      </View>

      <SectionTitle title="Icon · size" />
      <Card className="flex-row items-end justify-between">
        {(Object.keys(ICON_SIZES) as IconSize[]).map((size) => (
          <View key={size} className="items-center">
            <Icon icon={Car} size={size} tone="primary" />
            <Text className="text-[10px] text-muted mt-1">
              {size} · {ICON_SIZES[size]}
            </Text>
          </View>
        ))}
      </Card>

      <SectionTitle title="Icon · tone" />
      <Card className="flex-row flex-wrap">
        {TONES.map((tone) => (
          <View key={tone} className="w-1/5 items-center py-2">
            <Icon icon={Heart} size="lg" tone={tone} filled={tone === 'star'} />
            <Text className="text-[10px] text-muted mt-1">{tone}</Text>
          </View>
        ))}
        <View className="w-1/5 items-center py-2">
          <Icon icon={MapPin} size="lg" tone="map-pickup" filled />
          <Text className="text-[10px] text-muted mt-1">map-pickup</Text>
        </View>
      </Card>

      <SectionTitle title="Button · variant" />
      <Card>
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} leftIcon={Car} className="mb-2">
            {variant}
          </Button>
        ))}
      </Card>

      <SectionTitle title="Button · size & state" />
      <Card>
        <View className="flex-row items-center mb-2">
          <Button size="sm" className="mr-2">
            sm
          </Button>
          <Button size="md" className="mr-2">
            md
          </Button>
          <Button size="lg">lg</Button>
        </View>
        <Button
          fullWidth
          size="lg"
          loading={loading}
          onPress={() => setLoading(true)}
          className="mb-2"
        >
          {loading ? 'Đang gửi' : 'Bấm để xem loading'}
        </Button>
        <Button fullWidth variant="outline" onPress={() => setLoading(false)} className="mb-2">
          Tắt loading
        </Button>
        <Button fullWidth disabled>
          disabled
        </Button>
      </Card>

      <SectionTitle title="IconButton" />
      <Card className="flex-row items-center justify-between">
        {VARIANTS.map((variant) => (
          <IconButton key={variant} icon={Bell} accessibilityLabel={variant} variant={variant} />
        ))}
        <View className="bg-primary rounded-full">
          <IconButton icon={Settings} accessibilityLabel="Cài đặt" tone="on-primary" />
        </View>
        <IconButton icon={X} accessibilityLabel="Đóng" size="lg" variant="outline" />
      </Card>
    </ProtoScreen>
  );
}
