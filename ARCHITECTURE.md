# Arquitectura de la App - Control de Plagas

## Descripción General

Esta es una aplicación React Native especializada en la creación, firma y exportación de reportes técnicos para empresas de control de plagas. La arquitectura ha sido diseñada específicamente para flujos de trabajo en campo, bajo presión y con necesidad de máxima precisión.

---

## 1. Por Qué Esta Arquitectura es Ideal para Reportes Técnicos Formales

### 1.1 Flujo de Datos Estructurado

El flujo de la aplicación es **lineal y predecible**:

```
Dashboard → Crear Reporte → Completar Campos → Guardar → Ver Detalle → Firmar → Exportar PDF
```

**Ventajas para reportes técnicos:**
- Cada paso tiene un propósito claro
- Los técnicos en campo saben exactamente dónde están en el proceso
- Evita confusión y errores de datos incompletos
- Facilita auditoría: cada reporte tiene un historial claro de estados (draft → completed → signed)

### 1.2 Separación por Capas (Modular)

```
src/
├── theme/          ← Design System centralizado
├── components/     ← Componentes UI reutilizables
├── screens/        ← Pantallas ("vistas")
├── features/       ← Lógica de negocio (Reportes)
└── types/          ← Tipos TypeScript compartidos
```

**Ventajas:**
- **Mantenibilidad:** Cambios visuales solo afectan `theme/`
- **Escalabilidad:** Agregar nuevas secciones de reporte sin tocar otros módulos
- **Testing:** Cada capa se prueba independientemente
- **Reutilización:** Un componente como `InputField` se usa en múltiples pantallas

### 1.3 Design System Centralizado

Todos los estilos viven en **un solo lugar: `theme.ts`**

```typescript
export const theme = {
  colors: { ... },
  typography: { ... },
  spacing: { ... },
  borderRadius: { ... },
  components: { ... }
}
```

**Por qué esto importa para software B2B:**
- **Consistencia profesional:** Todo se ve "controlado y pulido"
- **Cambios rápidos:** Si el cliente dice "el azul debe ser más oscuro", lo cambias en un lugar
- **Marca consistente:** Asegura que se respete la identidad visual corporativa
- **Accesibilidad:** Tamaños de fuente y contraste están pensados profesionalmente

---

## 2. Decisiones de Diseño

### 2.1 Paleta de Colores: "Industrial y Sobria"

