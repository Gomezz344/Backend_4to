import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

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
  const [search, setSearch] = useState('');

  const handleSearch = useCallback((text) => {
    setSearch(text);
  }, []);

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

  const filteredUsers = users.filter((user) => {
    const userText = `${user.nombre} ${user.correo}`.toLowerCase();
    return userText.includes(search.toLowerCase());
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Usuarios registrados</Text>
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={handleSearch}
        placeholder="Buscar por nombre o correo"
      />
      <FlatList
        data={filteredUsers}
        keyExtractor={(user) => String(user.id)}
        renderItem={({ item }) => <UserCard user={item} />}
        ListEmptyComponent={<Text style={styles.info}>No se encontraron usuarios.</Text>}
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
    padding: 18,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e7eaf0',
  },
  name: {
    color: '#172033',
    fontSize: 18,
    fontWeight: '700',
  },
  email: {
    marginTop: 6,
    color: '#667085',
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
  search: {
    height: 44,
    marginBottom: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#cbd5df',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
});
