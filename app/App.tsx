import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/services/auth';
import LoginScreen from './src/screens/LoginScreen';
import ListaScreen from './src/screens/ListaScreen';
import NuevoScreen from './src/screens/NuevoScreen';
import DetalleScreen from './src/screens/DetalleScreen';
import { AsignarScreen, PanelScreen, PerfilScreen, RecibidoScreen, UsuariosScreen } from './src/screens/OtrasScreens';
import { AZUL } from './src/ui';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Cada rol ve solo sus secciones (Tabla 6 de la etapa 2).
function Tabs() {
  const { perfil } = useAuth();
  const opts = { headerStyle: { backgroundColor: AZUL }, headerTintColor: '#fff', tabBarActiveTintColor: AZUL, tabBarLabelStyle: { fontSize: 13 } };
  if (perfil?.role === 'coordinador') {
    return (
      <Tab.Navigator screenOptions={opts}>
        <Tab.Screen name="Panel" component={PanelScreen} />
        <Tab.Screen name="Solicitudes" component={ListaScreen as any} />
        <Tab.Screen name="Usuarios" component={UsuariosScreen} />
        <Tab.Screen name="Perfil" component={PerfilScreen} />
      </Tab.Navigator>
    );
  }
  if (perfil?.role === 'tecnico') {
    return (
      <Tab.Navigator screenOptions={opts}>
        <Tab.Screen name="Asignadas" component={ListaScreen as any} />
        <Tab.Screen name="Perfil" component={PerfilScreen} />
      </Tab.Navigator>
    );
  }
  return (
    <Tab.Navigator screenOptions={opts}>
      <Tab.Screen name="Mis solicitudes" component={ListaScreen as any} />
      <Tab.Screen name="Nuevo" component={NuevoScreen} options={{ title: 'Nuevo reporte', tabBarLabel: 'Nuevo' }} />
      <Tab.Screen name="Perfil" component={PerfilScreen} />
    </Tab.Navigator>
  );
}

function Raiz() {
  const { perfil, cargando } = useAuth();
  if (cargando) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color={AZUL} /></View>;
  const header = { headerStyle: { backgroundColor: AZUL }, headerTintColor: '#fff' };
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={header}>
        {!perfil ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="Detalle" component={DetalleScreen as any} options={{ title: 'Solicitud' }} />
            <Stack.Screen name="Recibido" component={RecibidoScreen as any} options={{ title: 'Reporte recibido', headerBackVisible: false }} />
            <Stack.Screen name="Asignar" component={AsignarScreen as any} options={{ title: 'Asignar solicitud' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <Raiz />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
