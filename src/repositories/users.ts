import { doc, getDoc, setDoc, updateDoc, where } from 'firebase/firestore';
import { AppUser, Role } from '../domain/model';
import { Db, defaultDb, now, watchDoc, watchQuery, byText } from './base';

/** Crea el perfil la primera vez que la persona entra (sin empresa todavía) */
export const ensureUser = async (
  uid: string,
  email: string,
  name: string,
  db: Db = defaultDb()
): Promise<void> => {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const ts = now();
    await setDoc(ref, {
      email: email.toLowerCase(),
      name: name.trim() || email.split('@')[0],
      companyId: null,
      role: null,
      active: true,
      createdAt: ts,
      updatedAt: ts,
    });
  }
};

export const watchUser = (
  uid: string,
  onData: (u: AppUser | null) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) =>
  watchDoc<AppUser & { id: string }>(
    db,
    ['users', uid],
    (u) => onData(u ? { ...u, uid } : null),
    onError
  );

export const watchCompanyUsers = (
  companyId: string,
  onData: (users: AppUser[]) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) =>
  watchQuery<AppUser & { id: string }>(
    db,
    ['users'],
    [where('companyId', '==', companyId)],
    (list) => onData(list.map((u) => ({ ...u, uid: u.id })).sort(byText((u) => u.name))),
    onError
  );

export const updateMyName = (uid: string, name: string, db: Db = defaultDb()) =>
  updateDoc(doc(db, 'users', uid), { name: name.trim(), updatedAt: now() });

/** El admin cambia el rol de alguien de su empresa (nunca a dueño) */
export const setUserRole = (uid: string, role: Exclude<Role, 'owner'>, db: Db = defaultDb()) =>
  updateDoc(doc(db, 'users', uid), { role, updatedAt: now() });

/** Desactivar: la persona ya no puede leer ni escribir datos de la empresa */
export const setUserActive = (uid: string, active: boolean, db: Db = defaultDb()) =>
  updateDoc(doc(db, 'users', uid), { active, updatedAt: now() });
