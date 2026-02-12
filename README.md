# Reportes de Plagas - Aplicación Móvil

Aplicación profesional para la generación, firma y exportación de reportes técnicos en inspecciones de control de plagas. Diseñada para técnicos en campo en entornos regulados.

## 🎯 Características Principales

- ✅ Dashboard con listado de reportes
- ✅ Formulario estructurado en 5 secciones
- ✅ Vista de detalles tipo documento técnico
- ✅ Sistema de estados (Borrador → Completado → Firmado)
- ✅ Preparado para firma digital y exportación PDF
- ✅ Design system profesional e industrial
- ✅ TypeScript full-stack para máxima seguridad tipográfica

## 📱 Estructura del Proyecto

```
reportes-plagas/
├── src/
│   ├── theme/
│   │   └── theme.ts              # Design System centralizado
│   │
│   ├── components/               # Componentes UI reutilizables
│   │   ├── PrimaryButton.tsx
│   │   ├── SecondaryButton.tsx
│   │   ├── InputField.tsx
│   │   ├── SelectField.tsx
│   │   ├── SectionContainer.tsx
│   │   ├── ReportSummaryCard.tsx
│   │   ├── ScreenContainer.tsx
│   │   └── index.ts
│   │
│   ├── screens/                  # Pantallas principales
│   │   ├── DashboardScreen.tsx
│   │   ├── CreateReportScreen.tsx
│   │   ├── ReportDetailScreen.tsx
│   │   └── index.ts
│   │
│   ├── features/reports/         # Lógica de negocio
│   │   ├── ReportsFeature.tsx
│   │   └── index.ts
│   │
│   └── types/                    # Tipos TypeScript
│       └── reports.ts
│
├── App.tsx                       # Componente raíz
├── index.ts                      # Entry point (Expo)
├── package.json
├── tsconfig.json
├── app.json                      # Configuración Expo
├── ARCHITECTURE.md              # Documentación de arquitectura
└── README.md                    # Este archivo
```

## 🚀 Inicio Rápido

### Instalación

```bash
cd /workspaces/reportes-plagas
npm install
```

### Ejecutar en desarrollo

```bash
# Todo el proyecto
npm start

# Solo Android
npm run android

# Solo iOS
npm run ios

# Web (si lo necesitas)
npm run web
```

## 🎨 Design System

El design system está totalmente centralizado en `src/theme/theme.ts`:

```typescript
import { theme } from './src/theme/theme';

// Acceder a colores
theme.colors.primary        // Azul corporativo
theme.colors.status.success // Verde para éxito
theme.colors.neutral.dark   // Gris oscuro

// Espaciado (escala 8px)
theme.spacing.sm  // 8px
theme.spacing.md  // 16px
theme.spacing.lg  // 24px

// Tipografía
theme.typography.sizes.base    // 16px
theme.typography.weights.bold  // 700

// Componentes pre-estilizados
theme.components.button.primary
theme.components.input
theme.components.card
```

### Colores Principales

| Color | Uso | Código |
|-------|-----|--------|
| Azul Primario | Botones, títulos, elementos activos | `#1B4965` |
| Verde (Success) | Acciones completadas, confirmaciones | `#10B981` |
| Ámbar (Warning) | Estados pendientes, borradores | `#F59E0B` |
| Rojo (Danger) | Errores, eliminaciones | `#DC2626` |
| Grises | Fondos, bordes, texto secundario | `#CBD5E0` - `#2D3748` |

## 📋 Componentes Disponibles

### PrimaryButton
Botón principal para acciones críticas (Nuevo Reporte, Guardar, Firmar).

```tsx
import { PrimaryButton } from './src/components';

<PrimaryButton
  label="Generar Reporte"
  onPress={() => { /* acción */ }}
  disabled={false}
  loading={false}
  size="lg"  // 'sm' | 'md' | 'lg'
/>
```

### InputField
Entrada de texto con label, validación y soporte multilinea.

```tsx
<InputField
  label="Nombre del Cliente"
  value={formData.clientName}
  onChangeText={(text) => setFormData({...formData, clientName: text})}
  placeholder="Ej. Restaurante El Sabor"
  error={errors.clientName}
  multiline={false}
/>
```

### SelectField
Selector con modal nativa elegante.

```tsx
<SelectField
  label="Tipo de Servicio"
  value={selectedType}
  options={[
    { label: 'Inspección General', value: 'inspection' },
    { label: 'Tratamiento', value: 'treatment' },
  ]}
  onValueChange={(value) => setSelectedType(value)}
/>
```

### SectionContainer
Agrupa campos relacionados en una sección visual.

```tsx
<SectionContainer title="Datos del Cliente">
  <InputField /* ... */ />
  <InputField /* ... */ />
</SectionContainer>
```

### ScreenContainer
Maneja SafeArea, scrolling y padding automáticamente.

```tsx
<ScreenContainer scrollable={true}>
  {/* contenido */}
</ScreenContainer>
```

## 📊 Estructura de Datos

### PestReport (Tipo principal)

```typescript
interface PestReport {
  id: string;
  clientName: string;
  clientContact: string;
  property: string;
  propertyAddress: string;
  
  serviceDate: string;
  serviceType: string;
  technicianName: string;
  
  productsUsed: Product[];
  observations: string;
  recommendations: string;
  photos: string[];
  
  clientSignature?: string;
  technicianSignature?: string;
  
  status: 'draft' | 'completed' | 'signed';
  createdAt: string;
  updatedAt: string;
}
```

