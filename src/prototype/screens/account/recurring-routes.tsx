// SRS #21 Recurring Routes — saved regular routes (3.2.4).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CalendarClock, Trash2 } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card } from '../../kit/primitives';
import { RECURRING_ROUTES } from '../../mock/data';
import { useGo } from '../../navigation';

export function RecurringRoutesScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Lịch trình cố định"
      footer={<Button label="Thêm lịch trình" onPress={() => go('recurring-route-form')} />}
    >
      <Text className="text-sm text-muted mb-4">
        Dùng để điền sẵn khi tìm chuyến, đăng chuyến và nhận gợi ý chuyến phù hợp.
      </Text>
      {RECURRING_ROUTES.map((route) => (
        <Pressable key={route.id} onPress={() => go('recurring-route-form')} className="mb-3">
          <Card>
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-blue-50 items-center justify-center">
                <CalendarClock size={20} color={colors.serviceBlue} />
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-[15px] font-bold text-ink">{route.name}</Text>
                <Text className="text-sm text-muted">
                  {route.from} → {route.to}
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Xóa lịch trình"
                className="w-11 h-11 items-center justify-center"
              >
                <Trash2 size={18} color={colors.danger} />
              </Pressable>
            </View>
            <Text className="text-xs text-muted mt-2">
              {route.days} · {route.window}
            </Text>
          </Card>
        </Pressable>
      ))}
    </ProtoScreen>
  );
}
