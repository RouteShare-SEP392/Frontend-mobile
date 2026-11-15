import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { colors } from '@/theme/colors';

interface Props {
  visible: boolean;
  suspendedUntil: string;
  onAcknowledge: () => void;
}

export function PublishSuspensionModal({ visible, suspendedUntil, onAcknowledge }: Props) {
  const date = new Date(suspendedUntil);
  const time = date.toLocaleTimeString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const day = date.toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return (
    <Modal
      testID="publish-suspension-modal"
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onAcknowledge}
    >
      <View cssInterop={false} style={styles.overlay}>
        <View cssInterop={false} style={styles.card} accessibilityViewIsModal>
          <View cssInterop={false} style={styles.icon}>
            <UberTileIcon name="shield" size={44} />
          </View>
          <Text cssInterop={false} accessibilityRole="header" style={styles.title}>
            Tạm khóa quyền đăng chuyến
          </Text>
          <Text cssInterop={false} accessibilityRole="alert" style={styles.message}>
            {`Bạn đang bị tạm khóa quyền tạo chuyến do vi phạm quy chế hoạt động đến ${time} ngày ${day} (giờ Việt Nam).`}
          </Text>
          <Pressable
            cssInterop={false}
            accessibilityRole="button"
            accessibilityLabel="Đã hiểu, về Trang chủ"
            onPress={onAcknowledge}
            style={styles.button}
          >
            <Text cssInterop={false} style={styles.buttonText}>
              Đã hiểu
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 35, 27, 0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  message: { color: colors.textSecondary, fontSize: 14, lineHeight: 22, textAlign: 'center' },
  button: {
    minHeight: 48,
    alignSelf: 'stretch',
    backgroundColor: colors.primary,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    marginTop: 4,
  },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '600' },
});
