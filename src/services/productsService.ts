/**
 * Servicio de Productos
 * 
 * Maneja la colección de productos en Firebase con:
 * - Búsqueda y autocompletado
 * - Creación automática de productos nuevos
 * - Cache local para modo offline
 * - Contador de uso
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  updateDoc,
  doc,
  increment,
} from 'firebase/firestore';
import { getDb } from './firebase';
import { requireCompanyId, getCurrentCompanyId } from './scope';
import { ProductDocument, Product } from '../types/reports';

// Catálogo de productos de la empresa: companies/{id}/products
const productsCol = () => collection(getDb(), 'companies', requireCompanyId(), 'products');
const productDoc = (id: string) => doc(getDb(), 'companies', requireCompanyId(), 'products', id);

// Una copia por empresa, para no mezclar catálogos en el mismo teléfono
const cacheKey = () => `@reportes_plagas:products_cache:${getCurrentCompanyId() ?? 'none'}`;
const CACHE_EXPIRY_MS = 1000 * 60 * 60; // 1 hora

interface ProductsCache {
  products: ProductDocument[];
  timestamp: number;
}

/**
 * Obtiene todos los productos de Firebase
 */
export const getAllProducts = async (): Promise<ProductDocument[]> => {
  try {
    const productsCollection = productsCol();
    const q = query(productsCollection, orderBy('usageCount', 'desc'));
    
    const querySnapshot = await getDocs(q);
    const products: ProductDocument[] = [];
    
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data(),
      } as ProductDocument);
    });

    // Guardar en cache
    await saveProductsToCache(products);
    
    return products;
  } catch (error) {
    console.error('❌ Error obteniendo productos:', error);
    // Si falla, intentar obtener del cache
    return await getProductsFromCache();
  }
};

/**
 * Busca productos por nombre (autocompletado)
 */
export const searchProducts = async (searchTerm: string): Promise<ProductDocument[]> => {
  if (!searchTerm || searchTerm.trim().length < 2) {
    return [];
  }

  try {
    const productsCollection = productsCol();
    
    // Búsqueda case-insensitive con startsWith
    const searchLower = searchTerm.toLowerCase();
    const searchUpper = searchTerm.toUpperCase();
    
    const q = query(
      productsCollection,
      where('name', '>=', searchTerm),
      where('name', '<=', searchTerm + '\uf8ff'),
      orderBy('name'),
      limit(10)
    );
    
    const querySnapshot = await getDocs(q);
    const products: ProductDocument[] = [];
    
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data(),
      } as ProductDocument);
    });

    return products;
  } catch (error) {
    console.error('❌ Error buscando productos:', error);
    // Buscar en cache local
    return await searchProductsInCache(searchTerm);
  }
};

/**
 * Crea un nuevo producto en Firebase
 */
export const createProduct = async (product: Product): Promise<ProductDocument> => {
  try {
    const productsCollection = productsCol();
    
    const productData = {
      name: product.name.trim(),
      activeIngredient: product.activeIngredient.trim(),
      dosage: product.dosage.trim(),
      applicationArea: product.applicationArea.trim(),
      sanitaryRegistration: (product.sanitaryRegistration || '').trim(),
      usageCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const docRef = await addDoc(productsCollection, productData);
    
    const newProduct: ProductDocument = {
      id: docRef.id,
      ...productData,
    };
    
    console.log(`✅ Producto creado: ${newProduct.name}`);
    
    // Actualizar cache
    await addProductToCache(newProduct);
    
    return newProduct;
  } catch (error) {
    console.error('❌ Error creando producto:', error);
    throw new Error('No se pudo crear el producto');
  }
};

/**
 * Verifica si un producto existe por nombre (case-insensitive)
 */
export const findProductByName = async (name: string): Promise<ProductDocument | null> => {
  try {
    const productsCollection = productsCol();
    
    const q = query(
      productsCollection,
      where('name', '==', name.trim()),
      limit(1)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
      } as ProductDocument;
    }
    
    return null;
  } catch (error) {
    console.error('❌ Error buscando producto:', error);
    // Buscar en cache
    return await findProductInCache(name);
  }
};

