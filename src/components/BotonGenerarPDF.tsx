import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { theme } from '../theme/theme';
import { PestReport } from '../types/reports';
import { descargarPDFReporte, previsualizarPDF } from '../services/pdfService';

/**
 * 🔘 COMPONENTE: Botón para generar PDF
 * 
 * Este componente muestra un botón que permite:
 * 1. Generar un PDF del reporte
 * 2. Guardarlo en el dispositivo
 * 3. Compartirlo con otras aplicaciones
 */

interface BotonGenerarPDFProps {
  report: PestReport;
  onPDFGenerado?: (filePath: string) => void;
  tipo?: 'descargar' | 'previsualizar';
  fullWidth?: boolean;
}

export const BotonGenerarPDF: React.FC<BotonGenerarPDFProps> = ({
  report,
  onPDFGenerado,
  tipo = 'descargar',
  fullWidth = false,
}) => {
  // 🎣 ESTADO: Para mostrar "Generando..."
  const [generando, setGenerando] = useState(false);

  /**
   * 🎯 MANEJADOR: Se ejecuta al presionar el botón
   */
  const manejarGenerarPDF = async () => {
    // Activar estado de carga
    setGenerando(true);

    try {
      if (tipo === 'previsualizar') {
        // Vista previa: genera y comparte directamente
        await previsualizarPDF(report);
      } else {
        // Descarga: genera y guarda
        const resultado = await descargarPDFReporte(report);

        if (resultado.success && resultado.filePath) {
          // Notificar al componente padre
          onPDFGenerado?.(resultado.filePath);
        }
      }

    } catch (error) {
      console.error('Error en BotonGenerarPDF:', error);
    } finally {
      // Desactivar estado de carga
      setGenerando(false);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.boton,
        generando && styles.botonDeshabilitado,
        fullWidth && styles.botonFullWidth,
      ]}
      onPress={manejarGenerarPDF}
      disabled={generando}
      activeOpacity={0.7}
    >
      {generando ? (
        <View style={styles.contenidoBoton}>
          <ActivityIndicator color="white" size="small" />
          <Text style={styles.textoBoton}>Generando PDF...</Text>
        </View>
      ) : (
        <Text style={styles.textoBoton}>
          {tipo === 'previsualizar' ? '👁️ Ver PDF' : '📄 Descargar PDF'}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  boton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  botonDeshabilitado: {
    backgroundColor: theme.colors.neutral.medium,
    opacity: 0.6,
  },
  botonFullWidth: {
    width: '100%',
  },
  contenidoBoton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  textoBoton: {
    color: 'white',
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
  },
});
