/**
 * Script de Inicialización de Productos
 * 
 * Este archivo contiene productos de ejemplo para inicializar
 * la colección 'products' en Firebase Firestore.
 * 
 * Para ejecutar este script:
 * 1. Ir a Firebase Console > Firestore Database
 * 2. Crear una colección llamada 'products'
 * 3. Agregar estos documentos manualmente (o usar el script de Node.js)
 */

export const initialProducts = [
  {
    name: 'Cipermetrina 25%',
    activeIngredient: 'Cipermetrina',
    dosage: '10ml por litro de agua',
    applicationArea: 'Perímetro, grietas y hendiduras',
    usageCount: 0,
  },
  {
    name: 'Delta WG',
    activeIngredient: 'Deltametrina 25%',
    dosage: '5g por litro de agua',
    applicationArea: 'Interiores y exteriores',
    usageCount: 0,
  },
  {
    name: 'Avert Gel',
    activeIngredient: 'Abamectina 0.05%',
    dosage: 'Aplicación directa en puntos',
    applicationArea: 'Cocinas, baños, zonas de servicios',
    usageCount: 0,
  },
  {
    name: 'Ficam D',
    activeIngredient: 'Bendiocarb 1%',
    dosage: 'Aplicación en polvo',
    applicationArea: 'Grietas, hendiduras, espacios ocultos',
    usageCount: 0,
  },
  {
    name: 'Tempo SC Ultra',
    activeIngredient: 'Beta-ciflutrina 11.8%',
    dosage: '8-16ml por litro de agua',
    applicationArea: 'Control general de insectos rastreros',
    usageCount: 0,
  },
  {
    name: 'Advion Cockroach Gel',
    activeIngredient: 'Indoxacarb 0.6%',
    dosage: 'Aplicación en gel',
    applicationArea: 'Zonas de tránsito de cucarachas',
    usageCount: 0,
  },
  {
    name: 'Permethrin SFR',
    activeIngredient: 'Permetrina 36.8%',
    dosage: '15-30ml por litro de agua',
    applicationArea: 'Tratamiento perimetral y exterior',
    usageCount: 0,
  },
  {
    name: 'Termidor SC',
    activeIngredient: 'Fipronil 9.1%',
    dosage: '4ml por litro de agua',
    applicationArea: 'Control de termitas y hormigas',
    usageCount: 0,
  },
  {
    name: 'MaxForce Quantum',
    activeIngredient: 'Imidacloprid 0.03%',
    dosage: 'Aplicación en gel',
    applicationArea: 'Cucarachas alemanas y americanas',
    usageCount: 0,
  },
  {
    name: 'Suspend SC',
    activeIngredient: 'Deltametrina 4.75%',
    dosage: '5-10ml por litro de agua',
    applicationArea: 'Aplicación residual interior/exterior',
    usageCount: 0,
  },
  {
    name: 'Demand CS',
    activeIngredient: 'Lambda-cialotrina 9.7%',
    dosage: '6ml por litro de agua',
    applicationArea: 'Control amplio espectro',
    usageCount: 0,
  },
  {
    name: 'Phantom II',
    activeIngredient: 'Clorfenapir 21.45%',
    dosage: '7.5ml por litro de agua',
    applicationArea: 'Chinches de cama, cucarachas',
    usageCount: 0,
  },
  {
    name: 'Talstar P',
    activeIngredient: 'Bifentrina 7.9%',
    dosage: '10ml por litro de agua',
    applicationArea: 'Tratamiento perimetral y césped',
    usageCount: 0,
  },
  {
    name: 'Alpine WSG',
    activeIngredient: 'Dinotefurán 10%',
    dosage: '2-4g por litro de agua',
    applicationArea: 'Interior, exterior, grietas',
    usageCount: 0,
  },
  {
    name: 'Optigard Flex',
    activeIngredient: 'Tiametoxam 21.7%',
    dosage: '10ml por litro de agua',
    applicationArea: 'Hormigas, cucarachas, arañas',
    usageCount: 0,
  },
];

/**
 * Formato para copiar a Firebase Console (JSON)
 * 
 * Instrucciones:
 * 1. Abre Firebase Console
 * 2. Ve a Firestore Database
 * 3. Haz clic en "Iniciar colección"
 * 4. Nombre de colección: "products"
 * 5. Para cada producto, agrega un documento con los campos mostrados arriba
 * 6. Los timestamps (createdAt, updatedAt) se agregarán automáticamente
 */

console.log('Productos iniciales disponibles:', initialProducts.length);
console.log('Para agregar a Firebase, copia cada objeto y créalo como documento en la colección "products"');
