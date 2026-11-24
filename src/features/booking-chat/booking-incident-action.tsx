import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { useRef, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { ListRow } from '@/components/ui/primitives';
import { Headset } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const REPORT_BOOKING_INCIDENT = gql`
  mutation ReportBookingIncident($bookingId: ID!, $clientRequestId: ID!, $description: String!) {
    reportBookingIncident(
      bookingId: $bookingId
      clientRequestId: $clientRequestId
      description: $description
    ) {
      id
    }
  }
`;

const REPORT_ENROLLMENT_INCIDENT = gql`
  mutation ReportEnrollmentIncident($bookingId: ID!, $clientRequestId: ID!, $description: String!) {
    reportBookingIncident: reportEnrollmentIncident(
      enrollmentId: $bookingId
      clientRequestId: $clientRequestId
      description: $description
    ) {
      id
    }
  }
`;
export function BookingIncidentAction({
  bookingId,
  enrollment = false,
  listRow = false,
  postTrip = false,
  label = 'Báo cáo sự cố',
}: {
  bookingId: string;
  enrollment?: boolean;
  listRow?: boolean;
  postTrip?: boolean;
  label?: string;
}) {
  const router = useRouter();
  const request = useRef<{ id: string; description: string } | undefined>(undefined);
  const pending = useRef(false);
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [submitReport] = useMutation<{ reportBookingIncident: { id: string } }>(
    enrollment ? REPORT_ENROLLMENT_INCIDENT : REPORT_BOOKING_INCIDENT,
  );

  const submit = async () => {
    const text = description.trim();
    if (!text || pending.current) return;
    if (request.current?.description !== text) {
      request.current = { id: randomUUID(), description: text };
    }
    pending.current = true;
    setStatus('saving');
    try {
      const result = await submitReport({
        variables: { bookingId, clientRequestId: request.current.id, description: text },
      });
      if (!result.data?.reportBookingIncident.id) throw new Error('Missing report acknowledgment');
      setStatus('saved');
      setOpen(false);
      setDescription('');
      request.current = undefined;
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  };
  const close = () => {
    if (!pending.current) setOpen(false);
  };
  const openReport = () => {
    if (postTrip) {
      router.push({ pathname: '/support-cases', params: { bookingId } });
      return;
    }
    setStatus('idle');
    setOpen(true);
  };

  return (
    <>
      {listRow ? (
        <ListRow title={label} icon={Headset} onPress={openReport} />
      ) : (
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center"
          onPress={openReport}
        >
          <Text className="font-semibold text-primary">{label}</Text>
        </Pressable>
      )}
      {status === 'saved' ? <Text accessibilityRole="alert">Đã gửi báo cáo.</Text> : null}
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <View className="flex-1 justify-center bg-ink/40 p-5">
          <View className="gap-3 rounded-2xl bg-surface p-4">
            <Text className="text-lg font-bold text-ink">{label}</Text>
            <Text>Quản trị viên có thể xem tin nhắn liên quan để xử lý báo cáo.</Text>
            <TextInput
              accessibilityLabel="Mô tả sự cố"
              placeholder="Mô tả sự cố"
              value={description}
              onChangeText={setDescription}
              multiline
              editable={status !== 'saving'}
              maxLength={2000}
              className="min-h-20 rounded-xl border border-border p-3"
            />
            {status === 'error' ? (
              <Text accessibilityRole="alert" className="text-danger">
                Chưa gửi được báo cáo. Vui lòng thử lại.
              </Text>
            ) : null}
            <View className="flex-row justify-end gap-3">
              <Pressable
                accessibilityRole="button"
                onPress={close}
                disabled={status === 'saving'}
                className="min-h-11 justify-center"
              >
                <Text>Đóng</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void submit()}
                disabled={!description.trim() || status === 'saving'}
                className="min-h-11 justify-center"
              >
                <Text className="font-semibold text-primary">
                  {status === 'saving' ? 'Đang gửi' : 'Gửi báo cáo'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
