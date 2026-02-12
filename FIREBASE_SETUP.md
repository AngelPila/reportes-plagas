# Integración Firebase - Guía de Configuración

## 📱 Descripción General

Esta app ahora está completamente integrada con **Firebase Firestore** para:
- ✅ Guardar reportes en la nube
- ✅ Sincronización en tiempo real
- ✅ Actualizar estados de reportes
- ✅ Firmar reportes remotamente
- ✅ Acceso desde múltiples dispositivos

---

## 🚀 Configuración Rápida

### Paso 1: Crear Proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Haz clic en **"Crear Proyecto"** o selecciona uno existente
3. Dale un nombre a tu proyecto (ej: `control-plagas-app`)
4. Selecciona tu región (ej: `Europe (Frankfurt)`)
5. Haz clic en **"Crear Proyecto"**

### Paso 2: Obtener Credenciales

1. En el Dashboard de Firebase, ve a **Project Settings** (⚙️)
2. Selecciona la pestaña **"Your apps"**
3. Si no tienes una app web, haz clic en el icono **`</>`** (Web)
4. Dale un nombre a la app (ej: `control-plagas-web`)
5. Haz clic en **"Continue"**

### Paso 3: Copiar Configuración

Firebase te mostrará el código de configuración. Necesitas estos valores:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

### Paso 4: Actualizar Archivo .env.local

1. En la raíz del proyecto, copia `.env.local.example` a `.env.local`:

```bash
cp .env.local.example .env.local
```

2. Abre `.env.local` y reemplaza los valores con los de tu proyecto Firebase:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
EXPO_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID
```

### Paso 5: Habilitar Firestore

1. En Firebase Console, ve a **Firestore Database** (en la sección Build)
2. Haz clic en **"Create Database"**
3. Selecciona tu región
4. Selecciona **"Start in test mode"** (para desarrollo)
5. Haz clic en **"Enable"**

**⚠️ Seguridad en Producción:**
```javascript
// Reemplaza esto en Firestore Rules cuando vayas a producción
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Solo usuarios autenticados pueden acceder a sus reportes
    match /reports/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Paso 6: Opcional - Habilitar Autenticación

Para mayor seguridad, habilita autenticación:

1. Ve a **Authentication** en Firebase Console
2. Ve a **Sign-in method**
3. Habilita **Email/Password** o **Anonymous** o Google Sign-In

---

## 📊 Estructura de Datos en Firestore

Los reportes se guardan en la colección `reports` con esta estructura:

```json
{
  "id": "auto-generado-por-firebase",
  "clientName": "Restaurante El Sabor",
  "clientContact": "+34 912 345 678",
  "property": "Cocina Industrial",
  "propertyAddress": "Calle Principal, 123",
  "serviceDate": "2025-02-12",
  "serviceType": "inspectionGeneral",
  "technicianName": "Carlos López",
  "technicianId": "tech_001",
  "productsUsed": [
    {
      "name": "Insecticida XYZ",
      "activeIngredient": "Piretrina",
      "dosage": "10ml por m²",
      "applicationArea": "Cocina"
    }
  ],
  "observations": "Se encontraron evidencias de plagas...",
  "recommendations": "Se recomienda mantener...",
  "photos": ["url1", "url2"],
  "clientSignature": "firma-digital",
  "technicianSignature": "firma-digital",
  "status": "signed",
  "createdAt": "2025-02-12T10:30:00Z",
  "updatedAt": "2025-02-12T11:45:00Z"
}
```

---

## 🔧 API de Firebase Disponibles

### Crear un Reporte

```typescript
import { createReport } from './src/services';

const reportId = await createReport(formData, 'tech_001');
```

### Obtener Reporte por ID

```typescript
import { getReportById } from './src/services';

const report = await getReportById('report_id');
```

### Obtener Reportes de un Técnico

```typescript
import { getReportsByTechnician } from './src/services';

const reports = await getReportsByTechnician('tech_001');
```

