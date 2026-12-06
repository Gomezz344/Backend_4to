import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authApi } from '../config/api';

export default function VerifyEmailScreen({ route, navigation }) {
  const [correo, setCorreo] = useState(route.params?.correo || '');
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    if (!correo || !codigo) {
      Alert.alert('Datos incompletos', 'Escribe el correo y el código.');
      return;
    }

    try {
      setLoading(true);
      await authApi.post('/api/auth/verificar', { correo, codigo });
      Alert.alert('Correo verificado', 'Ya puedes iniciar sesión.', [
        { text: 'Ir al login', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo verificar el correo.';
      Alert.alert('Error de verificación', message);
    } finally {
      setLoading(false);
    }
  }

  async function resendCode() {
    try {
      await authApi.post('/api/auth/reenviar-verificacion', { correo });
      Alert.alert('Código enviado', 'Revisa nuevamente tu correo.');
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo reenviar el código.';
      Alert.alert('Error', message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verifica tu correo</Text>
      <Text style={styles.description}>
        Escribe el código de seis dígitos que recibiste.
      </Text>
      <InputField label="Correo" value={correo} onChangeText={setCorreo} />
      <InputField
        label="Código"
        value={codigo}
        onChangeText={setCodigo}
        placeholder="123456"
      />
      <AppButton
        title={loading ? 'Verificando...' : 'Verificar correo'}
        onPress={handleVerify}
        disabled={loading}
      />
      <AppButton title="Reenviar código" onPress={resendCode} />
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
});

