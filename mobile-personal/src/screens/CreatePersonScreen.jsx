import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authHeaders, gestionApi } from '../config/api';

function findNetwork(networks, names) {
  return networks.find((network) => names.includes(network.nombre.toLowerCase()));
}

export default function CreatePersonScreen({ navigation, route, token }) {
  const person = route.params?.person;
  const editing = Boolean(person);
  const [nombres, setNombres] = useState(person?.nombres || '');
  const [apellidos, setApellidos] = useState(person?.apellidos || '');
  const [fechaNacimiento, setFechaNacimiento] = useState(person?.fechaNacimiento || '');
  const [ciudad, setCiudad] = useState(person?.ciudad || '');
  const [xUrl, setXUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [networkIds, setNetworkIds] = useState({ x: null, instagram: null });
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(true);

  useEffect(() => {
    async function loadSocialData() {
      try {
        const networksResponse = await gestionApi.get(
          '/api/redes-sociales',
          authHeaders(token)
        );
        let networks = networksResponse.data;
        let xNetwork = findNetwork(networks, ['x', 'twitter']);
        let instagramNetwork = findNetwork(networks, ['instagram']);

        if (!xNetwork) {
          const response = await gestionApi.post(
            '/api/redes-sociales',
            { nombre: 'X' },
            authHeaders(token)
          );
          xNetwork = response.data;
        }

        if (!instagramNetwork) {
          const response = await gestionApi.post(
            '/api/redes-sociales',
            { nombre: 'Instagram' },
            authHeaders(token)
          );
          instagramNetwork = response.data;
        }

        setNetworkIds({ x: xNetwork.id, instagram: instagramNetwork.id });

        if (editing) {
          const detailResponse = await gestionApi.get(
            `/api/usuarios/${person.id}`,
            authHeaders(token)
          );
          const currentProfiles = detailResponse.data.perfilesSociales || [];
          setProfiles(currentProfiles);
          setXUrl(getProfileUrl(currentProfiles, xNetwork.id));
          setInstagramUrl(getProfileUrl(currentProfiles, instagramNetwork.id));
        }
      } catch (error) {
        Alert.alert('Redes sociales', 'No se pudieron cargar las redes sociales.');
      } finally {
        setSocialLoading(false);
      }
    }

    loadSocialData();
  }, [editing, person?.id, token]);

  function getProfileUrl(currentProfiles, networkId) {
    const profile = currentProfiles.find((item) => item.redSocialId === networkId);
    return profile ? profile.urlPerfil : '';
  }

  async function saveProfile(networkId, url, usuarioId) {
    if (!networkId) return;

    const currentProfile = profiles.find((item) => item.redSocialId === networkId);
    const cleanUrl = url.trim();

    if (!cleanUrl) {
      if (currentProfile) {
        await gestionApi.delete(
          `/api/perfiles-sociales/${networkId}/${usuarioId}`,
          authHeaders(token)
        );
      }
      return;
    }

    if (!/^https?:\/\/\S+$/i.test(cleanUrl)) {
      throw new Error('Las redes sociales deben usar una URL con http:// o https://');
    }

    if (currentProfile) {
      await gestionApi.put(
        `/api/perfiles-sociales/${networkId}/${usuarioId}`,
        { urlPerfil: cleanUrl },
        authHeaders(token)
      );
    } else {
      await gestionApi.post(
        '/api/perfiles-sociales',
        { redSocialId: networkId, usuarioId, urlPerfil: cleanUrl },
        authHeaders(token)
      );
    }
  }

  async function handleSave() {
    if (!nombres || !apellidos || !fechaNacimiento || !ciudad) {
      Alert.alert('Datos incompletos', 'Completa todos los campos.');
      return;
    }

    if (socialLoading) {
      Alert.alert('Espera un momento', 'Estamos preparando las redes sociales.');
      return;
    }

    try {
      setLoading(true);
      const data = { nombres, apellidos, fechaNacimiento, ciudad };
      let response;

      if (editing) {
        response = await gestionApi.put(
          `/api/usuarios/${person.id}`,
          data,
          authHeaders(token)
        );
      } else {
        response = await gestionApi.post('/api/usuarios', data, authHeaders(token));
      }

      const usuarioId = response.data.id;
      await saveProfile(networkIds.x, xUrl, usuarioId);
      await saveProfile(networkIds.instagram, instagramUrl, usuarioId);

      Alert.alert('Listo', editing ? 'Persona actualizada.' : 'Persona creada.');
      navigation.goBack();
    } catch (error) {
      const message = error.response?.data?.error || error.message || 'No se pudo guardar la persona.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{editing ? 'Editar persona' : 'Nueva persona'}</Text>
      <Text style={styles.description}>Actualiza los datos principales y sus perfiles.</Text>

      <InputField label="Nombres" value={nombres} onChangeText={setNombres} />
      <InputField label="Apellidos" value={apellidos} onChangeText={setApellidos} />
      <InputField
        label="Fecha de nacimiento"
        value={fechaNacimiento}
        onChangeText={setFechaNacimiento}
        placeholder="YYYY-MM-DD"
      />
      <InputField label="Ciudad" value={ciudad} onChangeText={setCiudad} />

      <Text style={styles.sectionTitle}>Redes sociales</Text>
      <InputField
        label="X"
        value={xUrl}
        onChangeText={setXUrl}
        placeholder="https://x.com/usuario"
      />
      <InputField
        label="Instagram"
        value={instagramUrl}
        onChangeText={setInstagramUrl}
        placeholder="https://instagram.com/usuario"
      />

      <View style={styles.button}>
        <AppButton
          title={loading ? 'Guardando...' : editing ? 'Actualizar persona' : 'Guardar persona'}
          onPress={handleSave}
          disabled={loading || socialLoading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 22,
    backgroundColor: '#f5f7fb',
    flexGrow: 1,
  },
  heading: {
    color: '#172033',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 6,
  },
  description: {
    color: '#667085',
    marginBottom: 22,
  },
  sectionTitle: {
    color: '#172033',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 12,
  },
  button: {
    marginTop: 12,
  },
});
