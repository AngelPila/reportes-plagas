/**
 * Datos de la empresa (settings/company).
 * Los lee cualquier usuario con sesión; solo el admin los cambia.
 * Se guarda una copia en el teléfono para poder generar el PDF sin internet.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { getDb } from './firebase';
import { CompanyInfo } from '../types/reports';

const CACHE_KEY = '@reportes_plagas:company';

/**
 * Empresa del usuario con sesión. La fija SessionProvider; si está puesta,
 * los datos se leen de companies/{id} (modelo nuevo); si no, de
 * settings/company (versión anterior).
 */
let currentCompanyId: string | null = null;
export const setCurrentCompanyId = (id: string | null) => {
  currentCompanyId = id;
};
const companyRef = () =>
  currentCompanyId ? doc(getDb(), 'companies', currentCompanyId) : doc(getDb(), 'settings', 'company');

export const EMPTY_COMPANY: CompanyInfo = {
  name: '',
  ruc: '',
  address: '',
  phone: '',
  email: '',
  license: '',
  logo: '',
  reportPrefix: 'CP',
};

const normalize = (data: Partial<CompanyInfo> | undefined): CompanyInfo => ({
  ...EMPTY_COMPANY,
  ...(data || {}),
  reportPrefix: (data?.reportPrefix || 'CP').trim().toUpperCase() || 'CP',
});

export const getCachedCompany = async (): Promise<CompanyInfo> => {
  try {
    const json = await AsyncStorage.getItem(CACHE_KEY);
    return normalize(json ? JSON.parse(json) : undefined);
  } catch {
    return EMPTY_COMPANY;
  }
};

/** Lee de Firestore y actualiza la copia local; si falla, usa la copia */
export const getCompany = async (): Promise<CompanyInfo> => {
  try {
    const snap = await getDoc(companyRef());
    const company = normalize(snap.exists() ? (snap.data() as CompanyInfo) : undefined);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(company));
    return company;
  } catch {
    return getCachedCompany();
  }
};

export const saveCompany = async (company: CompanyInfo): Promise<void> => {
  const data = { ...normalize(company), updatedAt: new Date().toISOString() };
  if (currentCompanyId) {
    await updateDoc(companyRef(), data);
  } else {
    await setDoc(companyRef(), data);
  }
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
};
