import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authHeaders, gestionApi } from '../config/api';

export default function CreatePersonScreen({ navigation, route, token }) {
  const person = route.params?.person;
  const editing = Boolean(person);
  const [nombres, setNombres] = useState(person?.nombres || '');
  const [apellidos, setApellidos] = useState(person?.apellidos || '');
  const [fechaNacimiento, setFechaNacimiento] = useState(person?.fechaNacimiento || '');
  const [ciudad, setCiudad] = useState(person?.ciudad || '');
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!nombres || !apellidos || !fechaNacimiento || !ciudad) {
      Alert.alert('Datos incompletos', 'Completa todos los campos.');
      return;
    }

    try {
      setLoading(true);
      const data = { nombres, apellidos, fechaNacimiento, ciudad };
      if (editing) {
        await gestionApi.put(`/api/usuarios/${person.id}`, data, authHeaders(token));
      } else {
        await gestionApi.post('/api/usuarios', data, authHeaders(token));
      }
      Alert.alert('Listo', editing ? 'La persona fue actualizada.' : 'La persona fue creada.');
      navigation.goBack();
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo guardar la persona.';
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
          title={loading ? 'Guardando...' : editing ? 'Actualizar persona' : 'Guardar persona'}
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

