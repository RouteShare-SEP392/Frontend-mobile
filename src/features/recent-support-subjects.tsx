import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useAuth } from '@/context/auth.context';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';

const RECENT_SUBJECTS = gql`
  query MyRecentSupportSubjects($role: String!) {
    myRecentSupportSubjects(role: $role) {
      id
      departure
      pickup
      dropoff
      bookingCode
    }
  }
`;

const ROLES = { PASSENGER: 'Hành khách', DRIVER: 'Tài xế' } as const;
type Role = keyof typeof ROLES;
type Subject = {
  id: string;
  departure: string;
  pickup: string | null;
  dropoff: string | null;
  bookingCode: string | null;
};

export function RecentSupportSubjects() {
  const router = useRouter();
  const locked = useAuth().user?.status === 'SUSPENDED';
  const [role, setRole] = useState<Role>('PASSENGER');
  const { data, loading, error, refetch } = useQuery<{ myRecentSupportSubjects: Subject[] }>(
    RECENT_SUBJECTS,
    { variables: { role }, fetchPolicy: 'network-only' },
  );
  const subjects = data?.myRecentSupportSubjects ?? [];

  function open(id: string) {
    if (role === 'PASSENGER')
      router.push({ pathname: '/support-cases', params: { bookingId: id } });
    // A locked driver cannot open the trip screen, so report the trip directly.
    else if (locked) router.push({ pathname: '/support-cases', params: { tripId: id } });
    else router.push({ pathname: '/published-trip-detail', params: { id } });
  }

  return (
    <>
      <View accessibilityRole="tablist" className="flex-row flex-wrap gap-2">
        {(Object.keys(ROLES) as Role[]).map((item) => (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: role === item }}
            onPress={() => setRole(item)}
            className={`min-h-11 justify-center rounded-full border px-4 ${role === item ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
          >
            <Text className="font-semibold text-ink">{ROLES[item]}</Text>
          </Pressable>
        ))}
      </View>
      <Text className="font-semibold text-ink">
        {role === 'PASSENGER' ? 'Lượt đặt gần nhất' : 'Chuyến gần nhất'}
      </Text>
      {role === 'DRIVER' && (
        <Text className="text-sm text-muted">
          Mở chuyến để chọn lượt khách liên quan hoặc báo cáo sự cố chung của chuyến.
        </Text>
      )}
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState
          message="Không tải được các chuyến gần nhất."
          onRetry={() => void refetch().catch(() => {})}
        />
      ) : subjects.length === 0 ? (
        <Text className="text-muted">
          Chưa có chuyến hoặc lượt đặt đủ điều kiện báo cáo ở vai trò này.
        </Text>
      ) : (
        subjects.map((subject) => (
          <Pressable
            key={subject.id}
            accessibilityRole="button"
            onPress={() => open(subject.id)}
            className="min-h-11 gap-1 rounded-xl border border-border bg-surface p-4"
          >
            <Text className="font-semibold text-ink">
              {formatVietnamDisplayTimestamp(subject.departure)}
            </Text>
            {(subject.pickup || subject.dropoff) && (
              <Text className="text-ink">
                {[subject.pickup, subject.dropoff].filter(Boolean).join(' → ')}
              </Text>
            )}
            {subject.bookingCode && (
              <Text className="text-muted">Mã đặt chỗ: {subject.bookingCode}</Text>
            )}
          </Pressable>
        ))
      )}
      {locked ? null : (
        <Button variant="secondary" onPress={() => router.push('/trip-history')}>
          Xem các chuyến cũ hơn
        </Button>
      )}
    </>
  );
}
