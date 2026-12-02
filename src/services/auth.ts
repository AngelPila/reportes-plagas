/**
 * Inicio de sesión con Firebase Auth (correo y contraseña).
 *
 * - La sesión se guarda en el teléfono (AsyncStorage), así el técnico
 *   sigue dentro aunque abra la app sin internet.
 * - El perfil (users/{uid}) y la empresa los maneja SessionProvider.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Auth,
  User,
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  connectAuthEmulator,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { getFirebaseApp, EMULATOR_HOST } from './firebase';
import { ensureUser, updateMyName } from '../repositories/users';

/** Rol que entiende la pantalla de reportes anterior */
export type UserRole = 'technician' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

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
    if (EMULATOR_HOST) connectAuthEmulator(auth, `http://${EMULATOR_HOST}:9099`, { disableWarnings: true });
  }
  return auth;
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
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con ese correo. Inicia sesión.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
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

export const signUp = async (name: string, email: string, password: string): Promise<void> => {
  let cred;
  try {
    cred = await createUserWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
  } catch (error: any) {
    throw new Error(authErrorMessage(error?.code || ''));
  }
  if (name.trim()) await saveSignupName(cred.user, email, name.trim());
};

/**
 * La sesión crea el perfil apenas existe la cuenta (todavía sin nombre),
 * en paralelo con este paso. Reintentamos hasta que el perfil exista y
 * quede con el nombre real. Si falla, la cuenta igual funciona.
 */
const saveSignupName = async (user: User, email: string, name: string) => {
  await updateProfile(user, { displayName: name }).catch(() => undefined);
  for (let i = 0; i < 5; i++) {
    try {
      await ensureUser(user.uid, user.email || email, name);
      await updateMyName(user.uid, name);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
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
  await AsyncStorage.multiRemove(['@reportes_plagas:session', '@reportes_plagas:company']);
  await firebaseSignOut(getFirebaseAuth());
};
