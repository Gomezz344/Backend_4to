import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authApi } from '../config/api';

export default function LoginScreen({ onLogin }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!correo || !password) {
      Alert.alert('Datos incompletos', 'Escribe tu correo y contraseña.');
      return;
    }

    try {
      setLoading(true);
      const response = await authApi.post('/api/auth/login', {
        correo,
        password,
      });
      onLogin(response.data.token, correo);
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo iniciar sesión.';
      Alert.alert('Error de inicio de sesión', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gestión de personal</Text>
      <Text style={styles.subtitle}>Ingresa con tu cuenta verificada</Text>

      <InputField
        label="Correo"
        value={correo}
        onChangeText={setCorreo}
        placeholder="correo@ejemplo.com"
      />
      <InputField
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        placeholder="Tu contraseña"
        secureTextEntry
      />

      <AppButton
        title={loading ? 'Ingresando...' : 'Iniciar sesión'}
        onPress={handleLogin}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f3f6f9',
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: '#536273',
    marginBottom: 24,
  },
});

