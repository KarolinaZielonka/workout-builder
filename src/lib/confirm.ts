import { Alert, Platform } from 'react-native';

type Options = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
};

export function confirm({ title, message, confirmLabel, onConfirm }: Options) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Keep going', style: 'cancel' },
    { text: confirmLabel, onPress: onConfirm },
  ]);
}
