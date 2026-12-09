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
    padding: 22,
    backgroundColor: '#f5f7fb',
    flexGrow: 1,
  },
  hero: {
    padding: 24,
    marginBottom: 24,
    borderRadius: 22,
    backgroundColor: '#172554',
  },
  eyebrow: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  title: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 6,
  },
  email: {
    color: '#bfdbfe',
    marginBottom: 16,
  },
  description: {
    color: '#dbeafe',
    lineHeight: 21,
  },
  sectionTitle: {
    color: '#172033',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 12,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e7eaf0',
    shadowColor: '#172033',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardNumber: {
    color: '#2563eb',
    fontSize: 18,
    fontWeight: '800',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: '#172033',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardDescription: {
    color: '#667085',
    lineHeight: 19,
  },
});
