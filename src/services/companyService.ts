/**
 * Datos de la empresa (companies/{id}) que salen en el PDF.
 * Se guarda una copia en el teléfono para poder generar el PDF sin internet.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { getDb } from './firebase';
import { requireCompanyId } from './scope';
import { CompanyInfo } from '../types/reports';

export { setCurrentCompanyId } from './scope';

const CACHE_KEY = '@reportes_plagas:company';

const companyRef = () => doc(getDb(), 'companies', requireCompanyId());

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
  await updateDoc(companyRef(), data);
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
};
