# Sistema de Productos con Autocompletado

## 📋 Descripción

Sistema completo de gestión de productos con autocompletado inteligente y soporte offline para la aplicación de reportes de plagas.

## ✨ Características

### 1. **Autocompletado Inteligente**
- Búsqueda en tiempo real mientras escribes
- Sugerencias desde Firebase Firestore
- Debounce de 300ms para optimizar búsquedas
- Mínimo 2 caracteres para activar búsqueda

### 2. **Creación Automática de Productos**
- Si el producto no existe → se crea en Firebase
- Si existe → se incrementa su contador de uso
- Los productos más usados aparecen primero

### 3. **Soporte Offline Completo**
- Cache local de productos (expira en 1 hora)
- Búsqueda funciona sin conexión usando cache
- En modo offline no se hacen llamadas a Firebase
- Sincronización automática al reconectar

### 4. **Gestión de Productos en Reportes**
- Agregar múltiples productos a un reporte
- Eliminar productos de la lista
- Vista detallada de cada producto agregado
- Validación de campos requeridos

## 🏗️ Arquitectura

### Componentes Principales

```
src/
├── components/
│   └── ProductAutocomplete.tsx    # Componente de autocompletado
├── services/
│   └── productsService.ts         # Servicios de Firebase para productos
├── types/
│   └── reports.ts                 # Tipos: Product, ProductDocument
├── data/
│   └── initialProducts.ts         # Productos de ejemplo
└── screens/
    └── CreateReportScreen.tsx     # Formulario integrado
```

### Estructura de Datos

#### Product (en Reporte)
```typescript
{
  name: string;
  activeIngredient: string;
  dosage: string;
  applicationArea: string;
}
```

#### ProductDocument (en Firebase)
```typescript
{
  id: string;
  name: string;
  activeIngredient: string;
  dosage: string;
  applicationArea: string;
  usageCount: number;        // Contador de uso
  createdAt: string;
  updatedAt: string;
}
```

## 🔧 Configuración

### 1. Crear Colección en Firebase

1. Ir a Firebase Console
2. Firestore Database
3. Crear colección `products`

### 2. Poblar con Productos Iniciales

#### Opción A: Script Automático (Recomendado)

```bash
# Instalar firebase-admin
npm install firebase-admin

# Ejecutar script
node scripts/initProducts.js
```

#### Opción B: Manual

1. Abrir Firebase Console
2. Crear documentos usando los datos de `src/data/initialProducts.ts`
3. Agregar campos `createdAt` y `updatedAt` con timestamps

## 📖 Uso

### En CreateReportScreen

```typescript
// 1. Usuario escribe nombre del producto
<ProductAutocomplete
  value={productName}
  onChangeText={setProductName}
  onSelectProduct={handleSelectProduct}
/>

// 2. Si selecciona de sugerencias → campos se llenan automáticamente
// 3. Si no existe → puede ingresar manualmente
// 4. Presiona "Agregar Producto"
// 5. En online → se crea/actualiza en Firebase
// 6. En offline → solo se agrega al reporte
```

## 🔄 Flujo de Trabajo

### Online (Con Conexión)

```
Usuario escribe "Ciperm..."
   ↓
Búsqueda en Firebase cada 300ms
   ↓
Muestra sugerencias: "Cipermetrina 25%"
   ↓
Usuario selecciona o escribe completo
   ↓
Presiona "Agregar"
   ↓
getOrCreateProduct() → Firebase
   ↓
Si existe: incrementa usageCount
Si no: crea nuevo documento
   ↓
Agrega al reporte
```

### Offline (Sin Conexión)

```
Usuario escribe "Ciperm..."
   ↓
Búsqueda en cache local
   ↓
Muestra sugerencias del cache
   ↓
Usuario selecciona o escribe completo
   ↓
Presiona "Agregar"
   ↓
Solo agrega al reporte (sin Firebase)
   ↓
Al sincronizar → se verifica/crea en Firebase
```

## 🎨 UI/UX

### Componente ProductAutocomplete

**Estados visuales:**
- ⌨️ Escribiendo → muestra indicador de carga
- 🔍 Sugerencias → dropdown con lista
- ✅ Seleccionado → campos se llenan
- 📴 Offline → búsqueda en cache

