import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Badge, Card, Segmented } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useConductHistory, type ConductRole } from '@/hooks/use-conduct-history';
const ROLES = [
  { value: 'PASSENGER', label: 'Hành khách' },
  { value: 'DRIVER', label: 'Tài xế' },
] as const;
const date = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export default function ConductHistoryScreen() {
  const params = useLocalSearchParams<{ role?: string }>();
  const [role, setRole] = useState<ConductRole>(params.role === 'DRIVER' ? 'DRIVER' : 'PASSENGER');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const { data, loading, error, refetch } = useConductHistory(role, page);
  const history = data?.myConductHistory;
  return (
    <Screen header={<ScreenHeader title="Lịch sử vi phạm" />} scroll contentClassName="p-4 gap-3">
      <Segmented
        options={ROLES}
        value={role}
        onChange={(next) => {
          setRole(next);
          setPage(1);
          setOpen(null);
        }}
      />
      {loading ? (
        <Text className="text-muted">Đang tải quyết định…</Text>
      ) : error || !history ? (
        <Card>
          <Text className="mb-3 text-ink">Không tải được lịch sử vi phạm.</Text>
          <Button onPress={() => void refetch().catch(() => {})}>Thử lại</Button>
        </Card>
      ) : (
        <>
          <Card
            className={
              history.balance <= 4
                ? 'bg-warning-soft border-border'
                : 'bg-primary-soft border-border'
            }
          >
            <Text className="text-sm text-muted">
              Điểm tuân thủ tháng này · {role === 'PASSENGER' ? 'Hành khách' : 'Tài xế'}
            </Text>
            <Text className="text-2xl font-bold text-ink">{history.balance}/12 điểm</Text>
            <Text className="mt-1 text-sm text-muted">
              Điểm về 12 vào đầu tháng theo giờ Việt Nam. Lịch sử các tháng trước vẫn được lưu.
            </Text>
            {history.balance <= 4 && (
              <Text className="mt-1 text-warning-strong">
                {history.balance === 0
                  ? role === 'PASSENGER'
                    ? 'Bạn chưa thể đặt chuyến mới.'
                    : 'Bạn chưa thể đăng chuyến mới.'
                  : 'Điểm tuân thủ sắp hết.'}{' '}
                Chuyến đã có không bị hủy.
              </Text>
            )}
          </Card>
          {history.items.length === 0 && (
            <Card>
              <Text className="text-ink">Chưa có quyết định xử lý ở vai trò này.</Text>
            </Card>
          )}
          {history.items.map((item) => {
            const expanded = open === item.id;
            const label = item.delta < 0 ? `−${Math.abs(item.delta)} điểm` : 'Quyết định đảo';
            return (
              <Card key={item.id} className="p-0 border-border">
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  onPress={() => setOpen(expanded ? null : item.id)}
                  className="min-h-11 flex-row items-start gap-3 rounded-2xl p-4 active:bg-surface-muted"
                >
                  <View className="min-w-0 flex-1 gap-1">
                    <Text className="text-base font-bold text-ink">
                      {item.delta > 0 ? 'Đảo quyết định: ' : ''}
                      {item.title}
                    </Text>
                    <Text className="text-sm text-muted">
                      {item.topicLabel ?? 'Chưa phân nhóm'} · {item.code}
                    </Text>
                    <Text className="text-sm text-muted">
                      {date.format(new Date(item.createdAt))}
                    </Text>
                    <Badge
                      label={label}
                      tone={item.delta < 0 ? 'danger' : 'success'}
                      icon={false}
                    />
                    {!!item.reversedBy && <Badge label="Đã đảo quyết định" tone="neutral" />}
                  </View>
                  <Icon icon={expanded ? ChevronUp : ChevronDown} size="sm" tone="muted" />
                </Pressable>
                {expanded && (
                  <View className="gap-2 border-t border-border p-4">
                    <Text className="font-bold text-ink">
                      {item.delta < 0 ? 'Lý do trừ điểm' : 'Lý do đảo quyết định'}
                    </Text>
                    <Text className="text-ink">{item.reason}</Text>
                    {item.delta > 0 && (
                      <Text className="text-muted">
                        Đảo quyết định của tháng trước không cộng điểm vào tháng này.
                      </Text>
                    )}
                    {item.delta < 0 && (
                      <Text className="text-muted">
                        Thời điểm xảy ra:{' '}
                        {item.occurredAt
                          ? date.format(new Date(item.occurredAt))
                          : 'Không ghi nhận'}
                      </Text>
                    )}
                    <Text className="text-muted">
                      Thời điểm quyết định: {date.format(new Date(item.createdAt))} (giờ Việt Nam)
                    </Text>
                    <Text selectable className="text-muted">
                      Mã chuyến: {item.tripId}
                    </Text>
                    {!!item.bookingId && (
                      <Text selectable className="text-muted">
                        Mã đặt chỗ: {item.bookingId}
                      </Text>
                    )}
                  </View>
                )}
              </Card>
            );
          })}
          {(page > 1 || history.hasMore) && (
            <View className="flex-row gap-3">
              <Button
                variant="secondary"
                disabled={page === 1}
                onPress={() => {
                  setOpen(null);
                  setPage(page - 1);
                }}
              >
                Trang trước
              </Button>
              <Button
                variant="secondary"
                disabled={!history.hasMore}
                onPress={() => {
                  setOpen(null);
                  setPage(page + 1);
                }}
              >
                Trang sau
              </Button>
            </View>
          )}
        </>
      )}
    </Screen>
  );
}
