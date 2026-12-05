import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import AppButton from '../components/AppButton';
import PersonCard from '../components/PersonCard';
import { authHeaders, gestionApi } from '../config/api';

export default function PeopleScreen({ navigation, token }) {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPeople = useCallback(async () => {
    try {
      setLoading(true);
      const response = await gestionApi.get('/api/usuarios', authHeaders(token));
      setPeople(response.data);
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

  return (
    <View style={styles.container}>
      <AppButton title="Nueva persona" onPress={() => navigation.navigate('CreatePerson')} />
      <FlatList
        data={people}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <PersonCard person={item} />}
        ListEmptyComponent={<Text>No hay personas registradas.</Text>}
        contentContainerStyle={people.length === 0 ? styles.empty : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f3f6f9',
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
});