**Características:**
- Teclado no se cierra al seleccionar
- Touch fuera cierra sugerencias
- Botón "Cerrar" para esconder dropdown
- Indicador de carga mientras busca

### Lista de Productos

**Vista:**
```
┌─────────────────────────────────────┐
│ Productos Agregados (3):           │
├─────────────────────────────────────┤
│ ┌───────────────────────────────┐  │
│ │ Cipermetrina 25%          ❌ │  │
│ │ Cipermetrina - 10ml/L        │  │
│ │ Área: Perímetro              │  │
│ └───────────────────────────────┘  │
│ ┌───────────────────────────────┐  │
│ │ Delta WG                  ❌ │  │
│ │ Deltametrina 25% - 5g/L      │  │
│ │ Área: Interiores             │  │
│ └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

## 🗄️ Cache Local

### Estrategia de Cache

- **Almacenamiento:** AsyncStorage
- **Clave:** `@reportes_plagas:products_cache`
- **Expiración:** 1 hora
- **Actualización:** Cada vez que se obtienen productos de Firebase

### Estructura del Cache

```typescript
{
  products: ProductDocument[],
  timestamp: number  // Date.now()
}
```

### Ventajas

1. **Rendimiento:** Búsquedas instantáneas
2. **Offline:** Funciona sin conexión
3. **Ahorro:** Menos llamadas a Firebase
4. **UX:** Respuesta inmediata

## 🔐 Seguridad

### Reglas de Firestore (Recomendadas)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Productos: Lectura pública, escritura autenticada
    match /products/{productId} {
      allow read: if true;
      allow create, update: if request.auth != null;
      allow delete: if false; // No permitir eliminación
    }
  }
}
```

## 📊 Análiticas

### Contador de Uso

Cada vez que se usa un producto:
- `usageCount` se incrementa en 1
- Los más usados aparecen primero en búsquedas
- Útil para reportes y estadísticas

### Queries Útiles

```javascript
// Productos más usados
const topProducts = await getDocs(
  query(
    collection(db, 'products'),
    orderBy('usageCount', 'desc'),
    limit(10)
  )
);

// Productos creados recientemente
const newProducts = await getDocs(
  query(
    collection(db, 'products'),
    orderBy('createdAt', 'desc'),
    limit(10)
  )
);
```

## 🧪 Testing

### Probar Autocompletado

1. Abrir CreateReportScreen
2. Ir a "Productos Utilizados"
3. Escribir "Cip" → debe mostrar sugerencias
4. Seleccionar un producto
5. Verificar que campos se llenan

### Probar Creación

1. Escribir un producto nuevo: "Producto Test"
2. Llenar campos manualmente
3. Presionar "Agregar"
4. Verificar en Firebase que se creó

### Probar Offline

1. Activar modo avión
2. Escribir nombre de producto
3. Debe buscar en cache
4. Agregar producto
5. Verificar que no intenta llamar Firebase

## 🐛 Troubleshooting

### Las sugerencias no aparecen

- Verificar que hay productos en Firebase
- Verificar conexión a internet
- Ver console logs para errores
- Verificar cache: puede estar expirado

### No se crea el producto

- Verificar reglas de Firestore
- Ver console para errores de permisos
- Verificar que todos los campos están llenos

### Cache no funciona

- Verificar AsyncStorage permissions
- Limpiar cache: `clearProductsCache()`
- Revisar timestamp de expiración

## 🚀 Mejoras Futuras

- [ ] Editar productos existentes
- [ ] Categorías de productos
- [ ] Imágenes de productos
- [ ] Sincronización bidireccional de cache
- [ ] Búsqueda fuzzy más inteligente
- [ ] Favoritos del usuario
- [ ] Historial de uso por técnico
- [ ] Exportar lista de productos a PDF/Excel

## 📚 Referencias

- [Firestore Queries](https://firebase.google.com/docs/firestore/query-data/queries)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- [React Native Autocomplete](https://reactnative.dev/docs/textinput)

---

✅ **Sistema completamente funcional y listo para producción**
