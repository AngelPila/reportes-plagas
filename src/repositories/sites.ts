import { addDoc, updateDoc, where } from 'firebase/firestore';
import { Draft, Site } from '../domain/model';
import { Db, defaultDb, now, clean, companyCol, companyDoc, watchQuery, watchDoc, byText } from './base';

export type SiteDraft = Omit<Draft<Site>, 'lastStationNumber'>;

export const emptySite = (clientId: string): SiteDraft => ({
  clientId,
  name: '',
  address: '',
  city: '',
  frequency: 'monthly',
  notes: '',
  active: true,
});

export const createSite = async (companyId: string, data: SiteDraft, db: Db = defaultDb()) => {
  const ts = now();
  const ref = await addDoc(
    companyCol(db, companyId, 'sites'),
    clean({ ...data, lastStationNumber: 0, createdAt: ts, updatedAt: ts })
  );
  return ref.id;
};

export const updateSite = (
  companyId: string,
  id: string,
  data: Partial<Omit<SiteDraft, 'clientId'>>,
  db: Db = defaultDb()
) => updateDoc(companyDoc(db, companyId, 'sites', id), clean({ ...data, updatedAt: now() }));

export const watchClientSites = (
  companyId: string,
  clientId: string,
  onData: (list: Site[]) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) =>
  watchQuery<Site>(
    db,
    ['companies', companyId, 'sites'],
    [where('clientId', '==', clientId)],
    (list) => onData(list.sort(byText((s) => s.name))),
    onError
  );

export const watchSite = (
  companyId: string,
  id: string,
  onData: (s: Site | null) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) => watchDoc<Site>(db, ['companies', companyId, 'sites', id], onData, onError);
