/**
 * Utilidades comunes de acceso a Firestore.
 * Todo lo que lee o escribe datos pasa por src/repositories: si mañana se
 * cambia a @react-native-firebase, solo cambia esta carpeta.
 */
import {
  Firestore,
  collection,
  doc,
  onSnapshot,
  query,
  QueryConstraint,
  DocumentData,
} from 'firebase/firestore';
import { getDb } from '../services/firebase';

export type Db = Firestore;
export const defaultDb = (): Db => getDb();

export const now = () => new Date().toISOString();

export const companyCol = (db: Db, companyId: string, name: string) =>
  collection(db, 'companies', companyId, name);

export const companyDoc = (db: Db, companyId: string, name: string, id: string) =>
  doc(db, 'companies', companyId, name, id);

/** Quita undefined (Firestore no lo acepta) y espacios sobrantes en textos */
export const clean = <T extends Record<string, unknown>>(data: T): T => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    out[k] = typeof v === 'string' ? v.trim() : v;
  }
  return out as T;
};

const withId = <T>(id: string, data: DocumentData): T => ({ id, ...data } as T);

/** Escucha una consulta en vivo. Devuelve la función para dejar de escuchar. */
export const watchQuery = <T>(
  db: Db,
  path: [string, ...string[]],
  constraints: QueryConstraint[],
  onData: (items: T[]) => void,
  onError?: (e: Error) => void
) =>
  onSnapshot(
    query(collection(db, ...path), ...constraints),
    (snap) => onData(snap.docs.map((d) => withId<T>(d.id, d.data()))),
    onError
  );

export const watchDoc = <T>(
  db: Db,
  path: [string, ...string[]],
  onData: (item: T | null) => void,
  onError?: (e: Error) => void
) =>
  onSnapshot(
    doc(db, ...path),
    (snap) => onData(snap.exists() ? withId<T>(snap.id, snap.data()) : null),
    onError
  );

/** Ordena por texto sin importar mayúsculas ni tildes */
export const byText = <T>(get: (item: T) => string) => (a: T, b: T) =>
  get(a).localeCompare(get(b), 'es', { sensitivity: 'base', numeric: true });