### Obtener Todos los Reportes (Admin)

```typescript
import { getAllReports } from './src/services';

const allReports = await getAllReports();
```

### Actualizar un Reporte

```typescript
import { updateReport } from './src/services';

await updateReport('report_id', {
  status: 'completed',
  observations: 'Actualización...'
});
```

### Firmar un Reporte

```typescript
import { signReport } from './src/services';

await signReport('report_id', 'signature_data');
```

### Escuchar Cambios en Tiempo Real

```typescript
import { listenToTechnicianReports } from './src/services';

const unsubscribe = listenToTechnicianReports('tech_001', (reports) => {
  console.log('Reportes actualizados:', reports);
});

// Cuando ya no necesites escuchar:
unsubscribe();
```

---

## 🔐 Seguridad - Reglas de Firestore

### Desarrollo (Test Mode)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

### Producción (Recomendado)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Cada usuario solo puede ver/editar sus propios reportes
    match /reports/{reportId} {
      allow read, write: if 
        request.auth != null && 
        resource.data.technicianId == request.auth.uid;
    }
    
    // Admin puede ver todos
    match /reports/{reportId} {
      allow read: if 
        request.auth != null && 
        request.auth.token.admin == true;
    }
  }
}
```

---

## 🐛 Troubleshooting

### "Configuración de Firebase incompleta"

**Problema:** La app muestra este error al iniciar.

**Solución:**
1. Verifica que `.env.local` existe en la raíz del proyecto
2. Verifica que todos los campos están rellenados (no `TU_..._AQUI`)
3. Copia los valores correctos desde Firebase Console
4. Reinicia la app con `npm start`

### "Permission denied - No se puede guardar reporte"

**Problema:** La app no puede escribir en Firestore.

**Solución:**
1. Ve a Firebase Console → Firestore → Rules
2. Cambia a **Test Mode** temporalmente (solo desarrollo)
3. O agrega las reglas correctas de seguridad
4. Asegúrate de que Authentication está habilitada si usas reglas strict

### "No se conecta a Firebase"

**Problema:** Error de conexión o timeout.

**Solución:**
1. Verifica tu conexión a Internet
2. Verifica que `projectId` es correcto
3. Usa `npm start` en lugar de `expo start` directo
4. Limpia el caché: `rm -rf node_modules/.cache`

---

## 📈 Monitoreo en Firebase

### Ver Reportes Guardados

1. Ve a **Firestore Database**
2. Selecciona la colección `reports`
3. Verás todos los documentos guardados con sus datos

### Ver Estadísticas de Uso

1. Ve a **Analytics** o **Firestore Usage**
2. Monitorea lectura/escritura de datos
3. Plan gratuito: 50,000 lecturas/día

---

## 🔄 Sincronización Offline (Próximamente)

Para permitir que técnicos trabajen sin internet:

```typescript
// En desarrollo
import { enableIndexedDbPersistence } from 'firebase/firestore';

// Próximamente se implementará
```

---

## 📝 Pasos para Ir a Producción

1. **Crear Proyecto Aparte**
   - Crea un proyecto Firebase independiente para producción
   - Nunca uses el mismo proyecto dev/prod

2. **Implementar Autenticación**
   - Cambia de modo anónimo a autenticación real (Google, Email, etc.)
   
3. **Hacer Reglas Seguras**
   - Reemplaza Test Mode con reglas restrictivas
   
4. **Configurar Backups**
   - Habilita backups automáticos de Firestore
   
5. **Monitorear Uso**
   - Configura alertas de cuota
   - Revisa logs regularmente

---

## 🤝 Soporte

Para preguntas sobre Firebase:
- [Documentación oficial](https://firebase.google.com/docs/firestore)
- [Comunidad Firebase](https://firebase.google.com/community)

---

**Última actualización:** Febrero 2025  
**Versión Firebase SDK:** v9+  
**React Native versión:** 0.81+
