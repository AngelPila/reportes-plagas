/**
 * Inicio de sesión con Firebase Auth (correo y contraseña).
 *
 * - La sesión se guarda en el teléfono (AsyncStorage), así el técnico
 *   sigue dentro aunque abra la app sin internet.
 * - Cada usuario tiene un perfil en `users/{uid}` con su nombre y rol.
 *   El rol "admin" solo se puede poner desde la consola de Firebase.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Auth,
  User,
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getDb, getFirebaseApp } from './firebase';

export type UserRole = 'technician' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

const PROFILE_CACHE_KEY = '@reportes_plagas:profile';

let auth: Auth | null = null;

export const getFirebaseAuth = (): Auth => {
  if (!auth) {
    try {
      auth = initializeAuth(getFirebaseApp(), {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch {
      // Ya estaba inicializado (por ejemplo, tras una recarga en desarrollo)
      auth = getAuth(getFirebaseApp());
    }
  }
  return auth;
};

const defaultName = (user: User) =>
  user.displayName || (user.email ? user.email.split('@')[0] : 'Técnico');

/**
 * Lee el perfil del usuario. Si no existe, lo crea como técnico.
 * Si no hay internet, usa el último perfil guardado en el teléfono.
 */
export const loadProfile = async (user: User): Promise<UserProfile> => {
  const fallback: UserProfile = {
    uid: user.uid,
    email: user.email || '',
    name: defaultName(user),
    role: 'technician',
  };

  try {
    const ref = doc(getDb(), 'users', user.uid);
    const snap = await getDoc(ref);
    let profile: UserProfile;

    if (snap.exists()) {
      const data = snap.data();
      profile = {
        uid: user.uid,
        email: user.email || data.email || '',
        name: data.name || fallback.name,
        role: data.role === 'admin' ? 'admin' : 'technician',
      };
    } else {
      await setDoc(ref, {
        email: fallback.email,
        name: fallback.name,
        role: 'technician',
        createdAt: new Date().toISOString(),
      });
      profile = fallback;
    }

    await AsyncStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
    return profile;
  } catch (error) {
    const cached = await AsyncStorage.getItem(PROFILE_CACHE_KEY);
    if (cached) {
      const parsed: UserProfile = JSON.parse(cached);
      if (parsed.uid === user.uid) return parsed;
    }
    return fallback;
  }
};

export const subscribeToAuth = (
  callback: (user: User | null) => void
): (() => void) => onAuthStateChanged(getFirebaseAuth(), callback);

const authErrorMessage = (code: string): string => {
  switch (code) {
    case 'auth/invalid-email':
      return 'El correo no es válido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos.';
    case 'auth/user-disabled':
      return 'Esta cuenta está desactivada. Habla con tu administrador.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
    case 'auth/network-request-failed':
      return 'Sin conexión. Para entrar por primera vez necesitas internet.';
    case 'auth/operation-not-allowed':
      return 'El inicio de sesión con correo no está activado en Firebase.';
    default:
      return 'No se pudo iniciar sesión. Intenta de nuevo.';
  }
};

export const signIn = async (email: string, password: string): Promise<void> => {
  try {
    await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
  } catch (error: any) {
    throw new Error(authErrorMessage(error?.code || ''));
  }
};

export const resetPassword = async (email: string): Promise<void> => {
  try {
    await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
  } catch (error: any) {
    throw new Error(authErrorMessage(error?.code || ''));
  }
};

export const signOut = async (): Promise<void> => {
  await AsyncStorage.removeItem(PROFILE_CACHE_KEY);
  await firebaseSignOut(getFirebaseAuth());
};
