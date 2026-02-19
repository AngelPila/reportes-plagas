# Funcionalidad Offline - Reportes de Plagas

## 📱 Descripción

La aplicación ahora puede funcionar completamente sin conexión a internet. Los reportes se guardan localmente cuando no hay conexión y se sincronizan automáticamente cuando la conexión vuelve.

**✅ 100% Compatible con Expo Go** - No requiere build nativo, funciona directamente en Expo Go.

## ✨ Características

### 1. **Detección Automática de Conexión**
- La app detecta automáticamente si hay conexión a internet
- Muestra un indicador visual en el Dashboard:
  - 🟢 "En línea" - Con conexión a internet
  - 🟠 "Sin conexión" - Sin acceso a internet

### 2. **Almacenamiento Local**
- Cuando no hay conexión, los reportes se guardan en AsyncStorage
- Cada reporte offline recibe un ID temporal único
- Los datos se mantienen seguros hasta que se puedan sincronizar

### 3. **Sincronización Automática**
- Cuando la conexión vuelve, los reportes se sincronizan automáticamente
- Sistema de **polling cada 30 segundos** (compatible con Expo Go)
- Delay máximo de 30 segundos para detectar reconexión
- No requiere intervención del usuario
- Los reportes se envían uno por uno para evitar sobrecargas

### 4. **Indicador de Reportes Pendientes**
- El Dashboard muestra cuántos reportes están esperando sincronización
- Badge amarillo con el contador de reportes pendientes
- Se actualiza automáticamente cuando se completa la sincronización

### 5. **Manejo de Errores**
- Si un reporte falla al sincronizar, se reintenta hasta 3 veces
- Los reportes que fallen después de 3 intentos permanecen en la cola
- El usuario es notificado del estado mediante alertas

## 🔧 Cómo Funciona

### Flujo Normal (Con Conexión)
```
Usuario crea reporte 
  ↓
Validación de formulario
  ↓
Verificar conexión → ✅ HAY CONEXIÓN
  ↓
Guardar en Firebase directamente
  ↓
Mostrar mensaje: "✅ Éxito - Reporte guardado"
```

### Flujo Offline (Sin Conexión)
```
Usuario crea reporte
  ↓
Validación de formulario
  ↓
Verificar conexión → ❌ SIN CONEXIÓN
  ↓
Guardar en AsyncStorage (local)
  ↓
Mostrar mensaje: "📴 Guardado Offline"
  ↓
Esperar reconexión...
  ↓
Conexión detectada → 🌐
  ↓
Sincronización automática
  ↓
Reportes enviados a Firebase
```

## 📦 Componentes Principales

### 1. **offlineSync.ts** - Servicio de Sincronización
Ubicación: `src/services/offlineSync.ts`

**Funciones principales:**
- `checkConnection()` - Verifica si hay conexión
- `savePendingReport()` - Guarda reporte localmente
- `syncPendingReports()` - Sincroniza todos los reportes pendientes
- `setupAutoSync()` - Configura sincronización automática
- `createReportWithOfflineSupport()` - Crea reporte (online u offline)

### 2. **ReportsFeature.tsx** - Lógica Principal
- Configuración de sincronización automática al iniciar
- Actualización del estado de conexión
- Manejo de creación de reportes con soporte offline

### 3. **DashboardScreen.tsx** - Interfaz de Usuario
- Indicador visual de conexión
- Contador de reportes pendientes
- Actualización en tiempo real del estado

## 🎯 Uso para el Usuario

### Crear un Reporte Sin Conexión

1. Abrir la app (funciona sin internet)
2. Presionar "➕ Nuevo Reporte"
3. Completar el formulario normalmente
4. Presionar "Guardar Reporte"
5. Ver mensaje: "📴 Guardado Offline"
6. El reporte aparece en "X reportes pendientes"

### Sincronización Automática

1. Cuando vuelva la conexión, la app detecta automáticamente
2. Los reportes se sincronizan en segundo plano
3. El indicador cambia a "🟢 En línea"
4. El contador de pendientes disminuye
5. Los reportes aparecen en Firebase

## 🔐 Persistencia de Datos

### Almacenamiento Local
- **Tecnología:** AsyncStorage (React Native)
- **Clave:** `@reportes_plagas:pending_reports`
- **Formato:** JSON Array de objetos PendingReport

### Estructura de Reporte Pendiente
```typescript
{
  id: "offline_1234567890_abc123",
  data: { /* datos del formulario */ },
  technicianId: "tech_001",
  timestamp: 1234567890,
  retryCount: 0
}
```

## 🔄 Reintentos y Recuperación

### Estrategia de Reintentos
- **Máximo de reintentos:** 3 intentos por reporte
- **Comportamiento:** Sincronización secuencial (uno por uno)
- **En caso de fallo:** El reporte permanece en la cola

