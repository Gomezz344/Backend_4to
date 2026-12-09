import { Pressable, StyleSheet, Text } from 'react-native';

export default function AppButton({ title, onPress, disabled = false, secondary = false }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        secondary ? styles.secondary : styles.primary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.text, secondary && styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 18,
    marginVertical: 6,
  },
  primary: {
    backgroundColor: '#2563eb',
  },
  secondary: {
    backgroundColor: '#e8eefc',
  },
  text: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryText: {
    color: '#1d4ed8',
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.5,
  },
});
