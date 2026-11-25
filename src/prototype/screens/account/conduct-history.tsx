import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Badge, Card, Segmented } from '@/components/ui/primitives';
import { ProtoScreen } from '../../kit/layout';

const ROLES = ['Hành khách', 'Tài xế'] as const;
type Role = (typeof ROLES)[number];

// Design examples only; never use as policy defaults or show in the signed-in app.
const RECORDS = [
  {
    id: 'demo-passenger-1',
    role: 'Hành khách',
    title: 'Không có mặt tại điểm đón',
    points: 3,
    appliedAt: '09:15, 24 Th11 2026',
    occurredAt: '07:40, 24 Th11 2026',
    reference: 'Đặt chỗ mẫu RS-012',
    reason:
      'Sau khi xem xét phản ánh, quản trị viên xác nhận bạn không có mặt tại điểm đón đã hẹn và không hủy đặt chỗ trước giờ đón.',
  },
  {
    id: 'demo-passenger-2',
    role: 'Hành khách',
    title: 'Ứng xử không phù hợp',
    points: 2,
    appliedAt: '16:20, 18 Th11 2026',
    occurredAt: null,
    reference: null,
    reason: 'Quản trị viên xác nhận có lời lẽ không phù hợp trong trao đổi về chuyến đi.',
  },
  {
    id: 'demo-driver-1',
    role: 'Tài xế',
    title: 'Không đến đón hành khách',
    points: 5,
    appliedAt: '10:30, 22 Th11 2026',
    occurredAt: '08:00, 22 Th11 2026',
    reference: 'Chuyến mẫu RS-034',
    reason:
      'Sau khi đối chiếu lịch trình và phản ánh, quản trị viên xác nhận bạn không đến đón hành khách theo giờ đã hẹn.',
  },
] as const;

export function ConductHistoryScreen() {
  const [role, setRole] = useState<Role>('Hành khách');
  const [expanded, setExpanded] = useState<string | null>(null);
  const rows = RECORDS.filter((record) => record.role === role);

  return (
    <ProtoScreen title="Lịch sử vi phạm">
      <Text className="mb-4 text-sm text-muted">
        Xem những lần quản trị viên trừ điểm theo từng vai trò.
      </Text>
      <Segmented
        options={ROLES}
        value={role}
        onChange={(next) => {
          setRole(next);
          setExpanded(null);
        }}
      />
      <Text className="mb-3 mt-5 text-sm font-semibold text-muted">
        {rows.length} quyết định · Mới nhất trước
      </Text>
      <View className="gap-3">
        {rows.map((row) => {
          const isOpen = expanded === row.id;
          return (
            <Card key={row.id} className="p-0 border-border">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${row.title}, trừ ${row.points} điểm, ${row.appliedAt}`}
                accessibilityHint={isOpen ? 'Thu gọn chi tiết' : 'Xem chi tiết quyết định'}
                accessibilityState={{ expanded: isOpen }}
                onPress={() => setExpanded(isOpen ? null : row.id)}
                className="min-h-11 flex-row items-start gap-3 rounded-2xl p-4 active:bg-surface-muted"
              >
                <View className="size-10 items-center justify-center rounded-xl bg-danger-soft">
                  <Icon icon={ShieldAlert} size="md" tone="danger" />
                </View>
                <View className="min-w-0 flex-1 gap-1">
                  <Text className="text-base font-bold text-ink">{row.title}</Text>
                  <Text className="text-xs text-muted">Trừ điểm lúc {row.appliedAt}</Text>
                  <Badge label={`−${row.points} điểm`} tone="danger" icon={false} />
                </View>
                <Icon icon={isOpen ? ChevronUp : ChevronDown} size="sm" tone="muted" />
              </Pressable>
              {isOpen && (
                <View className="gap-3 border-t border-border px-4 py-4">
                  <View className="gap-1 rounded-xl bg-surface-muted p-3">
                    <Text className="text-sm font-bold text-ink">Lý do trừ điểm</Text>
                    <Text className="text-sm leading-5 text-ink">{row.reason}</Text>
                  </View>
                  <View className="gap-2">
                    <Text className="text-sm text-muted">
                      Thời điểm xảy ra:{' '}
                      <Text className="font-semibold text-ink">
                        {row.occurredAt ?? 'Không ghi nhận'}
                      </Text>
                    </Text>
                    <Text className="text-sm text-muted">
                      Thời điểm trừ điểm:{' '}
                      <Text className="font-semibold text-ink">{row.appliedAt}</Text>
                    </Text>
                    {row.reference && (
                      <Text className="text-sm text-muted">
                        Liên quan: <Text className="font-semibold text-ink">{row.reference}</Text>
                      </Text>
                    )}
                  </View>
                </View>
              )}
            </Card>
          );
        })}
      </View>
    </ProtoScreen>
  );
}