### Limpieza Manual (Solo para desarrollo)
Si necesitas limpiar la cola de reportes pendientes:
```typescript
import { clearPendingReports } from './src/services/offlineSync';

// Usar con precaución - elimina TODOS los reportes pendientes
await clearPendingReports();
```

## 📊 Estado de Sincronización

### Información Almacenada
```typescript
{
  lastSyncTime: 1234567890,      // Última vez que se sincronizó
  pendingCount: 5,                // Cantidad de reportes pendientes
  isSyncing: false                // Si está sincronizando ahora
}
```

## 🧪 Pruebas

### Probar Funcionalidad Offline

1. **Modo Avión:** Activar modo avión en el dispositivo
2. **Crear Reporte:** Completar y guardar un reporte
3. **Verificar:** Debe aparecer como "pendiente"
4. **Desactivar:** Quitar modo avión
5. **Esperar:** La sincronización debe ocurrir automáticamente

### Verificar en Firebase

1. Ir a Firebase Console
2. Seleccionar Firestore Database
3. Buscar la colección "reports"
4. Verificar que los reportes sincronizados aparecen

## 🛠️ Dependencias Instaladas

```json
{
  "@react-native-async-storage/async-storage": "^1.x",
  "expo-network": "~7.x"
}
```

**Nota:** Usamos `expo-network` en lugar de `@react-native-community/netinfo` para mantener compatibilidad con **Expo Go** sin necesidad de build nativo.

## 📝 Notas Técnicas

### AsyncStorage
- Límite de almacenamiento: ~6 MB en iOS, ~10 MB en Android
- Los datos persisten incluso si la app se cierra
- Los datos se pierden si se desinstala la app

### NetInfo
- **Compatible con Expo Go** usando `expo-network`
- Sistema de **polling cada 30 segundos** para detectar cambios de conexión
- Diferencia entre "conectado" y "tiene internet"
- Compatible con WiFi, celular, y ethernet
- Sincronización con delay máximo de 30 segundos al reconectar

### Sincronización
- Los reportes offline NO aparecen en la lista principal hasta sincronizarse
- El ID temporal se reemplaza por el ID de Firebase al sincronizar
- La sincronización ocurre automáticamente, sin intervención del usuario

## ⚠️ Limitaciones Conocidas

1. **Fotos:** Las fotos en reportes offline pueden aumentar el tamaño de almacenamiento
2. **Conflictos:** No hay resolución automática de conflictos (se asume último-gana)
3. **Edición:** Los reportes pendientes no se pueden editar hasta sincronizarse
4. **Eliminación:** Los reportes pendientes no aparecen en la lista para eliminar

## 🚀 Futuras Mejoras

- [ ] Compresión de fotos antes de guardar offline
- [ ] Indicador de progreso de sincronización
- [ ] Botón manual "Sincronizar Ahora"
- [ ] Ver detalle de reportes pendientes
- [ ] Notificación cuando se complete la sincronización
- [ ] Resolver conflictos de datos

## 🆘 Solución de Problemas

### Los reportes no se sincronizan
1. Verificar que hay conexión a internet estable
2. Verificar credenciales de Firebase
3. Revisar logs en consola
4. Verificar que no se alcanzó el máximo de reintentos

### La app dice "Sin conexión" pero hay internet
1. Verificar permisos de red en el dispositivo
2. Reiniciar la app
3. Verificar que NetInfo está correctamente instalado

### Los reportes pendientes no aparecen
1. Verificar AsyncStorage con herramientas de desarrollo
2. Verificar que `getSyncStatus()` retorna datos correctos
3. Reiniciar la app para refrescar el estado

## 📚 Referencias

- [AsyncStorage Documentation](https://react-native-async-storage.github.io/async-storage/)
- [Expo Network Documentation](https://docs.expo.dev/versions/latest/sdk/network/)
- [Firebase Offline Capabilities](https://firebase.google.com/docs/firestore/manage-data/enable-offline)

---

## 🎯 Compatibilidad con Expo Go

Esta implementación está **100% optimizada para Expo Go**:

- ✅ **expo-network** - Paquete nativo de Expo (sin build requerido)
- ✅ **AsyncStorage** - Compatible con Expo Go
- ✅ **Polling cada 30 segundos** - Alternativa a listeners nativos
- ✅ **Sin código nativo adicional** - Funciona directamente

### ¿Por qué polling en lugar de listeners?

En Expo Go, el acceso a listeners nativos de red está limitado. El sistema de polling:
- Verifica la conexión cada 30 segundos
- Consume recursos mínimos
- Funciona de manera confiable en todos los dispositivos
- No requiere permisos especiales

Si necesitas sincronización instantánea, puedes:
1. Hacer un build de desarrollo (`eas build`)
2. Reducir el intervalo de polling (aumenta consumo de batería)
3. Agregar un botón "Sincronizar ahora" para sincronización manual
