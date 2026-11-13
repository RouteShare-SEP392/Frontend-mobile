// Uber-style icon exploration for RouteShare (dev-only): isometric service tiles,
// solid glyph tab bar, account menu and the full glyph set.
import React from 'react';
import { Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Card, Divider, SectionTitle } from '../../kit/primitives';
import { UberTileIcon, type UberTileName } from '../../icon-styles/uber-tiles';
import { UberGlyph, UBER_GLYPH_NAMES, type UberGlyphName } from '../../icon-styles/uber-glyphs';

const TILES: { name: UberTileName; label: string }[] = [
  { name: 'car', label: 'Đi chung' },
  { name: 'publish', label: 'Đăng chuyến' },
  { name: 'calendar', label: 'Lịch cố định' },
  { name: 'repeat', label: 'Định kỳ' },
  { name: 'bike', label: 'Xe máy' },
  { name: 'wallet', label: 'Ví' },
  { name: 'history', label: 'Lịch sử' },
  { name: 'shield', label: 'An toàn' },
  { name: 'bell', label: 'Thông báo' },
  { name: 'pin', label: 'Điểm đón' },
  { name: 'chat', label: 'Tin nhắn' },
  { name: 'star', label: 'Đánh giá' },
];

const TABS: { name: UberGlyphName; label: string }[] = [
  { name: 'home', label: 'Trang chủ' },
  { name: 'car', label: 'Chuyến đi' },
  { name: 'publish', label: 'Đăng chuyến' },
  { name: 'chat', label: 'Tin nhắn' },
  { name: 'account', label: 'Tài khoản' },
];

const MENU: { name: UberGlyphName; title: string; subtitle?: string }[] = [
  { name: 'wallet', title: 'Ví RouteShare', subtitle: 'Số dư 450.000 đ' },
  { name: 'calendar', title: 'Lịch trình cố định' },
  { name: 'activity', title: 'Lịch sử chi phí' },
  { name: 'shield', title: 'An toàn', subtitle: 'Liên hệ khẩn cấp, SOS' },
  { name: 'bell', title: 'Thông báo' },
  { name: 'settings', title: 'Cài đặt' },
  { name: 'info', title: 'Điều khoản & hỗ trợ' },
];

export function UberIconsScreen() {
  return (
    <ProtoScreen
      title="Icon kiểu Uber"
      subtitle="Isometric tiles · solid glyphs"
      background="bg-surface"
    >
      <Text className="text-xs text-muted mb-2">
        Tham khảo phong cách Uber trên Mobbin; hình vẽ là của RouteShare (SVG tự dựng), giữ điểm
        nhấn Rêu/Chanh.
      </Text>

      <SectionTitle title="Lưới dịch vụ (tile isometric)" />
      <View className="flex-row flex-wrap -mx-1">
        {TILES.map(({ name, label }) => (
          <View key={name} className="w-1/4 p-1">
            <View className="rounded-xl bg-surface-muted items-center pt-2 pb-2">
              <UberTileIcon name={name} size={56} />
              <Text className="text-xs font-medium text-ink mt-0.5" numberOfLines={1}>
                {label}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <SectionTitle title="Tile lớn (kiểu “Choose a ride”)" />
      <View className="flex-row -mx-1">
        {(['car', 'calendar', 'shield'] as UberTileName[]).map((name) => (
          <View key={name} className="flex-1 p-1">
            <View className="rounded-2xl bg-surface-muted items-center py-3">
              <UberTileIcon name={name} size={96} />
            </View>
          </View>
        ))}
      </View>

      <SectionTitle title="Thanh tab (glyph đặc)" />
      <Card className="flex-row p-0 py-2">
        {TABS.map(({ name, label }, i) => (
          <View key={name} className="flex-1 items-center">
            <UberGlyph name={name} size={24} tone={i === 0 ? 'ink' : 'subtle'} />
            <Text className={`text-[10px] mt-1 ${i === 0 ? 'font-bold text-ink' : 'text-muted'}`}>
              {label}
            </Text>
          </View>
        ))}
      </Card>

      <SectionTitle title="Menu tài khoản" />
      <Card className="py-1">
        {MENU.map(({ name, title, subtitle }, i) => (
          <View key={name}>
            {i > 0 ? <Divider /> : null}
            <View className="flex-row items-center min-h-[52px]">
              <UberGlyph name={name} size={20} />
              <View className="ml-4 flex-1">
                <Text className="text-[15px] font-medium text-ink">{title}</Text>
                {subtitle ? <Text className="text-xs text-muted">{subtitle}</Text> : null}
              </View>
            </View>
          </View>
        ))}
      </Card>

      <SectionTitle title={`Bộ glyph đặc (${UBER_GLYPH_NAMES.length})`} />
      <Card className="flex-row flex-wrap px-1">
        {UBER_GLYPH_NAMES.map((name) => (
          <View key={name} className="w-1/6 items-center py-3">
            <UberGlyph name={name} size={26} />
            <Text className="text-[9px] text-muted mt-1" numberOfLines={1}>
              {name}
            </Text>
          </View>
        ))}
      </Card>
      <Card className="flex-row flex-wrap px-1 mt-2 bg-primary-strong">
        {UBER_GLYPH_NAMES.map((name) => (
          <View key={name} className="w-1/6 items-center py-3">
            <UberGlyph name={name} size={26} tone="on-primary" />
          </View>
        ))}
      </Card>
    </ProtoScreen>
  );
}
