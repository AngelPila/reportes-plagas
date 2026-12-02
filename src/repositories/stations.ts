import { doc, collection, runTransaction, updateDoc, where } from 'firebase/firestore';
import { Station, StationType, StationZone } from '../domain/model';
import { stationCode } from '../domain/catalogs';
import { Db, defaultDb, now, clean, companyDoc, watchQuery, watchDoc, byText } from './base';

export interface NewStations {
  clientId: string;
  siteId: string;
  type: StationType;
  zone: StationZone;
  location: string;
  /** Cuántas crear de una vez (ej. 12 cebaderos en el perímetro) */
  count: number;
}

/**
 * Crea una o varias estaciones con códigos seguidos (E-001, E-002…).
 * El contador vive en el local y los códigos nunca se reutilizan,
 * aunque una estación se desactive.
 */
export const createStations = async (
  companyId: string,
  input: NewStations,
  db: Db = defaultDb()
): Promise<string[]> => {
  const count = Math.max(1, Math.min(100, Math.floor(input.count)));
  const siteRef = companyDoc(db, companyId, 'sites', input.siteId);

  return runTransaction(db, async (tx) => {
    const site = await tx.get(siteRef);
    if (!site.exists()) throw new Error('El local no existe');
    const last = (site.data().lastStationNumber as number) || 0;
    const ts = now();
    const ids: string[] = [];

    for (let i = 1; i <= count; i++) {
      const ref = doc(collection(db, 'companies', companyId, 'stations'));
      ids.push(ref.id);
      tx.set(
        ref,
        clean({
          clientId: input.clientId,
          siteId: input.siteId,
          code: stationCode(last + i),
          type: input.type,
          zone: input.zone,
          location: input.location,
          active: true,
          createdAt: ts,
          updatedAt: ts,
        })
      );
    }
    tx.update(siteRef, { lastStationNumber: last + count, updatedAt: ts });
    return ids;
  });
};

export const updateStation = (
  companyId: string,
  id: string,
  data: Partial<Pick<Station, 'type' | 'zone' | 'location' | 'active'>>,
  db: Db = defaultDb()
) => updateDoc(companyDoc(db, companyId, 'stations', id), clean({ ...data, updatedAt: now() }));

export const watchSiteStations = (
  companyId: string,
  siteId: string,
  onData: (list: Station[]) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) =>
  watchQuery<Station>(
    db,
    ['companies', companyId, 'stations'],
    [where('siteId', '==', siteId)],
    (list) => onData(list.sort(byText((s) => s.code))),
    onError
  );

export const watchStation = (
  companyId: string,
  id: string,
  onData: (s: Station | null) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) => watchDoc<Station>(db, ['companies', companyId, 'stations', id], onData, onError);
