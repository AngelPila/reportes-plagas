import { PestReport } from '../types/reports';

/**
 * 🎨 PLANTILLA HTML: Genera el código HTML del reporte
 * 
 * @param report - Los datos del reporte
 * @returns HTML como string
 * 
 * ¿Qué hace?
 * Crea una página web bonita con los datos del reporte
 * Luego esa página se convierte en PDF
 */
export const generarPlantillaHTML = (report: PestReport): string => {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reporte de Plagas #${report.id}</title>
      <style>
        /* 🎨 ESTILOS CSS - Como decorar una casa */
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Helvetica', 'Arial', sans-serif;
          padding: 30px;
          color: #2c3e50;
          line-height: 1.6;
        }

        /* 📋 ENCABEZADO */
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 4px solid #3498db;
          padding-bottom: 20px;
        }

        .header h1 {
          color: #2c3e50;
          font-size: 28px;
          margin-bottom: 8px;
        }

        .header p {
          color: #7f8c8d;
          font-size: 12px;
        }

        /* 📊 SECCIONES */
        .section {
          margin-bottom: 25px;
          background-color: #ecf0f1;
          padding: 15px;
          border-radius: 8px;
          page-break-inside: avoid;
        }

        .section-title {
          color: #e74c3c;
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 12px;
          border-left: 5px solid #e74c3c;
          padding-left: 10px;
        }

        /* 📝 CAMPOS DE INFORMACIÓN */
        .field {
          margin-bottom: 10px;
          padding: 8px;
          background-color: white;
          border-radius: 5px;
          display: flex;
        }

        .field-label {
          font-weight: bold;
          color: #34495e;
          min-width: 150px;
        }

        .field-value {
          color: #2c3e50;
          flex: 1;
        }

        /* 🎨 BADGE DE ESTADO */
        .status-badge {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 15px;
          font-size: 11px;
          font-weight: bold;
        }

        .status-draft {
          background-color: #f39c12;
          color: white;
        }

        .status-completed {
          background-color: #27ae60;
          color: white;
        }

        .status-signed {
          background-color: #3498db;
          color: white;
        }

        /* 📦 PRODUCTOS */
        .product-item {
          background-color: white;
          padding: 10px;
          margin-bottom: 8px;
          border-radius: 5px;
          border-left: 3px solid #3498db;
        }

        .product-name {
          font-weight: bold;
          color: #2c3e50;
          margin-bottom: 5px;
        }

        .product-detail {
          font-size: 11px;
          color: #7f8c8d;
          margin: 3px 0;
        }

        /* 📸 IMÁGENES */
        .photos-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 10px;
        }

        .photo-item {
          text-align: center;
        }

        .photo-item img {
          max-width: 100%;
          height: auto;
          border-radius: 5px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        /* ✍️ FIRMAS */
        .signatures {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-top: 20px;
        }

        .signature-box {
          text-align: center;
          padding: 15px;
          background-color: white;
          border-radius: 8px;
        }

        .signature-box img {
          max-width: 100%;
          height: 80px;
          border-bottom: 2px solid #2c3e50;
          margin-bottom: 10px;
        }

        .signature-label {
          font-size: 12px;
          color: #7f8c8d;
          font-weight: bold;
        }

        /* 📄 PIE DE PÁGINA */
        .footer {
          margin-top: 40px;
          padding-top: 15px;
          border-top: 2px solid #bdc3c7;
          text-align: center;
          font-size: 10px;
          color: #95a5a6;
        }
      </style>
    </head>
    <body>
      
      <!-- 📋 ENCABEZADO -->
      <div class="header">
        <h1>🐛 REPORTE DE CONTROL DE PLAGAS</h1>
        <p>Sistema de Gestión de Inspecciones Técnicas</p>
      </div>

      <!-- 📊 INFORMACIÓN DEL CLIENTE -->
      <div class="section">
        <h2 class="section-title">Información del Cliente</h2>
        
        <div class="field">
          <span class="field-label">ID Reporte:</span>
          <span class="field-value">${report.id}</span>
        </div>

        <div class="field">
          <span class="field-label">Cliente:</span>
          <span class="field-value">${report.clientName || 'No especificado'}</span>
        </div>

        <div class="field">
          <span class="field-label">Cédula:</span>
          <span class="field-value">${report.clientCedula || 'No especificada'}</span>
        </div>

        <div class="field">
          <span class="field-label">Contacto:</span>
          <span class="field-value">${report.clientContact || 'No especificado'}</span>
        </div>

        <div class="field">
          <span class="field-label">Propiedad:</span>
          <span class="field-value">${report.property || 'No especificada'}</span>
        </div>

        <div class="field">
          <span class="field-label">Dirección:</span>
          <span class="field-value">${report.propertyAddress || 'No especificada'}</span>
        </div>

        <div class="field">
          <span class="field-label">Estado:</span>
          <span class="field-value">
            <span class="status-badge status-${report.status}">
              ${obtenerTextoEstado(report.status)}
            </span>
          </span>
        </div>
      </div>

      <!-- 🔧 DETALLES DEL SERVICIO -->
      <div class="section">
        <h2 class="section-title">Detalles del Servicio</h2>
        
        <div class="field">
          <span class="field-label">Fecha de Servicio:</span>
          <span class="field-value">${formatearFecha(report.serviceDate)}</span>
        </div>

        <div class="field">
          <span class="field-label">Tipo de Servicio:</span>
          <span class="field-value">${report.serviceType || 'No especificado'}</span>
        </div>

        <div class="field">
          <span class="field-label">Técnico Responsable:</span>
          <span class="field-value">${report.technicianName || 'No especificado'}</span>
        </div>
      </div>

      <!-- 💊 PRODUCTOS UTILIZADOS -->
      ${report.productsUsed && report.productsUsed.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Productos Utilizados</h2>
        ${report.productsUsed.map(product => `
          <div class="product-item">
            <div class="product-name">${product.name}</div>
            <div class="product-detail"><strong>Ingrediente Activo:</strong> ${product.activeIngredient}</div>
            <div class="product-detail"><strong>Dosificación:</strong> ${product.dosage}</div>
            <div class="product-detail"><strong>Área de Aplicación:</strong> ${product.applicationArea}</div>
          </div>
        `).join('')}
      </div>
      ` : ''}

      <!-- 📝 OBSERVACIONES -->
      ${report.observations ? `
      <div class="section">
        <h2 class="section-title">Observaciones</h2>
        <div class="field">
          <span class="field-value">${report.observations}</span>
        </div>
      </div>
      ` : ''}

      <!-- 💡 RECOMENDACIONES -->
      ${report.recommendations ? `
      <div class="section">
        <h2 class="section-title">Recomendaciones</h2>
        <div class="field">
          <span class="field-value">${report.recommendations}</span>
        </div>
      </div>
      ` : ''}

      <!-- 📸 EVIDENCIA FOTOGRÁFICA -->
      ${report.photos && report.photos.length > 0 ? `
      <div class="section">
        <h2 class="section-title">Evidencia Fotográfica</h2>
        <div class="photos-grid">
          ${report.photos.slice(0, 4).map(photo => `
            <div class="photo-item">
              <img src="${photo}" alt="Foto del reporte" />
            </div>
          `).join('')}
        </div>
      </div>
      ` : ''}

      <!-- ✍️ FIRMAS -->
      ${(report.clientSignature || report.technicianSignature) ? `
      <div class="section">
        <h2 class="section-title">Firmas</h2>
        <div class="signatures">
          ${report.technicianSignature ? `
            <div class="signature-box">
              <img src="${report.technicianSignature}" alt="Firma del técnico" />
              <div class="signature-label">Firma del Técnico</div>
            </div>
          ` : ''}
          ${report.clientSignature ? `
            <div class="signature-box">
              <img src="${report.clientSignature}" alt="Firma del cliente" />
              <div class="signature-label">Firma del Cliente</div>
            </div>
          ` : ''}
        </div>
      </div>
      ` : ''}

      <!-- 📄 PIE DE PÁGINA -->
      <div class="footer">
        <p>Generado el ${new Date().toLocaleString('es-ES')}</p>
        <p>Sistema de Reportes de Control de Plagas v1.0</p>
        <p>Creado: ${formatearFecha(report.createdAt)} | Actualizado: ${formatearFecha(report.updatedAt)}</p>
      </div>

    </body>
    </html>
  `;
};

/**
 * 🏷️ FUNCIÓN AUXILIAR: Obtener texto del estado
 */
const obtenerTextoEstado = (status: string): string => {
  const estados: { [key: string]: string } = {
    draft: '📝 Borrador',
    completed: '✅ Completado',
    signed: '✍️ Firmado',
  };
  return estados[status] || status;
};

/**
 * 📅 FUNCIÓN AUXILIAR: Formatear fechas
 * 
 * @param fecha - La fecha a formatear
 * @returns Fecha en formato "12 de febrero de 2026"
 */
const formatearFecha = (fecha: string | Date): string => {
  if (!fecha) return 'No especificada';

  try {
    const fechaObj = fecha instanceof Date ? fecha : new Date(fecha);
    
    return fechaObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (error) {
    return 'Fecha inválida';
  }
};
