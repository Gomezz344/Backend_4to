import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authApi } from '../config/api';

export default function VerifyEmailScreen({ route, navigation }) {
  const [correo, setCorreo] = useState(route.params?.correo || '');
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [resendMessage, setResendMessage] = useState('');

  async function handleVerify() {
    if (loading) return;

    setErrorMessage('');
    setResendMessage('');

    if (!correo || !codigo) {
      setErrorMessage('Escribe el correo y el codigo.');
      return;
    }

    try {
      setLoading(true);
      await authApi.post('/api/auth/verificar', { correo, codigo });

      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo verificar el correo.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }

  async function resendCode() {
    setErrorMessage('');
    setResendMessage('');

    try {
      await authApi.post('/api/auth/reenviar-verificacion', { correo });
      setResendMessage('Codigo enviado. Revisa tu correo.');
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo reenviar el codigo.';
      setErrorMessage(message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verifica tu correo</Text>
      <Text style={styles.description}>
        Escribe el codigo de seis digitos que recibiste.
      </Text>
      <InputField label="Correo" value={correo} onChangeText={setCorreo} />
      <InputField
        label="Codigo"
        value={codigo}
        onChangeText={setCodigo}
        placeholder="123456"
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      {resendMessage ? <Text style={styles.success}>{resendMessage}</Text> : null}
      <AppButton
        title={loading ? 'Verificando...' : 'Verificar correo'}
        onPress={handleVerify}
        disabled={loading}
      />
      <AppButton title="Reenviar codigo" onPress={resendCode} disabled={loading} />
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
    fontSize: 23,
    fontWeight: '700',
    marginBottom: 8,
  },
  description: {
    color: '#536273',
    marginBottom: 20,
  },
  error: {
    marginBottom: 10,
    color: '#b42318',
  },
  success: {
    marginBottom: 10,
    color: '#1d6f42',
  },
});
