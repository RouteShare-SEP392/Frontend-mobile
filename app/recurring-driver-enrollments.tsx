import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { DriverEnrollmentList } from '@/components/recurring/driver-enrollment-list';

export default function Screen() {
  const { user } = useAuth();
  const { templateId } = useLocalSearchParams<{ templateId: string }>();
  return (
    <RecurringPage title="Khách định kỳ">
      {user && templateId ? (
        <DriverEnrollmentList key={user.id + ':' + templateId} templateId={templateId} />
      ) : (
        <Text>Không thể mở danh sách.</Text>
      )}
    </RecurringPage>
  );
}
