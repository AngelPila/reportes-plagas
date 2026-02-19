/**
 * Servicio de Clientes
 *
 * Maneja la coleccion de clientes en Firebase con:
 * - Registro de clientes nuevos
 * - Busqueda por cedula
 * - Cache local para modo offline
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import { getDb } from './firebase';
import { Client, ClientDocument } from '../types/reports';

const CLIENTS_CACHE_KEY = '@reportes_plagas:clients_cache';
const CACHE_EXPIRY_MS = 1000 * 60 * 60; // 1 hora

interface ClientsCache {
  clients: ClientDocument[];
  timestamp: number;
}

export const getAllClients = async (): Promise<ClientDocument[]> => {
  try {
    const db = getDb();
    const clientsCollection = collection(db, 'clients');
    const q = query(clientsCollection, orderBy('name'));

    const querySnapshot = await getDocs(q);
    const clients: ClientDocument[] = [];

    querySnapshot.forEach((doc) => {
      clients.push({
        id: doc.id,
        ...doc.data(),
      } as ClientDocument);
    });

    await saveClientsToCache(clients);
    return clients;
  } catch (error) {
    console.error('❌ Error obteniendo clientes:', error);
    return await getClientsFromCache();
  }
};

export const findClientByCedula = async (
  cedula: string
): Promise<ClientDocument | null> => {
  try {
    const db = getDb();
    const clientsCollection = collection(db, 'clients');
    const q = query(
      clientsCollection,
      where('cedula', '==', cedula.trim()),
      limit(1)
    );

    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
      } as ClientDocument;
    }

    return null;
  } catch (error) {
    console.error('❌ Error buscando cliente:', error);
    return await findClientInCache(cedula);
  }
};

export const createClient = async (client: Client): Promise<ClientDocument> => {
  try {
    const db = getDb();
    const clientsCollection = collection(db, 'clients');

    const clientData = {
      name: client.name.trim(),
      cedula: client.cedula.trim(),
      contact: client.contact.trim(),
      property: client.property?.trim() || '',
      propertyAddress: client.propertyAddress?.trim() || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const docRef = await addDoc(clientsCollection, clientData);

    const newClient: ClientDocument = {
      id: docRef.id,
      ...clientData,
    };

    console.log(`✅ Cliente creado: ${newClient.name}`);
    await addClientToCache(newClient);

    return newClient;
  } catch (error) {
    console.error('❌ Error creando cliente:', error);
    throw new Error('No se pudo crear el cliente');
  }
};

const saveClientsToCache = async (clients: ClientDocument[]): Promise<void> => {
  try {
    const cache: ClientsCache = {
      clients,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(CLIENTS_CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error('Error guardando cache de clientes:', error);
  }
};

const getClientsFromCache = async (): Promise<ClientDocument[]> => {
  try {
    const cacheJson = await AsyncStorage.getItem(CLIENTS_CACHE_KEY);
    if (!cacheJson) return [];

    const cache: ClientsCache = JSON.parse(cacheJson);

    if (Date.now() - cache.timestamp > CACHE_EXPIRY_MS) {
      console.log('⚠️ Cache de clientes expirado');
      return [];
    }

    return cache.clients;
  } catch (error) {
    console.error('Error obteniendo cache de clientes:', error);
    return [];
  }
};

const findClientInCache = async (
  cedula: string
): Promise<ClientDocument | null> => {
  try {
    const cachedClients = await getClientsFromCache();
    const cedulaNormalized = cedula.trim();

    return cachedClients.find((c) => c.cedula === cedulaNormalized) || null;
  } catch (error) {
    console.error('Error buscando cliente en cache:', error);
    return null;
  }
};

const addClientToCache = async (client: ClientDocument): Promise<void> => {
  try {
    const cachedClients = await getClientsFromCache();
    cachedClients.unshift(client);
    await saveClientsToCache(cachedClients);
  } catch (error) {
    console.error('Error agregando cliente al cache:', error);
  }
};

export const clearClientsCache = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(CLIENTS_CACHE_KEY);
    console.log('✅ Cache de clientes limpiado');
  } catch (error) {
    console.error('Error limpiando cache de clientes:', error);
  }
};
