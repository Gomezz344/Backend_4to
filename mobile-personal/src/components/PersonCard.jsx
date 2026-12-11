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
      <Text style={styles.socialTitle}>Telefonos</Text>
      {person.telefonos && person.telefonos.length > 0 ? (
        person.telefonos.map((phone) => (
          <Text key={phone.id} style={styles.phoneText}>
            {phone.numero} ({phone.tipo})
          </Text>
        ))
      ) : (
        <Text style={styles.noSocial}>Sin telefonos</Text>
      )}
      <Text style={styles.socialTitle}>Redes sociales</Text>
      {person.perfilesSociales && person.perfilesSociales.length > 0 ? (
        person.perfilesSociales.map((profile) => (
          <Text key={profile.redSocialId} style={styles.socialLink}>
            {profile.redSocial}: {profile.urlPerfil}
          </Text>
        ))
      ) : (
        <Text style={styles.noSocial}>Sin redes sociales</Text>
      )}
      <View style={styles.buttons}>
        <AppButton title="Editar" onPress={() => onEdit(person)} />
        <AppButton title="Eliminar" onPress={() => onDelete(person)} secondary />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#dddddd',
  },
  name: {
    color: '#172033',
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 5,
  },
  buttons: {
    marginTop: 8,
  },
  socialTitle: {
    color: '#344054',
    fontWeight: '700',
    marginTop: 12,
  },
  socialLink: {
    color: '#2563eb',
    marginTop: 4,
  },
  phoneText: {
    color: '#475467',
    marginTop: 4,
  },
  noSocial: {
    color: '#98a2b3',
    marginTop: 4,
  },
});

