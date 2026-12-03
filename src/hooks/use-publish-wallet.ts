import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

export function usePublishWallet() {
  const router = useRouter();
  return (message: string) => {
    Alert.alert('Chưa thể đăng chuyến', message, [
      { text: 'Để sau', style: 'cancel' },
      {
        text: 'Mở Ví',
        onPress: () => router.push({ pathname: '/wallet-detail', params: { fromPublish: '1' } }),
      },
    ]);
  };
}
