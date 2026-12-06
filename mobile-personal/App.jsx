import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Linking } from 'react-native';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import VerifyEmailScreen from './src/screens/VerifyEmailScreen';
import HomeScreen from './src/screens/HomeScreen';
import PeopleScreen from './src/screens/PeopleScreen';
import CreatePersonScreen from './src/screens/CreatePersonScreen';
import { authApi, authHeaders } from './src/config/api';

const Stack = createNativeStackNavigator();

export default function App() {
  const [token, setToken] = useState('');
  const [userEmail, setUserEmail] = useState('');

  function handleLogin(newToken, email) {
    setToken(newToken);
    setUserEmail(email);
  }

  function handleLogout() {
    setToken('');
    setUserEmail('');
  }

  async function handleOAuthUrl(url) {
    if (!url || !url.startsWith('mobilepersonal://auth')) {
      return;
    }

    try {
      const parsedUrl = new URL(url);
      const error = parsedUrl.searchParams.get('error');
      const code = parsedUrl.searchParams.get('code');

      if (error) {
        Alert.alert('OAuth', 'El inicio de sesión fue cancelado.');
        return;
      }

      if (!code) {
        Alert.alert('OAuth', 'No se recibió el código de inicio de sesión.');
        return;
      }

      const tokenResponse = await authApi.post('/api/auth/oauth/token', { code });
      const profileResponse = await authApi.get(
        '/api/auth/perfil',
        authHeaders(tokenResponse.data.token)
      );
      handleLogin(tokenResponse.data.token, profileResponse.data.correo);
    } catch (error) {
      const message = error.response?.data?.error || 'No se pudo completar OAuth.';
      Alert.alert('Error de OAuth', message);
    }
  }

  useEffect(() => {
    Linking.getInitialURL().then(handleOAuthUrl);
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleOAuthUrl(url);
    });

    return () => subscription.remove();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!token ? (
          <>
          <Stack.Screen name="Login" options={{ title: 'Iniciar sesión' }}>
            {(props) => <LoginScreen {...props} onLogin={handleLogin} />}
          </Stack.Screen>
          <Stack.Screen name="Register" options={{ title: 'Crear cuenta' }}>
            {(props) => <RegisterScreen {...props} />}
          </Stack.Screen>
          <Stack.Screen name="VerifyEmail" options={{ title: 'Verificar correo' }}>
            {(props) => <VerifyEmailScreen {...props} />}
          </Stack.Screen>
          </>
        ) : (
          <>
            <Stack.Screen name="Home" options={{ title: 'Personal' }}>
              {(props) => (
                <HomeScreen
                  {...props}
                  email={userEmail}
                  onLogout={handleLogout}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="People" options={{ title: 'Personas' }}>
              {(props) => <PeopleScreen {...props} token={token} />}
            </Stack.Screen>
            <Stack.Screen name="CreatePerson" options={{ title: 'Nueva persona' }}>
              {(props) => <CreatePersonScreen {...props} token={token} />}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

