/**
 * Sesión: quién entró, a qué empresa pertenece y con qué rol.
 *
 * Estados:
 *   loading    revisando la sesión guardada
 *   signedOut  sin sesión → login
 *   noCompany  con cuenta pero sin empresa → crear empresa o usar invitación
 *   inactive   la empresa lo desactivó
 *   ready      todo listo
 *
 * Se guarda una copia del perfil y la empresa en el teléfono para abrir la
 * app sin señal; cuando hay conexión, los datos en vivo la reemplazan.
 */
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from 'firebase/auth';
import { subscribeToAuth } from '../services/auth';
import { setCurrentCompanyId } from '../services/companyService';
import { ensureUser, watchUser } from '../repositories/users';
import { watchCompany } from '../repositories/companies';
import { AppUser, Company, isManager } from '../domain/model';

type Status = 'loading' | 'signedOut' | 'noCompany' | 'inactive' | 'ready';

interface Session {
  status: Status;
  authUser: User | null;
  user: AppUser | null;
  company: Company | null;
  isManager: boolean;
}

const SessionContext = createContext<Session>({
  status: 'loading',
  authUser: null,
  user: null,
  company: null,
  isManager: false,
});

export const useSession = () => useContext(SessionContext);

/** Para pantallas que solo existen con sesión lista */
export const useReadySession = () => {
  const s = useSession();
  if (s.status !== 'ready' || !s.user || !s.company) {
    throw new Error('useReadySession fuera de una sesión lista');
  }
  return { ...s, user: s.user, company: s.company, companyId: s.company.id };
};

const CACHE_KEY = '@reportes_plagas:session';

interface Cached {
  user: AppUser;
  company: Company | null;
}

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [userLoaded, setUserLoaded] = useState(false);
  const [companyLoaded, setCompanyLoaded] = useState(false);
  const live = useRef({ user: false, company: false });

  // 1) Sesión de Firebase Auth
  useEffect(
    () =>
      subscribeToAuth((u) => {
        setAuthUser(u);
        setAuthChecked(true);
      }),
    []
  );

  // 2) Perfil (users/{uid}), con copia local
  useEffect(() => {
    live.current = { user: false, company: false };
    setUser(null);
    setCompany(null);
    setUserLoaded(false);
    setCompanyLoaded(false);
    if (!authUser) return;

    let cancelled = false;
    AsyncStorage.getItem(CACHE_KEY).then((json) => {
      if (cancelled || !json || live.current.user) return;
      const cached: Cached = JSON.parse(json);
      if (cached.user.uid !== authUser.uid) return;
      setUser(cached.user);
      setCompany(cached.company);
      setUserLoaded(true);
      setCompanyLoaded(true);
    });

    ensureUser(authUser.uid, authUser.email || '', authUser.displayName || '').catch(() => undefined);
    // Recién creada la cuenta, Firestore puede rechazar la primera lectura
    // (aún no tiene la sesión) y cortar la escucha: la volvemos a abrir.
    let unsub = () => {};
    let retry: ReturnType<typeof setTimeout> | undefined;
    const listen = (attempt: number) => {
      unsub = watchUser(
        authUser.uid,
        (u) => {
          live.current.user = true;
          setUser(u);
          setUserLoaded(true);
        },
        () => {
          setUserLoaded(true);
          if (!cancelled && attempt < 6) retry = setTimeout(() => listen(attempt + 1), 800 * (attempt + 1));
        }
      );
    };
    listen(0);
    return () => {
      cancelled = true;
      clearTimeout(retry);
      unsub();
    };
  }, [authUser]);

  // 3) Empresa del usuario
  const companyId = user?.companyId ?? null;
  // Se fija durante el render (no en un efecto): las pantallas hijas corren
  // sus efectos antes que este proveedor y ya leen la empresa correcta.
  setCurrentCompanyId(companyId);
  useEffect(() => {
    if (!companyId) {
      if (live.current.user) {
        setCompany(null);
        setCompanyLoaded(true);
      }
      return;
    }
    // Al unirse, la escucha puede abrirse antes de que el servidor vea la
    // empresa nueva del usuario y ser rechazada: reintentamos igual que arriba.
    let cancelled = false;
    let unsub = () => {};
    let retry: ReturnType<typeof setTimeout> | undefined;
    const listen = (attempt: number) => {
      unsub = watchCompany(
        companyId,
        (c) => {
          live.current.company = true;
          setCompany(c);
          setCompanyLoaded(true);
        },
        () => {
          if (!cancelled && attempt < 6) retry = setTimeout(() => listen(attempt + 1), 800 * (attempt + 1));
          else setCompanyLoaded(true);
        }
      );
    };
    listen(0);
    return () => {
      cancelled = true;
      clearTimeout(retry);
      unsub();
    };
  }, [companyId]);

  // 4) Guardar copia local cuando llegan datos en vivo
  useEffect(() => {
    if (user && (live.current.user || live.current.company)) {
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ user, company } satisfies Cached)).catch(() => undefined);
    }
  }, [user, company]);

  const status: Status = useMemo(() => {
    if (!authChecked) return 'loading';
    if (!authUser) return 'signedOut';
    if (!userLoaded) return 'loading';
    if (!user || !user.companyId) return 'noCompany';
    if (user.active === false) return 'inactive';
    if (!companyLoaded) return 'loading';
    if (!company) return 'noCompany';
    return 'ready';
  }, [authChecked, authUser, userLoaded, user, companyLoaded, company]);

  const value = useMemo<Session>(
    () => ({ status, authUser, user, company, isManager: isManager(user?.role) }),
    [status, authUser, user, company]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};

export const clearSessionCache = () => AsyncStorage.removeItem(CACHE_KEY);
