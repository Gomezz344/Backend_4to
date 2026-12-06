import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useState } from 'react';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import VerifyEmailScreen from './src/screens/VerifyEmailScreen';
import HomeScreen from './src/screens/HomeScreen';
import PeopleScreen from './src/screens/PeopleScreen';
import CreatePersonScreen from './src/screens/CreatePersonScreen';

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

