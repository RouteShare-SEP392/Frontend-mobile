import { Alert, Platform } from 'react-native';

/**
 * Alert.alert is a no-op on react-native-web, so buttons that only open an Alert
 * look dead in the browser. These helpers fall back to the browser's own dialogs.
 */

/** Asks the user to confirm; `onConfirm` runs only if they accept. */
export function confirmDialog({
  title,
  message,
  confirmText = 'Đồng ý',
  cancelText = 'Hủy',
  onConfirm,
}: {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
}) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    { text: confirmText, onPress: onConfirm },
  ]);
}

/** Shows an information/error message with a single OK button. */
export function notifyDialog(title: string, message: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}
