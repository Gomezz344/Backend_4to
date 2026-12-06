import { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { AUTH_URL, authApi } from '../config/api';

export default function LoginScreen({ navigation, onLogin }) {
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

  function openProvider(provider) {
    Linking.openURL(AUTH_URL + '/api/auth/' + provider);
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

      <Text style={styles.or}>O continúa con</Text>
      <AppButton title="Continuar con Google" onPress={() => openProvider('google')} />
      <AppButton title="Continuar con Facebook" onPress={() => openProvider('facebook')} />

      <Text style={styles.registerText}>¿No tienes una cuenta?</Text>
      <AppButton title="Registrarme" onPress={() => navigation.navigate('Register')} />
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
  or: {
    textAlign: 'center',
    marginVertical: 12,
    color: '#536273',
  },
  registerText: {
    textAlign: 'center',
    marginTop: 14,
    color: '#536273',
  },
});

