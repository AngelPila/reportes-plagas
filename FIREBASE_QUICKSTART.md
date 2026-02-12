# 🚀 Firebase Quick Start - 10 Minutos

## PASO 1: Crear Proyecto Firebase (2 min)

1. Ve a [firebase.google.com](https://firebase.google.com)
2. Haz clic en **"Ir a Console"**
3. Haz clic en **"Crear Proyecto"**
4. Nombre: `control-plagas-app` (o tu nombre)
5. Desactiva Google Analytics (opcional)
6. Haz clic en **"Crear Proyecto"**

---

## PASO 2: Crear App Web (2 min)

1. En Firebase Console, busca el icono **`</>`** (Web)
2. Haz clic en él
3. Nombre de app: `control-plagas-tech`
4. Haz clic en **"Registrar app"**
5. **COPIA ESTE CÓDIGO** (lo necesitarás adelante)
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCDOP_jz7xNtN84UIZtKl3SIFTTZ_u205c",
  authDomain: "control-plagas-85c33.firebaseapp.com",
  projectId: "control-plagas-85c33",
  storageBucket: "control-plagas-85c33.firebasestorage.app",
  messagingSenderId: "336598776956",
  appId: "1:336598776956:web:facd5dd9c225cb069f1df9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
```javascript
apiKey: "YOUR_VALUE",
authDomain: "YOUR_VALUE.firebaseapp.com",
projectId: "YOUR_VALUE",
storageBucket: "YOUR_VALUE.appspot.com",
messagingSenderId: "YOUR_VALUE",
appId: "YOUR_VALUE"
```

---

## PASO 3: Habilitar Firestore (2 min)

1. En Firebase Console, abre **"Firestore Database"** (lado izquierdo)
2. Haz clic en **"Create Database"**
3. Selecciona tu región
4. Selecciona **"Start in test mode"**
5. Espera a que se cree (30 segundos)
6. **¡LISTO!** Firestore está listo

---

## PASO 4: Configurar Variables de Entorno (2 min)

1. En raíz del proyecto `/workspaces/reportes-plagas/`
2. Abre o crea `.env.local`
3. Copia estos valores de tu Firebase Config (Paso 2):

```env
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
EXPO_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID
```

**Reemplaza `YOUR_VALUE` con los valores reales de Firebase**

---

## PASO 5: Testear (2 min)

1. En terminal, ve al proyecto:
```bash
cd /workspaces/reportes-plagas
```

2. Reinicia la app:
```bash
npm start
```

3. Debería mostrar el Dashboard sin cargar indefinidamente
4. Toca **"Nuevo Reporte"**
5. Rellena los datos
6. Toca **"Guardar Reporte"**

---

## ✅ Verificar que Funciona

### En la App
- ✅ Dashboard carga sin error
- ✅ Puedo crear un nuevo reporte
- ✅ El reporte se guarda
- ✅ Puedo verlo en el detalle

### En Firebase Console
1. Ve a **Firestore Database**
2. Selecciona colección **"reports"**
3. **Deberías ver tu reporte guardado** 🎉

```
reports/
├── doc-id-1
│   ├── clientName: "Tu cliente"
│   ├── status: "draft"
│   ├── createdAt: "2025-02-12..."
│   └── ...
```

---

## 🐛 Si Algo Falla

### Error: "Configuración de Firebase incompleta"
- **Solución:** Verificar que `.env.local` existe y tiene todos los valores

### Error: "Permission denied"
- **Solución:** 
  1. Ve a Firebase Console → Firestore → Rules
  2. Reemplaza el contenido con:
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
  3. Haz clic en **"Publish"**

### Error: "Cannot find module"
- **Solución:** 
```bash
npm install
```

---

## 📝 Próximos Pasos

1. **Autenticación** (Opcional)
   - Agregar Google Sign-In
   - O Email/Password
   - Ver `FIREBASE_SETUP.md`

2. **Ir a Producción**
   - Crear proyecto separado para producción
   - Cambiar reglas de Firestore
   - Ver `FIREBASE_SETUP.md` → "Pasos para ir a Producción"

3. **Agregar Más Features**
   - Fotos/Imágenes
   - Exportar a PDF
   - Sincronización offline

---

## 📞 Documentación

- **Guía Completa:** [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)
- **Detalles Técnicos:** [FIREBASE_INTEGRATION.md](./FIREBASE_INTEGRATION.md)
- **API Reference:** Ver comentarios en `src/services/firebase.ts`

---

## ⏱️ Timeline

| Tarea | Tiempo | Status |
|-------|--------|--------|
| Crear proyecto Firebase | 2 min | ⏲️ |
| Crear app web | 2 min | ⏲️ |
| Habilitar Firestore | 2 min | ⏲️ |
| Configurar .env.local | 2 min | ⏲️ |
| Testear | 2 min | ⏲️ |
| **TOTAL** | **10 min** | **🎉** |

---

## 🎯 Próxima Acción

1. Abre [firebase.google.com](https://firebase.google.com)
2. Crea proyecto
3. Copia credenciales
4. Crea `.env.local`
5. Testea

**¡Listo para empezar!** 🚀
