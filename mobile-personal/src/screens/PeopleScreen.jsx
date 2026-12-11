import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import AppButton from '../components/AppButton';
import PersonCard from '../components/PersonCard';
import { authHeaders, gestionApi } from '../config/api';

export default function PeopleScreen({ navigation, token }) {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const handleSearch = useCallback((text) => {
    setSearch(text);
  }, []);

  const handleEdit = useCallback((person) => {
    navigation.navigate('CreatePerson', { person });
  }, [navigation]);

  const handleDelete = useCallback((person) => {
    Alert.alert(
      'Eliminar persona',
      `¿Quieres eliminar a ${person.nombres} ${person.apellidos}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', onPress: () => deletePerson(person.id) },
      ]
    );
  }, [token]);

  async function deletePerson(id) {
    try {
      await gestionApi.delete(`/api/usuarios/${id}`, authHeaders(token));
      setPeople((currentPeople) => currentPeople.filter((person) => person.id !== id));
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar la persona.');
    }
  }

  const loadPeople = useCallback(async () => {
    try {
      setLoading(true);
      const response = await gestionApi.get('/api/usuarios', authHeaders(token));
      const detailedPeople = await Promise.all(
        response.data.map(async (person) => {
          try {
            const detailResponse = await gestionApi.get(
              `/api/usuarios/${person.id}`,
              authHeaders(token)
            );
            return detailResponse.data;
          } catch (error) {
            return person;
          }
        })
      );
      setPeople(detailedPeople);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las personas.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadPeople();
    }, [loadPeople])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Cargando personas...</Text>
      </View>
    );
  }

  const filteredPeople = people.filter((person) => {
    const fullName = `${person.nombres} ${person.apellidos}`.toLowerCase();
    return fullName.includes(search.toLowerCase());
  });

  return (
    <View style={styles.container}>
      <AppButton title="Nueva persona" onPress={() => navigation.navigate('CreatePerson')} />
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={handleSearch}
        placeholder="Buscar persona por nombre"
      />
      <FlatList
        data={filteredPeople}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PersonCard person={item} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        ListEmptyComponent={<Text>No se encontraron personas.</Text>}
        contentContainerStyle={filteredPeople.length === 0 ? styles.empty : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f4f4f4',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  empty: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  search: {
    height: 44,
    marginBottom: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#cbd5df',
    borderRadius: 12,
    borderColor: '#d0d5dd',
    backgroundColor: '#ffffff',
  },
});

