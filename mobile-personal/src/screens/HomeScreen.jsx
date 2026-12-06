import { StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';

export default function HomeScreen({ navigation, email, onLogout }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido</Text>
      <Text style={styles.email}>{email}</Text>

      <AppButton title="Ver personas" onPress={() => navigation.navigate('People')} />
      <AppButton title="Crear persona" onPress={() => navigation.navigate('CreatePerson')} />
      <AppButton title="Ver usuarios registrados" onPress={() => navigation.navigate('Users')} />
      <AppButton title="Cerrar sesión" onPress={onLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#f3f6f9',
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    marginBottom: 5,
  },
  email: {
    color: '#536273',
    marginBottom: 24,
  },
});

