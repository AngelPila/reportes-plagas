import { generatePDF } from 'react-native-html-to-pdf';
import { PestReport } from '../types/reports';
import { generarPlantillaHTML } from '../utils/pdfTemplate';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import Share from 'react-native-share';

/**
 * 📱 SERVICIO DE PDF: Genera y guarda PDFs en el dispositivo
 */

/**
 * 🔐 FUNCIÓN: Solicitar permisos de almacenamiento (solo Android)
 * 
 * En Android necesitamos pedir permiso para guardar archivos
 * iOS no necesita esto
 */
const solicitarPermisosAlmacenamiento = async (): Promise<boolean> => {
  // Si es iOS, no necesita permisos
  if (Platform.OS === 'ios') {
    return true;
  }

  // Para Android 13+ no necesitamos este permiso
  if (typeof Platform.Version === 'number' && Platform.Version >= 33) {
    return true;
  }

  try {
    // Verificar si ya tiene permiso
    const permisoOtorgado = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
    );

    if (permisoOtorgado) {
      return true;
    }

    // Pedir permiso al usuario
    const resultado = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Permiso para guardar PDF',
        message: 'Necesitamos acceso para guardar el reporte en PDF',
        buttonNeutral: 'Preguntar después',
        buttonNegative: 'Cancelar',
        buttonPositive: 'Aceptar',
      }
    );

    return resultado === PermissionsAndroid.RESULTS.GRANTED;

  } catch (error) {
    console.error('Error al solicitar permisos:', error);
    return false;
  }
};

/**
 * 📄 FUNCIÓN PRINCIPAL: Generar PDF del reporte
 * 
 * @param report - El reporte a convertir en PDF
 * @returns Ruta donde se guardó el PDF
 * 
 * ¿Qué hace paso a paso?
 * 1. Verifica permisos
 * 2. Genera el HTML
 * 3. Convierte HTML a PDF
 * 4. Guarda el archivo
 * 5. Devuelve la ruta
 */
export const generarPDFReporte = async (
  report: PestReport
): Promise<{ filePath: string; success: boolean; error?: string }> => {
  try {
    // 1️⃣ VERIFICAR PERMISOS
    const tienePermisos = await solicitarPermisosAlmacenamiento();
    
    if (!tienePermisos) {
      return {
        filePath: '',
        success: false,
        error: 'Permisos de almacenamiento denegados',
      };
    }

    // 2️⃣ GENERAR EL HTML
    const htmlContent = generarPlantillaHTML(report);

    // 3️⃣ CONFIGURAR OPCIONES DEL PDF
    const opciones = {
      html: htmlContent,                        // El HTML generado
      fileName: `reporte-${report.id}`,        // Nombre del archivo
      directory: 'Documents',                   // Carpeta donde guardar
      base64: false,                            // No necesitamos base64
      
      // Configuración de página
      width: 595,    // Ancho A4 en puntos (210mm)
      height: 842,   // Alto A4 en puntos (297mm)
      
      // Márgenes
      padding: 40,
    };

    // 4️⃣ GENERAR EL PDF
    console.log('🔄 Generando PDF...');
    const resultado = await generatePDF(opciones);

    // 5️⃣ VERIFICAR RESULTADO
    if (resultado && resultado.filePath) {
      console.log('✅ PDF generado en:', resultado.filePath);
      
      return {
        filePath: resultado.filePath,
        success: true,
      };
    } else {
      throw new Error('No se pudo generar el PDF');
    }

  } catch (error) {
    console.error('❌ Error al generar PDF:', error);
    
    return {
      filePath: '',
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido',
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
 */
export const compartirPDF = async (filePath: string): Promise<void> => {
  try {
    const shareOptions = {
      title: 'Compartir Reporte de Plagas',
      message: 'Reporte de Control de Plagas',
      url: Platform.OS === 'ios' ? filePath : `file://${filePath}`,
      type: 'application/pdf',
      failOnCancel: false,
    };

    await Share.open(shareOptions);
    console.log('✅ PDF compartido exitosamente');

  } catch (error: any) {
    // Si el usuario cancela, no mostramos error
    if (error.message && error.message.includes('User did not share')) {
      console.log('Usuario canceló compartir');
      return;
    }

    console.error('❌ Error al compartir:', error);
    Alert.alert(
      'Error',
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
