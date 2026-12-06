import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { authApi, authHeaders } from '../config/api';

function UserCard({ user }) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{user.nombre}</Text>
      <Text style={styles.email}>{user.correo}</Text>
      <Text style={styles.status}>
        {user.correoVerificado ? 'Correo verificado' : 'Correo pendiente'}
      </Text>
    </View>
  );
}

export default function UsersScreen({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await authApi.get('/api/auth/usuarios', authHeaders(token));
        setUsers(response.data);
      } catch (error) {
        const message = error.response?.data?.error || 'No se pudieron cargar los usuarios.';
        setErrorMessage(message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, [token]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.info}>Cargando usuarios...</Text>
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{errorMessage}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Usuarios registrados</Text>
      <FlatList
        data={users}
        keyExtractor={(user) => String(user.id)}
        renderItem={({ item }) => <UserCard user={item} />}
        ListEmptyComponent={<Text style={styles.info}>No hay usuarios registrados.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#f3f6f9',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f3f6f9',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 18,
  },
  card: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
  },
  email: {
    marginTop: 6,
    color: '#536273',
  },
  status: {
    marginTop: 8,
    color: '#1d6f42',
  },
  info: {
    marginTop: 12,
    color: '#536273',
  },
  error: {
    color: '#b42318',
    textAlign: 'center',
  },
});
