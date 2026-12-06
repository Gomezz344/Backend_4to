import { StyleSheet, Text, View } from 'react-native';

import AppButton from './AppButton';

export default function PersonCard({ person, onEdit, onDelete }) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>
        {person.nombres} {person.apellidos}
      </Text>
      <Text>Ciudad: {person.ciudad}</Text>
      <Text>Edad: {person.edad} años</Text>
      <Text>Fecha de nacimiento: {person.fechaNacimiento}</Text>
      <View style={styles.buttons}>
        <AppButton title="Editar" onPress={() => onEdit(person)} />
        <AppButton title="Eliminar" onPress={() => onDelete(person)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e5ea',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 5,
  },
  buttons: {
    marginTop: 8,
  },
});