- **Azul oscuro (#1B4965):** Principal, transmite confianza y profesionalismo (SAP, sistemas corporativos)
- **Grises escalonados:** Jerarquía clara sin colorinches
- **Estados semáforo (verde/ámbar/rojo):** Rápida comprensión del estado del reporte

**No hay gradientes, emojis llamativos ni sombras exageradas** porque:
- Un técnico en campo necesita claridad, no adornos
- La app debe funcionar bajo estrés (luz solar intensa en el teléfono)
- Es profesional y respeta que sea un entorno regulado (sanitario)

### 2.2 Tipografía: Sistema Font Stack Simple

```typescript
fonts: {
  default: 'System, -apple-system, Helvetica, Arial, sans-serif',
  mono: 'Menlo, Monaco, courier new, monospace',
}
```

**Por qué:**
- Sistema nativo es legible en cualquier dispositivo y situación
- Sin fuentes custom = app más rápida
- Funciona offline (importante en campo)
- Profesional: no distraen

### 2.3 Espaciado: Escala 8px Consistente

```typescript
spacing: {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, '2xl': 40, '3xl': 48
}
```

**Beneficios:**
- Cálculo mental fácil (múltiplos de 8)
- Mantiene proporciones armónicas
- Responsive sin media queries complicadas
- Accesible: espacios "respiraderos" evitan saturación

### 2.4 Bordes Redondeados Limitados

Máximo 6px (no 30px como en apps de consumo)

```typescript
borderRadius: {
  sm: 2,    // inputs
  base: 4,  // botones
  md: 6,    // cards
  lg: 8,    // contenedores
}
```

**En contexto de reportes técnicos:**
- Los bordes muy redondeados se ven "juguetones"
- Esto mantiene sobriedad manteniendo usabilidad moderna

---

## 3. Componentes: Por Qué Esta Selección

### `PrimaryButton`
- **Uso:** "Generar Reporte", "Guardar", "Firmar"
- Diseño: Grande (48px), azul corporativo, nunca pasa desapercibido
- **Por qué:** La acción principal debe ser imposible de ignorar

### `SecondaryButton`
- **Uso:** "Cancelar", "Atrás", "Editar"
- Diseño: Outline blanco, menor peso visual
- **Por qué:** Acciones secundarias no deben competir con primarias

### `InputField`
- Validación integrada (muestra errores en rojo)
- Label claro arriba
- Multiline para observaciones largas
- **Por qué:** Formularios técnicos requieren datos precisos; los errores deben ser evidentes

### `SelectField`
- Modal nativa (modal elegante, no dropdown)
- Selección clara del estado actual
- **Por qué:** En campo, las listas desplegables en móviles pueden ser imprecisas; un modal es más confiable

### `SectionContainer`
- Agrupa campos relacionados visualmente
- Título claro, fondo sutil
- **Por qué:** Reportes técnicos tienen muchos datos; las secciones evitan sobrecarga cognitiva

### `ReportSummaryCard`
- Muestra estado visual (badge coloreado)
- Tappable para ver detalles
- **Por qué:** Dashboard lista reportes rápidamente sin necesidad de abrir cada uno

### `ScreenContainer`
- Maneja SafeArea automáticamente
- Gestiona scroll cuando es necesario
- **Por qué:** Evita que contenido se oculte bajo notches o barras del SO

---

## 4. Estructura de Pantallas (Screens)

### `DashboardScreen`
```
┌─────────────────────────────┐
│   Reportes de Plagas        │
│      (Subtítulo)            │
├─────────────────────────────┤
│  [➕ Nuevo Reporte]         │ ← Botón principal destacado
├─────────────────────────────┤
│  Reportes Recientes         │
│  ┌─────────────────────┐    │
│  │ Restaurante El Sabor│    │
│  │ 10 Feb 2025     [✓ ]│    │ ← ReportSummaryCard
│  └─────────────────────┘    │
│  ┌─────────────────────┐    │
│  │ Supermercado...    │    │
│  │ 11 Feb 2025     [⏱]│    │
│  └─────────────────────┘    │
└─────────────────────────────┘
```

**Decisión:** Lista limpia sin clutter visual

### `CreateReportScreen`
```
┌─────────────────────────────┐
│   Nuevo Reporte             │
│   Completa los datos...     │
├─────────────────────────────┤
│ [Scrollable]                │
│                             │
│ 1. Datos del Cliente        │
│    ┌─────────────────────┐  │
│    │ [Cliente]           │  │
│    │ [Contacto]          │  │
│    │ [Propiedad]         │  │
│    │ [Dirección]         │  │
│    └─────────────────────┘  │
│                             │
│ 2. Detalles del Servicio    │
│    ┌─────────────────────┐  │
│    │ [Fecha]             │  │
│    │ [Tipo ▼]            │  │
│    │ [Técnico]           │  │
│    └─────────────────────┘  │
│                             │
│ ... (más secciones)         │
│                             │
├─────────────────────────────┤
│ [Cancelar]  [Guardar]       │ ← Botones fijos abajo
└─────────────────────────────┘
```

**Decisiones clave:**
- **Secciones numeradas:** Claridad de progreso (1, 2, 3, 4, 5)
- **Scroll centralizado:** Contenido fluye, botones fijos abajo
- **No paginación:** Algunos apps usan swipe entre secciones; esto es confuso en campo. Aquí todo es scroll lineal.
- **Validación inline:** Los errores aparecen bajo el campo automáticamente

### `ReportDetailScreen`
```
┌─────────────────────────────┐
│   Detalle del Reporte       │
│                  [✓ Firmado]│ ← Estado visible
├─────────────────────────────┤
│                             │
│ Cliente                     │
│ Nombre:    El Sabor...      │
│ Contacto:  +34 912...       │
│ Propiedad: Cocina...        │
│ Dirección: Calle...         │
│                             │
│ Detalles del Servicio       │
│ Fecha:  10 Feb 2025         │
│ Tipo:   Inspección General  │
│ Técnico: Carlos López       │
│                             │
│ ... (más secciones)         │
│                             │
├─────────────────────────────┤
│ [Atrás] [Editar] [Firmar]   │ ← 3 acciones claras
└─────────────────────────────┘
```

**Decidido como "documento técnico":**
- Lectura, no edición (los datos ya están)
- Acciones claras: Atrás, Editar, o Firmar/Exportar
- Sin animaciones distractoras

---

## 5. Estados de Reporte

Un reporte vida en 3 estados:

```
┌──────────┐      ┌────────────┐      ┌──────────┐
│  DRAFT   │  →   │  COMPLETED │  →   │  SIGNED  │
│(Borrador)│      │(Completado)│      │(Firmado) │
└──────────┘      └────────────┘      └──────────┘
  (⏱ ámbar)         (⏱ ámbar)           (✓ verde)
```

**Por qué:**
- **Draft:** Guardó datos pero no está completo
- **Completed:** Todos los campos llenos, listo para firmar
- **Signed:** Firmado por cliente, listo para PDF
- Estados visuales claros ayudan a técnicos a no enviar reportes incompletos

---

## 6. Estrategia: Flujo Feature-First

```
src/features/reports/ReportsFeature.tsx
├── Gestiona estado global de la app
├── Navega entre screens
├── Maneja guardado/carga de reportes
└── Coordina lógica de negocio
```

**Ventajas:**
- Un único lugar maneja toda la lógica de navegación
- Escalable: si agregar "Clientes" u otro módulo, es una carpeta `/features/clients`
- Fácil de testear: `ReportsFeature` es una unidad lógica

---

## 7. Por Qué No Usar Navigation Stack (React Navigation)

Esta plantilla base **no usa React Navigation**. Razones:

1. **Simplicidad:** Con 3 pantallas, un estado local es suficiente
2. **Rendimiento:** Sin overhead de Navigation library
3. **Control:** Todo el flujo está visible en un archivo

**Cuándo agregar React Navigation:**
- Cuando haya 5+ pantallas
- Cuando necesites deep linking
- Cuando quieras gestos nativos de back

---

## 8. Tipado TypeScript (Type Safety)

Todos los tipos viven en `/types`:

```typescript
interface PestReport {
  id: string;
  clientName: string;
  // ... propiedades
  status: 'draft' | 'completed' | 'signed';
}
```

**Beneficios para software regulado:**
- **Tipo-safe:** TypeScript evita bugs antes de runtime
- **Documentación viviente:** Los tipos documentan qué datos cambian
- **Refactoring seguro:** Si cambias una estructura, TypeScript avisa todos los usos

---

## 9. Próximos Pasos Recomendados

### Fase 1: Integración con datos reales
```
- Conectar con API backend
- Persistencia local (AsyncStorage)
- Sincronización cloud
```

### Fase 2: Captura de evidencia
```
- Integración cámara
- Galería de fotos
- Compresión de imágenes
```

### Fase 3: Firma y PDF
```
- Componente de firma digital
- Generación PDF local (react-native-pdf-lib)
- Envío por email/cloud
```

### Fase 4: Escalado
```
- Agregar React Navigation si crece
- Módulo de Clientes
- Análisis/reportes para gerentes
- Sincronización offline-first
```

---

## 10. Resumen: Por Qué Esta Arquitectura

| Aspecto | Por Qué | Resultado |
|---------|---------|-----------|
| **Design System centralizado** | Cambios visuales consistentes | Menos bugs de estilo, rápido iterar |
| **Componentes pequeños y reutilizables** | Evita duplicación de código | App mantenible a largo plazo |
| **Tipado con TypeScript** | Previene errores de datos | Reportes precisos, sin bugs ocultos |
| **Estructura modular (features)** | Fácil agregar funcionalidades | Escalable sin refactoring radical |
| **Flujo lineal** | Técnicos en campo bajo estrés | Interfaz intuitiva, sin confusión |
| **Estados claros (draft/signed)** | Auditoría y compliance | Regulaciones sanitarias cumplidas |
| **Sin sombras/gradientes/emojis** | Software profesional | Percibido como herramienta seria, no juego |

---

## 11. Archivos Clave para Editar Después

- **Cambiar colores:** `src/theme/theme.ts` (líneas 20-50)
- **Agregar campos a reporte:** `src/types/reports.ts` y `src/screens/CreateReportScreen.tsx`
- **Cambiar estructura de pantalla:** `src/screens/DashboardScreen.tsx` etc
- **Agregar lógica:** `src/features/reports/ReportsFeature.tsx`

---

**Creado para:** Empresa de Control de Plagas  
**Tipo de app:** B2B Inspección Técnica  
**Plataforma:** React Native (iOS + Android)  
**Stack:** TypeScript + React Native + Expo  
