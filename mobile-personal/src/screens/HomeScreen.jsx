import { ScrollView, StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';

function InfoCard({ number, title, description }) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.cardNumber}>{number}</Text>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
    </View>
  );
}

export default function HomeScreen({ navigation, email, onLogout }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>GESTIÓN DE PERSONAL</Text>
        <Text style={styles.title}>Bienvenido</Text>
        <Text style={styles.email}>{email}</Text>
        <Text style={styles.description}>
          Administra personas, perfiles sociales y reportes desde un solo lugar.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Resumen de la aplicación</Text>
      <InfoCard
        number="01"
        title="Personas"
        description="Crea, consulta, edita y elimina registros personales."
      />
      <InfoCard
        number="02"
        title="Perfiles sociales"
        description="Agrega enlaces de X e Instagram a cada persona."
      />
      <InfoCard
        number="03"
        title="Reportes PDF"
        description="Genera un reporte descargable con la información registrada."
      />

      <Text style={styles.sectionTitle}>Accesos rápidos</Text>
      <AppButton title="Ir a personas" onPress={() => navigation.navigate('Personas')} />
      <AppButton
        title="Generar reporte"
        onPress={() => navigation.navigate('Reportes')}
        secondary
      />
      <AppButton title="Cerrar sesión" onPress={onLogout} secondary />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    backgroundColor: '#f4f4f4',
    flexGrow: 1,
  },
  hero: {
    padding: 18,
    marginBottom: 18,
    borderRadius: 8,
    backgroundColor: '#2f5d8c',
  },
  eyebrow: {
    color: '#dbeafe',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  title: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 6,
  },
  email: {
    color: '#e5e7eb',
    marginBottom: 12,
  },
  description: {
    color: '#ffffff',
    lineHeight: 20,
  },
  sectionTitle: {
    color: '#222222',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dddddd',
  },
  cardNumber: {
    color: '#2f5d8c',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: '#222222',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardDescription: {
    color: '#666666',
    lineHeight: 18,
  },
});
