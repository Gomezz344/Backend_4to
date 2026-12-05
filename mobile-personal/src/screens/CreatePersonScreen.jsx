import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authHeaders, gestionApi } from '../config/api';

export default function CreatePersonScreen({ navigation, token }) {
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!nombres || !apellidos || !fechaNacimiento || !ciudad) {
      Alert.alert('Datos incompletos', 'Completa todos los campos.');
      return;
    }

    try {
      setLoading(true);
      await gestionApi.post(
        '/api/usuarios',
        { nombres, apellidos, fechaNacimiento, ciudad },
        authHeaders(token)
      );
      Alert.alert('Listo', 'La persona fue creada.');
      navigation.goBack();
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo crear la persona.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <InputField label="Nombres" value={nombres} onChangeText={setNombres} />
      <InputField label="Apellidos" value={apellidos} onChangeText={setApellidos} />
      <InputField
        label="Fecha de nacimiento"
        value={fechaNacimiento}
        onChangeText={setFechaNacimiento}
        placeholder="YYYY-MM-DD"
      />
      <InputField label="Ciudad" value={ciudad} onChangeText={setCiudad} />

      <View style={styles.button}>
        <AppButton
          title={loading ? 'Guardando...' : 'Guardar persona'}
          onPress={handleSave}
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f3f6f9',
    flexGrow: 1,
  },
  button: {
    marginTop: 10,
  },
});

