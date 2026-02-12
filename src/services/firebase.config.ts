/**
 * Configuración de Firebase
 * 
 * IMPORTANTE: Reemplaza estos valores con tus credenciales de Firebase
 * 1. Ve a https://console.firebase.google.com
 * 2. Crea un nuevo proyecto o selecciona uno existente
 * 3. Copia las credenciales del proyecto
 * 4. Reemplaza los valores en este archivo
 */

export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'TU_API_KEY_AQUI',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'tu-proyecto.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'tu-proyecto-id',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'tu-proyecto.appspot.com',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'tu-sender-id',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || 'tu-app-id',
};

/**
 * CONFIGURAR VARIABLES DE ENTORNO
 * 
 * Crea un archivo .env.local en la raíz del proyecto con:
 * 
 * EXPO_PUBLIC_FIREBASE_API_KEY=tu_api_key
 * EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
 * EXPO_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto-id
 * EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
 * EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu-sender-id
 * EXPO_PUBLIC_FIREBASE_APP_ID=tu-app-id
 */
