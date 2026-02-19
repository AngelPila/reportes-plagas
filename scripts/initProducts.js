/**
 * Script para inicializar productos en Firebase
 * 
 * Ejecutar con: node scripts/initProducts.js
 * 
 * ANTES DE EJECUTAR:
 * 1. Asegúrate de tener las credenciales de Firebase configuradas
 * 2. Instala firebase-admin: npm install firebase-admin
 * 3. Descarga tu clave privada de servicio desde Firebase Console
 */

const admin = require('firebase-admin');

// PASO 1: Descarga tu clave privada de servicio desde:
// Firebase Console > Project Settings > Service Accounts > Generate New Private Key
// Guárdala como 'serviceAccountKey.json' en este directorio

// const serviceAccount = require('./serviceAccountKey.json');

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount)
// });

// ALTERNATIVA: Usar las variables de entorno (más seguro)
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});

const db = admin.firestore();

const products = [
  {
    name: 'Cipermetrina 25%',
    activeIngredient: 'Cipermetrina',
    dosage: '10ml por litro de agua',
    applicationArea: 'Perímetro, grietas y hendiduras',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Delta WG',
    activeIngredient: 'Deltametrina 25%',
    dosage: '5g por litro de agua',
    applicationArea: 'Interiores y exteriores',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Avert Gel',
    activeIngredient: 'Abamectina 0.05%',
    dosage: 'Aplicación directa en puntos',
    applicationArea: 'Cocinas, baños, zonas de servicios',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Ficam D',
    activeIngredient: 'Bendiocarb 1%',
    dosage: 'Aplicación en polvo',
    applicationArea: 'Grietas, hendiduras, espacios ocultos',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Tempo SC Ultra',
    activeIngredient: 'Beta-ciflutrina 11.8%',
    dosage: '8-16ml por litro de agua',
    applicationArea: 'Control general de insectos rastreros',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Advion Cockroach Gel',
    activeIngredient: 'Indoxacarb 0.6%',
    dosage: 'Aplicación en gel',
    applicationArea: 'Zonas de tránsito de cucarachas',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Permethrin SFR',
    activeIngredient: 'Permetrina 36.8%',
    dosage: '15-30ml por litro de agua',
    applicationArea: 'Tratamiento perimetral y exterior',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Termidor SC',
    activeIngredient: 'Fipronil 9.1%',
    dosage: '4ml por litro de agua',
    applicationArea: 'Control de termitas y hormigas',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'MaxForce Quantum',
    activeIngredient: 'Imidacloprid 0.03%',
    dosage: 'Aplicación en gel',
    applicationArea: 'Cucarachas alemanas y americanas',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    name: 'Suspend SC',
    activeIngredient: 'Deltametrina 4.75%',
    dosage: '5-10ml por litro de agua',
    applicationArea: 'Aplicación residual interior/exterior',
    usageCount: 0,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
];

async function initializeProducts() {
  console.log('🚀 Iniciando carga de productos a Firebase...\n');

  const batch = db.batch();
  const productsRef = db.collection('products');

  products.forEach((product) => {
    const docRef = productsRef.doc(); // Auto-generate ID
    batch.set(docRef, product);
    console.log(`✅ Agregando: ${product.name}`);
  });

  try {
    await batch.commit();
    console.log('\n✨ Todos los productos fueron agregados exitosamente!');
    console.log(`📦 Total de productos: ${products.length}`);
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error al agregar productos:', error);
    process.exit(1);
  }
}

// Ejecutar
initializeProducts();