/**
 * Incrementa el contador de uso de un producto
 */
export const incrementProductUsage = async (productId: string): Promise<void> => {
  try {
    const productRef = productDoc(productId);
    
    await updateDoc(productRef, {
      usageCount: increment(1),
      updatedAt: new Date().toISOString(),
    });
    
    console.log(`✅ Contador de uso incrementado para producto: ${productId}`);
  } catch (error) {
    console.error('❌ Error incrementando uso de producto:', error);
    // Ignorar error en modo offline
  }
};

/**
 * Obtiene o crea un producto
 * Si existe, incrementa su uso. Si no existe, lo crea.
 */
export const getOrCreateProduct = async (product: Product): Promise<ProductDocument> => {
  try {
    // Buscar si existe
    const existing = await findProductByName(product.name);
    
    if (existing) {
      // Incrementar contador de uso
      await incrementProductUsage(existing.id);
      // Completar el registro sanitario si el catálogo no lo tenía
      const reg = (product.sanitaryRegistration || '').trim();
      if (reg && !existing.sanitaryRegistration) {
        await updateDoc(productDoc(existing.id), { sanitaryRegistration: reg });
        return { ...existing, sanitaryRegistration: reg };
      }
      return existing;
    }
    
    // Crear nuevo producto
    return await createProduct(product);
  } catch (error) {
    console.error('❌ Error en getOrCreateProduct:', error);
    throw error;
  }
};

// ============================================
// FUNCIONES DE CACHE LOCAL
// ============================================

/**
 * Guarda productos en cache local
 */
const saveProductsToCache = async (products: ProductDocument[]): Promise<void> => {
  try {
    const cache: ProductsCache = {
      products,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(cacheKey(), JSON.stringify(cache));
  } catch (error) {
    console.error('Error guardando cache de productos:', error);
  }
};

/**
 * Obtiene productos del cache local
 */
const getProductsFromCache = async (): Promise<ProductDocument[]> => {
  try {
    const cacheJson = await AsyncStorage.getItem(cacheKey());
    if (!cacheJson) return [];
    
    const cache: ProductsCache = JSON.parse(cacheJson);
    
    // Verificar si el cache ha expirado
    if (Date.now() - cache.timestamp > CACHE_EXPIRY_MS) {
      console.log('⚠️ Cache de productos expirado');
      return [];
    }
    
    return cache.products;
  } catch (error) {
    console.error('Error obteniendo cache de productos:', error);
    return [];
  }
};

/**
 * Busca productos en el cache local
 */
const searchProductsInCache = async (searchTerm: string): Promise<ProductDocument[]> => {
  try {
    const cachedProducts = await getProductsFromCache();
    const searchLower = searchTerm.toLowerCase();
    
    return cachedProducts
      .filter(p => p.name.toLowerCase().includes(searchLower))
      .slice(0, 10);
  } catch (error) {
    console.error('Error buscando en cache:', error);
    return [];
  }
};

/**
 * Busca un producto en el cache local por nombre
 */
const findProductInCache = async (name: string): Promise<ProductDocument | null> => {
  try {
    const cachedProducts = await getProductsFromCache();
    const nameLower = name.toLowerCase().trim();
    
    return cachedProducts.find(p => p.name.toLowerCase() === nameLower) || null;
  } catch (error) {
    console.error('Error buscando en cache:', error);
    return null;
  }
};

/**
 * Agrega un producto al cache
 */
const addProductToCache = async (product: ProductDocument): Promise<void> => {
  try {
    const cachedProducts = await getProductsFromCache();
    cachedProducts.unshift(product); // Agregar al inicio
    await saveProductsToCache(cachedProducts);
  } catch (error) {
    console.error('Error agregando producto al cache:', error);
  }
};

/**
 * Limpia el cache de productos
 */
export const clearProductsCache = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(cacheKey());
    console.log('✅ Cache de productos limpiado');
  } catch (error) {
    console.error('Error limpiando cache de productos:', error);
  }
};
