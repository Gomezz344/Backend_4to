import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authApi } from '../config/api';

export default function RegisterScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleRegister() {
    setMessage('');
    setErrorMessage('');

    if (!nombre || !correo || !password) {
      setErrorMessage('Completa todos los campos.');
      return;
    }

    try {
      setLoading(true);
      await authApi.post('/api/auth/registro', {
        nombre,
        correo,
        password,
      });
      setMessage('Cuenta creada. Revisa tu correo y escribe el código recibido.');
      navigation.navigate('VerifyEmail', { correo });
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo crear la cuenta.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <InputField label="Nombre" value={nombre} onChangeText={setNombre} />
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
        placeholder="Mayúscula, minúscula y número"
        secureTextEntry
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}
      <AppButton
        title={loading ? 'Creando cuenta...' : 'Crear cuenta'}
        onPress={handleRegister}
        disabled={loading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f3f6f9',
  },
  error: {
    color: '#b42318',
    marginBottom: 10,
  },
  success: {
    color: '#067647',
    marginBottom: 10,
  },
});

