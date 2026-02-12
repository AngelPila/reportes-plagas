/**
 * Pest Control App - Design System
 * 
 * Tema profesional e industrial orientado a software B2B de inspección técnica.
 * Inspiración: SAP, sistemas de inspecciones técnicas.
 * 
 * Características:
 * - Sobrio y corporativo
 * - Sin gradientes, emojis ni sombras llamativas
 * - Bordes ligeramente redondeados (máx 6px)
 * - Paleta limitada orientada a usuarios profesionales
 */

export const theme = {
  // ============================================
  // COLORES - Paleta Industrial
  // ============================================
  colors: {
    // Colores principales
    primary: '#1B4965', // Azul oscuro profesional (similar a SAP)
    primaryLight: '#2B7A9B',
    primaryDark: '#142F42',

    secondary: '#8E7CC3', // Púrpura profesional (para estados secundarios)
    secondaryLight: '#A89BD4',
    secondaryDark: '#6B5FA0',

    // Grises - Escala profesional
    neutral: {
      white: '#FFFFFF',
      light: '#F5F7FA',
      lighter: '#EAEEF3',
      medium: '#CBD5E0',
      dark: '#4A5568',
      darker: '#2D3748',
      black: '#000000',
    },

    // Estados - Semáforo industrial
    status: {
      success: '#10B981', // Verde profesional
      successLight: '#D1F2DE',
      warning: '#F59E0B', // Ámbar profesional
      warningLight: '#FEF3C7',
      danger: '#DC2626', // Rojo profesional
      dangerLight: '#FEE2E2',
      info: '#3B82F6', // Azul información
      infoLight: '#DBEAFE',
    },

    // Utilitarios
    border: '#E2E8F0',
    background: '#FAFBFC',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },

  // ============================================
  // TIPOGRAFÍA - Sistema profesional
  // ============================================
  typography: {
    // Tamaños de fuente
    sizes: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
      '3xl': 28,
      '4xl': 32,
    },

    // Pesos de fuente (usando System font stack profesional)
    weights: {
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },

    // Familias de fuente
    fonts: {
      default: 'System, -apple-system, Helvetica, Arial, sans-serif',
      mono: 'Menlo, Monaco, courier new, monospace',
    },

    // Estilos predefinidos (line height, letter spacing)
    styles: {
      h1: {
        fontSize: 32,
        fontWeight: '700',
        lineHeight: 40,
        letterSpacing: -0.5,
      },
      h2: {
        fontSize: 28,
        fontWeight: '700',
        lineHeight: 36,
        letterSpacing: -0.5,
      },
      h3: {
        fontSize: 24,
        fontWeight: '600',
        lineHeight: 32,
        letterSpacing: -0.25,
      },
      body: {
        fontSize: 16,
        fontWeight: '400',
        lineHeight: 24,
        letterSpacing: 0,
      },
      bodyMedium: {
        fontSize: 16,
        fontWeight: '500',
        lineHeight: 24,
        letterSpacing: 0,
      },
      bodySm: {
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 20,
        letterSpacing: 0,
      },
      label: {
        fontSize: 14,
        fontWeight: '600',
        lineHeight: 20,
        letterSpacing: 0.5,
      },
      caption: {
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 16,
        letterSpacing: 0.3,
      },
    },
  },

  // ============================================
  // ESPACIADO - Escala 8px consistente
  // ============================================
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 40,
    '3xl': 48,
  },

  // ============================================
  // BORDES REDONDEADOS - Máximo 6px
  // ============================================
  borderRadius: {
    none: 0,
    sm: 2,
    base: 4,
    md: 6,
    lg: 8,
  },

  // ============================================
  // SOMBRAS - Mínimas y profesionales
  // ============================================
  shadows: {
    none: 'none',
    sm: '0 1px 2px rgba(0, 0, 0, 0.08)',
    base: '0 2px 4px rgba(0, 0, 0, 0.1)',
    md: '0 4px 8px rgba(0, 0, 0, 0.12)',
    lg: '0 8px 16px rgba(0, 0, 0, 0.15)',
  },

  // ============================================
  // COMPONENTES - Estilos predefinidos
  // ============================================
  components: {
    // BOTONES
    button: {
      // Primary - Acción principal (Generar/Guardar Reporte)
      primary: {
        backgroundColor: '#1B4965',
        textColor: '#FFFFFF',
        height: 48,
        paddingHorizontal: 24,
        fontSize: 16,
        fontWeight: '600',
        borderRadius: 6,
        shadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      },
      // Secondary - Acciones secundarias
      secondary: {
        backgroundColor: '#F5F7FA',
        textColor: '#2D3748',
        height: 48,
        paddingHorizontal: 24,
        fontSize: 16,
        fontWeight: '600',
        borderRadius: 6,
        borderColor: '#CBD5E0',
        borderWidth: 1,
      },
      // Tertiary - Acciones menores
      tertiary: {
        backgroundColor: 'transparent',
        textColor: '#1B4965',
        height: 40,
        paddingHorizontal: 16,
        fontSize: 14,
        fontWeight: '600',
        borderRadius: 4,
      },
      // Sizes
      sizes: {
        sm: { height: 36, fontSize: 14, paddingHorizontal: 16 },
        md: { height: 44, fontSize: 16, paddingHorizontal: 20 },
        lg: { height: 52, fontSize: 18, paddingHorizontal: 28 },
      },
      // States
      states: {
        disabled: {
          opacity: 0.5,
        },
        loading: {
          opacity: 0.7,
        },
      },
    },

    // INPUTS DE FORMULARIO
    input: {
      height: 44,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 16,
      backgroundColor: '#FFFFFF',
      borderColor: '#CBD5E0',
      borderWidth: 1,
      borderRadius: 4,
      textColor: '#2D3748',
      placeholderColor: '#A0AEC0',
      focusBorderColor: '#1B4965',
      errorBorderColor: '#DC2626',
    },

    // CAMPOS SELECT
    select: {
      height: 44,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 16,
      backgroundColor: '#FFFFFF',
      borderColor: '#CBD5E0',
      borderWidth: 1,
      borderRadius: 4,
      textColor: '#2D3748',
      placeholderColor: '#A0AEC0',
      focusBorderColor: '#1B4965',
    },

    // CARDS - Resumen de reportes
    card: {
      backgroundColor: '#FFFFFF',
      borderColor: '#E2E8F0',
      borderWidth: 1,
      borderRadius: 6,
      padding: 16,
      shadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
    },

    // CONTENEDORES DE SECCIÓN
    sectionContainer: {
      backgroundColor: 'rgba(27, 73, 101, 0.02)',
      borderRadius: 4,
      padding: 16,
      marginBottom: 16,
      borderColor: '#E2E8F0',
      borderWidth: 1,
    },

    // PANTALLA
    screenContainer: {
      backgroundColor: '#FAFBFC',
      paddingHorizontal: 16,
      paddingVertical: 16,
    },
  },

  // ============================================
  // OPACIDADES
  // ============================================
  opacity: {
    disabled: 0.5,
    hover: 0.08,
    pressed: 0.12,
  },
} as const;

export type Theme = typeof theme;