## 🔄 Flujo de Reportes

```
┌─────────────────────────────────────────┐
│         DASHBOARD                       │
│  - Ver reportes existentes              │
│  - [Nuevo Reporte] botón destacado      │
└────────────┬────────────────────────────┘
             │
             ✓ Usuario toca "Nuevo Reporte"
             ↓
┌─────────────────────────────────────────┐
│    CREATE REPORT (Formulario)           │
│  Sección 1: Datos del Cliente           │
│  Sección 2: Detalles del Servicio       │
│  Sección 3: Productos Utilizados        │
│  Sección 4: Observaciones               │
│  Sección 5: Evidencia Fotográfica       │
└────────────┬────────────────────────────┘
             │
             ✓ Usuario completa formulario y toca "Guardar"
             ↓
┌─────────────────────────────────────────┐
│      REPORT DETAIL (Lectura)            │
│  - Vista tipo documento                 │
│  - Estado: [Borrador]                   │
│  - Botones: Editar, Firmar              │
└────────────┬────────────────────────────┘
             │
    ✓ Usuario toca "Firmar"
             ↓
             Estado cambia a "Signed"
             Botón cambia a "Exportar PDF"
             ↓
┌─────────────────────────────────────────┐
│   Reporte Firmado - Listo para PDF      │
│   [Exportar] genera archivo descargable │
└─────────────────────────────────────────┘
```

## 🛠️ Cómo Extender

### Agregar un Nuevo Campo al Reporte

1. **Actualizar tipo en `src/types/reports.ts`:**
```typescript
interface PestReport {
  // ... campos existentes
  newField: string;  // ← Agregar aquí
}
```

2. **Actualizar formulario en `src/screens/CreateReportScreen.tsx`:**
```tsx
<InputField
  label="Nuevo Campo"
  value={formData.newField}
  onChangeText={(text) => handleInputChange('newField', text)}
/>
```

3. **Mostrar en detalle en `src/screens/ReportDetailScreen.tsx`:**
```tsx
<View style={styles.dataRow}>
  <Text style={styles.label}>Nuevo Campo:</Text>
  <Text style={styles.value}>{report.newField}</Text>
</View>
```

### Cambiar Colores de la App

Edita `src/theme/theme.ts`:

```typescript
colors: {
  primary: '#TU_COLOR_NUEVO',  // Cambiar aquí
  // ...
}
```

Automáticamente se aplica a toda la app.

### Agregar una Pantalla Nueva

1. Crear archivo en `src/screens/NewScreen.tsx`
2. Exportar en `src/screens/index.ts`
3. Agregar caso en `src/features/reports/ReportsFeature.tsx`
4. Actualizar rutas de navegación

### Conectar con API

En `src/features/reports/ReportsFeature.tsx`, reemplaza `useState` con llamadas HTTP:

```tsx
import axios from 'axios';

// En lugar de useState, fetch desde API
const fetchReports = async () => {
  const response = await axios.get('/api/reports');
  setState({ reports: response.data });
};
```

## 📱 Habilidades Requeridas para Mantener

- **React Native:** Componentes, hooks, state management
- **TypeScript:** Interfaces, tipos genéricos
- **React:** Hooks (useState, useCallback, useEffect)
- **Styling:** StyleSheet de React Native

## 🔒 Consideraciones de Seguridad

Cuando se conecte con API backend:

- ✅ Usar HTTPS
- ✅ Validar datos en cliente Y servidor
- ✅ Manejar tokens de autenticación
- ✅ Encriptar datos sensibles en AsyncStorage
- ✅ Logging de cambios a reportes (auditoría)

## 📦 Dependencias Futuras Probables

```json
{
  "react-navigation": "^6.x",      // De 3 a 5+ pantallas
  "axios": "^1.x",                  // Peticiones HTTP
  "react-native-pdf-lib": "^x.x",   // Generación PDF
  "react-native-signature-canvas": "^x.x",  // Firma digital
  "react-native-image-picker": "^x.x",     // Cámara/Galería
  "async-storage": "^1.x",          // Persistencia local
  "zustand": "^4.x"                 // State management (opcional)
}
```

## 📚 Documentación Adicional

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Guía detallada de decisiones de diseño
- **[React Native Docs](https://reactnative.dev)** - Documentación oficial
- **[Expo Docs](https://docs.expo.dev)** - Para desarrollo con Expo

## 🎓 Patrones de Código

### Estado en Feature
```tsx
const [state, setState] = useState({
  currentScreen: 'dashboard',
  selectedReportId: undefined,
  reports: [],
});
```

### Actualizar Estado Inmutablemente
```tsx
setState((prev) => ({
  ...prev,
  reports: [...prev.reports, newReport],
}));
```

### Pasar Props de Callbacks
```tsx
<CreateReportScreen
  onSaveReport={(data) => { /* guardar Logic */ }}
  onCancel={() => { /* navegar atrás */ }}
/>
```

## 🐛 Troubleshooting

### La app no compila
```bash
# Limpiar caché
rm -rf node_modules package-lock.json
npm install
```

### Errores de tipo TypeScript
```bash
# Verificar tipos
npx tsc --noEmit
```

### Hot reload no funciona
- Reinicia el servidor: `npm start`
- Si persiste, limpia caché de Expo: `expo start --clear`

## 📄 Licencia

Propietaria - Control de Plagas

---

**Última actualización:** Febrero 2025  
**Versión:** 1.0.0  
**Creador:** Arquitecto de Software Senior
