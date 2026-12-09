import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import VerifyEmailScreen from './src/screens/VerifyEmailScreen';
import HomeScreen from './src/screens/HomeScreen';
import PeopleScreen from './src/screens/PeopleScreen';
import CreatePersonScreen from './src/screens/CreatePersonScreen';
import UsersScreen from './src/screens/UsersScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import { authApi, authHeaders } from './src/config/api';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ token, userEmail, onLogout }) {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Inicio">
        {(props) => (
          <HomeScreen
            {...props}
            email={userEmail}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Personas">
        {(props) => <PeopleScreen {...props} token={token} />}
      </Tab.Screen>
      <Tab.Screen name="Usuarios">
        {(props) => <UsersScreen {...props} token={token} />}
      </Tab.Screen>
      <Tab.Screen name="Reportes">
        {(props) => <ReportsScreen {...props} token={token} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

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

  async function handleOAuthCode(code, error) {
    if (error) {
      Alert.alert('OAuth', 'El inicio de sesión fue cancelado.');
      return;
    }

    if (!code) {
      return;
    }

    try {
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

  async function handleOAuthUrl(url) {
    if (!url) return;
    const parsedUrl = new URL(url);
    await handleOAuthCode(
      parsedUrl.searchParams.get('code'),
      parsedUrl.searchParams.get('error')
    );
  }

  useEffect(() => {
    if (Platform.OS === 'web') {
      const params = new URLSearchParams(window.location.search);
      handleOAuthCode(params.get('code'), params.get('error'));
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      Linking.getInitialURL().then(handleOAuthUrl);
    }

    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (Platform.OS !== 'web') {
        handleOAuthUrl(url);
      }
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
            <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
              {(props) => (
                <MainTabs
                  {...props}
                  token={token}
                  userEmail={userEmail}
                  onLogout={handleLogout}
                />
              )}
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

