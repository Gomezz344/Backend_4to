import { Button, View } from 'react-native';

export default function AppButton({ title, onPress, disabled = false }) {
  return (
    <View style={{ marginVertical: 6 }}>
      <Button title={title} onPress={onPress} disabled={disabled} />
    </View>
  );
}

