import { doc, getDoc, updateDoc, writeBatch, collection } from 'firebase/firestore';
import { Company, Role } from '../domain/model';
import { Db, defaultDb, now, clean, watchDoc } from './base';

export type CompanyDraft = Omit<Company, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'>;

export const EMPTY_COMPANY: CompanyDraft = {
  name: '',
  ruc: '',
  address: '',
  phone: '',
  email: '',
  license: '',
  logo: '',
  reportPrefix: 'CP',
};

const normalizePrefix = (p: string) => (p || 'CP').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6) || 'CP';

/**
 * Crea la empresa y deja al usuario como dueño, en una sola escritura.
 * Las reglas solo lo permiten si el usuario todavía no pertenece a ninguna.
 */
export const createCompany = async (
  ownerUid: string,
  data: CompanyDraft,
  db: Db = defaultDb()
): Promise<string> => {
  const ref = doc(collection(db, 'companies'));
  const ts = now();
  const batch = writeBatch(db);
  batch.set(
    ref,
    clean({ ...data, reportPrefix: normalizePrefix(data.reportPrefix), ownerUid, createdAt: ts, updatedAt: ts })
  );
  batch.update(doc(db, 'users', ownerUid), {
    companyId: ref.id,
    role: 'owner' satisfies Role,
    updatedAt: ts,
  });
  await batch.commit();
  return ref.id;
};

export const getCompany = async (companyId: string, db: Db = defaultDb()): Promise<Company | null> => {
  const snap = await getDoc(doc(db, 'companies', companyId));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Company) : null;
};

export const watchCompany = (
  companyId: string,
  onData: (c: Company | null) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) => watchDoc<Company>(db, ['companies', companyId], onData, onError);

export const updateCompany = async (
  companyId: string,
  data: Partial<CompanyDraft>,
  db: Db = defaultDb()
) => {
  const patch = clean({ ...data, updatedAt: now() });
  if (data.reportPrefix !== undefined) patch.reportPrefix = normalizePrefix(data.reportPrefix);
  await updateDoc(doc(db, 'companies', companyId), patch);
};
