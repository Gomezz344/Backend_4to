import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import { authHeaders, gestionApi } from '../config/api';

function findNetwork(networks, names) {
  return networks.find((network) => names.includes(network.nombre.toLowerCase()));
}

function formatDate(value) {
  return value ? String(value).slice(0, 10) : '';
}

export default function CreatePersonScreen({ navigation, route, token }) {
  const person = route.params?.person;
  const editing = Boolean(person);
  const [nombres, setNombres] = useState(person?.nombres || '');
  const [apellidos, setApellidos] = useState(person?.apellidos || '');
  const [fechaNacimiento, setFechaNacimiento] = useState(formatDate(person?.fechaNacimiento));
  const [ciudad, setCiudad] = useState(person?.ciudad || '');
  const [xUrl, setXUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneType, setPhoneType] = useState('Celular');
  const [phoneId, setPhoneId] = useState(null);
  const [networkIds, setNetworkIds] = useState({ x: null, instagram: null });
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(true);
  const [socialError, setSocialError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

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
          const currentPhones = detailResponse.data.telefonos || [];
          setFechaNacimiento(formatDate(detailResponse.data.fechaNacimiento));
          setProfiles(currentProfiles);
          if (currentPhones.length > 0) {
            setPhoneId(currentPhones[0].id);
            setPhoneNumber(currentPhones[0].numero);
            setPhoneType(currentPhones[0].tipo);
          }
          setXUrl(getProfileUrl(currentProfiles, xNetwork.id));
          setInstagramUrl(getProfileUrl(currentProfiles, instagramNetwork.id));
        }
      } catch (error) {
        setSocialError('No se pudieron cargar las redes sociales. Puedes guardar los datos basicos.');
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

  async function savePhone(usuarioId) {
    const cleanNumber = phoneNumber.trim();

    if (!cleanNumber) {
      if (phoneId) {
        await gestionApi.delete(`/api/telefonos/${phoneId}`, authHeaders(token));
      }
      return;
    }

    if (!/^\+?\d{7,15}$/.test(cleanNumber)) {
      throw new Error('El telefono debe tener entre 7 y 15 digitos.');
    }

    const data = {
      usuarioId,
      numero: cleanNumber,
      tipo: phoneType,
      activo: true,
    };

    if (phoneId) {
      await gestionApi.put(`/api/telefonos/${phoneId}`, data, authHeaders(token));
    } else {
      await gestionApi.post('/api/telefonos', data, authHeaders(token));
    }
  }

  async function handleSave() {
    setErrorMessage('');

    if (!nombres || !apellidos || !fechaNacimiento || !ciudad) {
      setErrorMessage('Completa todos los campos principales.');
      return;
    }

    if (socialLoading) {
      setErrorMessage('Espera un momento mientras cargamos las redes sociales.');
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
      await savePhone(usuarioId);
      await saveProfile(networkIds.x, xUrl, usuarioId);
      await saveProfile(networkIds.instagram, instagramUrl, usuarioId);

      navigation.goBack();
    } catch (error) {
      const message = error.response?.data?.error || error.message || 'No se pudo guardar la persona.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{editing ? 'Editar persona' : 'Nueva persona'}</Text>
      <Text style={styles.description}>Actualiza los datos principales y sus perfiles.</Text>
      {socialError ? <Text style={styles.warning}>{socialError}</Text> : null}
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <InputField label="Nombres" value={nombres} onChangeText={setNombres} />
      <InputField label="Apellidos" value={apellidos} onChangeText={setApellidos} />
      <InputField
        label="Fecha de nacimiento"
        value={fechaNacimiento}
        onChangeText={setFechaNacimiento}
        placeholder="YYYY-MM-DD"
      />
      <InputField label="Ciudad" value={ciudad} onChangeText={setCiudad} />

      <Text style={styles.sectionTitle}>Telefono</Text>
      <InputField
        label="Numero"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        placeholder="+573001234567"
      />
      <InputField
        label="Tipo"
        value={phoneType}
        onChangeText={setPhoneType}
        placeholder="Celular, Fijo, Trabajo u Otro"
      />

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
          title={
            socialLoading
              ? 'Cargando redes...'
              : loading
                ? 'Guardando...'
                : editing
                  ? 'Actualizar persona'
                  : 'Guardar persona'
          }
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
  warning: {
    marginBottom: 12,
    color: '#9a6700',
  },
  error: {
    marginBottom: 12,
    color: '#b42318',
  },
});
