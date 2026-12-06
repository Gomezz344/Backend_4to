import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authApi } from '../config/api';

export default function RegisterScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!nombre || !correo || !password) {
      Alert.alert('Datos incompletos', 'Completa todos los campos.');
      return;
    }

    try {
      setLoading(true);
      await authApi.post('/api/auth/registro', {
        nombre,
        correo,
        password,
      });
      Alert.alert('Cuenta creada', 'Revisa tu correo y escribe el código recibido.');
      navigation.navigate('VerifyEmail', { correo });
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo crear la cuenta.';
      Alert.alert('Error de registro', message);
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
});

