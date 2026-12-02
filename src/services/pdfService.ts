import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { PestReport } from '../types/reports';
import { generarPlantillaHTML } from '../utils/pdfTemplate';
import { getCompany } from './companyService';
import { Alert } from 'react-native';

/**
 * 📱 SERVICIO DE PDF: Genera y guarda PDFs en el dispositivo
 * 
 * ✅ Compatible con Expo Go
 * Usa expo-print para generar PDFs desde HTML
 * Usa expo-sharing para compartir archivos
 */

/**
 * 📄 FUNCIÓN PRINCIPAL: Generar PDF del reporte
 * 
 * @param report - El reporte a convertir en PDF
 * @returns URI donde se guardó el PDF
 * 
 * ¿Qué hace paso a paso?
 * 1. Genera el HTML con la plantilla
 * 2. Convierte HTML a PDF usando expo-print
 * 3. Devuelve la URI del archivo generado
 * 
 * ✅ Compatible con Expo Go
 * 
 * Nota: El PDF se guarda en el directorio de caché del sistema.
 * Esto es suficiente para compartir y visualizar el archivo.
 */
export const generarPDFReporte = async (
  report: PestReport
): Promise<{ filePath: string; success: boolean; error?: string }> => {
  try {
    // 1️⃣ GENERAR EL HTML
    console.log('🔄 Generando HTML del reporte...');
    const company = await getCompany();
    const htmlContent = generarPlantillaHTML(report, company);

    // 2️⃣ GENERAR EL PDF CON EXPO-PRINT
    // expo-print genera el PDF y devuelve la URI
    console.log('🔄 Convirtiendo HTML a PDF...');
    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false,
    });

    console.log('✅ PDF generado exitosamente en:', uri);
    
    // Devolvemos directamente la URI generada por expo-print
    // No necesitamos copiar el archivo, persiste lo suficiente para compartir
    return {
      filePath: uri,
      success: true,
    };

  } catch (error) {
    console.error('❌ Error al generar PDF:', error);
    
    return {
      filePath: '',
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido al generar PDF',
    };
  }
};

/**
 * 📥 FUNCIÓN: Descargar y mostrar alerta de éxito
 * 
 * Genera el PDF y muestra una alerta con opciones
 */
export const descargarPDFReporte = async (
  report: PestReport
): Promise<{ success: boolean; filePath?: string }> => {
  try {
    const resultado = await generarPDFReporte(report);

    if (resultado.success) {
      Alert.alert(
        '✅ PDF Generado',
        `El reporte se guardó exitosamente`,
        [
          {
            text: 'Ver ubicación',
            onPress: () => {
              Alert.alert(
                'Ubicación del archivo',
                resultado.filePath,
                [{ text: 'OK' }]
              );
            },
          },
          {
            text: 'Compartir',
            onPress: () => compartirPDF(resultado.filePath),
          },
          {
            text: 'Cerrar',
            style: 'cancel',
          },
        ]
      );

      return { success: true, filePath: resultado.filePath };
    } else {
      Alert.alert(
        '❌ Error',
        resultado.error || 'No se pudo generar el PDF',
        [{ text: 'OK' }]
      );

      return { success: false };
    }

  } catch (error) {
    console.error('❌ Error al descargar PDF:', error);
    Alert.alert(
      '❌ Error',
      'Ocurrió un error inesperado al generar el PDF',
      [{ text: 'OK' }]
    );

    return { success: false };
  }
};

/**
 * 📤 FUNCIÓN: Compartir PDF
 * 
 * Abre el menú de compartir del sistema operativo
 * 
 * ✅ Compatible con Expo Go
 */
export const compartirPDF = async (filePath: string): Promise<void> => {
  try {
    // Verificar si compartir está disponible en el dispositivo
    const isAvailable = await Sharing.isAvailableAsync();
    
    if (!isAvailable) {
      Alert.alert(
        'No disponible',
        'La función de compartir no está disponible en este dispositivo',
        [{ text: 'OK' }]
      );
      return;
    }

    // Abrir el menú de compartir
    await Sharing.shareAsync(filePath, {
      mimeType: 'application/pdf',
      dialogTitle: 'Compartir Reporte de Plagas',
      UTI: 'com.adobe.pdf', // Para iOS
    });
    
    console.log('✅ PDF compartido exitosamente');

  } catch (error) {
    console.error('❌ Error al compartir PDF:', error);
    Alert.alert(
      'Error al compartir',
      'No se pudo compartir el PDF. Intenta de nuevo.',
      [{ text: 'OK' }]
    );
  }
};

/**
 * 👁️ FUNCIÓN: Vista previa del PDF (genera y comparte inmediatamente)
 * 
 * Útil para ver el PDF sin guardarlo permanentemente
 */
export const previsualizarPDF = async (report: PestReport): Promise<void> => {
  try {
    const resultado = await generarPDFReporte(report);

    if (resultado.success) {
      await compartirPDF(resultado.filePath);
    } else {
      Alert.alert(
        '❌ Error',
        resultado.error || 'No se pudo generar el PDF para vista previa',
        [{ text: 'OK' }]
      );
    }

  } catch (error) {
    console.error('❌ Error al previsualizar PDF:', error);
    Alert.alert(
      '❌ Error',
      'No se pudo generar la vista previa del PDF',
      [{ text: 'OK' }]
    );
  }
};
