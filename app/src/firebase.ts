import { initializeApp } from 'firebase/app';
// @ts-ignore getReactNativePersistence solo esta tipado en el paquete React Native
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuracion publica del cliente web de Firebase (no es un secreto);
// la proteccion de los datos la aplican las reglas de Firestore.
const firebaseConfig = {
  apiKey: 'AIzaSyDji1ALLj4XhcWo2tJn9-xJ0HSgdA3vJrk',
  authDomain: 'soporte-agil-uvm26.firebaseapp.com',
  projectId: 'soporte-agil-uvm26',
  storageBucket: 'soporte-agil-uvm26.firebasestorage.app',
  messagingSenderId: '895838477976',
  appId: '1:895838477976:web:80b93aefdfbe51a3987aed',
};

export const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
export const db = getFirestore(app);
