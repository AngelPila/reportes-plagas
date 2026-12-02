import { CompanyInfo, PestReport } from '../types/reports';

/**
 * Plantilla HTML del reporte. expo-print la convierte en PDF.
 * Diseño sobrio, legible en blanco y negro, pensado para imprimir en A4.
 */

const esc = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Texto con saltos de línea respetados */
const multiline = (value: string) => esc(value).replace(/\n/g, '<br>');

/** Solo aceptamos imágenes embebidas como data URL */
const safeImage = (src?: string) =>
  src && /^data:image\/(png|jpe?g);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : '';

const formatDate = (value?: string): string => {
  if (!value) return '—';
  // Las fechas de servicio vienen como AAAA-MM-DD: evitar que la zona horaria cambie el día
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-EC', { year: 'numeric', month: 'long', day: 'numeric' });
};

const formatDateTime = (value?: string): string => {
  if (!value) return '—';
  const date = new Date(value);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-EC', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const row = (label: string, value?: string) =>
  `<tr><th>${esc(label)}</th><td>${value ? esc(value) : '—'}</td></tr>`;

const STATUS: Record<string, string> = {
  draft: 'Borrador',
  completed: 'Completado',
  signed: 'Firmado',
};

export const generarPlantillaHTML = (report: PestReport, company: CompanyInfo): string => {
  const logo = safeImage(company.logo);
  const photos = (report.photos || []).map(safeImage).filter(Boolean).slice(0, 4);
  const techSig = safeImage(report.technicianSignature);
  const clientSig = safeImage(report.clientSignature);
  const number = report.reportNumber || 'Sin número';
  const companyLines = [
    company.ruc && `RUC ${company.ruc}`,
    company.address,
    [company.phone, company.email].filter(Boolean).join(' · '),
    company.license,
  ].filter(Boolean) as string[];

  const products = report.productsUsed || [];

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Reporte ${esc(number)}</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Helvetica, Arial, sans-serif; font-size: 10.5pt; color: #1a1a1a; line-height: 1.45; }

  .letterhead { display: flex; align-items: center; gap: 14px; padding-bottom: 10px; border-bottom: 2px solid #1B4965; }
  .letterhead img { max-height: 60px; max-width: 140px; object-fit: contain; }
  .company { flex: 1; }
  .company .name { font-size: 14pt; font-weight: bold; color: #1B4965; }
  .company .line { font-size: 9pt; color: #444; }
  .docbox { text-align: right; }
  .docbox .kind { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.06em; color: #555; }
  .docbox .number { font-size: 15pt; font-weight: bold; color: #1a1a1a; }
  .docbox .status { font-size: 9pt; color: #555; }

  h2 { font-size: 11pt; color: #1B4965; text-transform: uppercase; letter-spacing: 0.04em; margin: 18px 0 6px; }
  .section { page-break-inside: avoid; }

  table { width: 100%; border-collapse: collapse; }
  .kv th { width: 32%; text-align: left; font-weight: bold; color: #333; padding: 4px 8px 4px 0; vertical-align: top; }
  .kv td { padding: 4px 0; vertical-align: top; }
  .kv tr + tr th, .kv tr + tr td { border-top: 1px solid #e4e4e4; }

  .two { display: flex; gap: 20px; }
  .two > div { flex: 1; }

  .products th, .products td { border: 1px solid #c9c9c9; padding: 5px 6px; font-size: 9pt; text-align: left; vertical-align: top; }
  .products th { background: #eef2f5; font-weight: bold; }

  .text { white-space: normal; }

  .photos { display: flex; flex-wrap: wrap; gap: 8px; }
  .photos div { width: calc(50% - 4px); page-break-inside: avoid; }
  .photos img { width: 100%; max-height: 260px; object-fit: contain; border: 1px solid #ddd; }
  .photos span { font-size: 8.5pt; color: #555; }

  .signatures { display: flex; gap: 30px; margin-top: 10px; page-break-inside: avoid; }
  .sig { flex: 1; text-align: center; }
  .sig .img { height: 80px; display: flex; align-items: flex-end; justify-content: center; border-bottom: 1px solid #1a1a1a; }
  .sig img { max-height: 76px; max-width: 100%; }
  .sig .who { font-weight: bold; margin-top: 4px; }
  .sig .role { font-size: 9pt; color: #555; }
  .pending { color: #8a5a00; font-size: 9.5pt; }

  .footer { margin-top: 22px; padding-top: 6px; border-top: 1px solid #ccc; font-size: 8pt; color: #666; display: flex; justify-content: space-between; }
</style>
</head>
<body>

  <div class="letterhead">
    ${logo ? `<img src="${logo}" alt="">` : ''}
    <div class="company">
      <div class="name">${esc(company.name || 'Reporte de control de plagas')}</div>
      ${companyLines.map((l) => `<div class="line">${esc(l)}</div>`).join('')}
    </div>
    <div class="docbox">
      <div class="kind">Reporte de servicio</div>
      <div class="number">${esc(number)}</div>
      <div class="status">${esc(STATUS[report.status] || report.status)}</div>
    </div>
  </div>

  <div class="two section">
    <div>
      <h2>Cliente</h2>
      <table class="kv">
        ${row('Nombre', report.clientName)}
        ${row('Cédula / RUC', report.clientCedula)}
        ${row('Contacto', report.clientContact)}
        ${row('Local', report.property)}
        ${row('Dirección', report.propertyAddress)}
      </table>
    </div>
    <div>
      <h2>Servicio</h2>
      <table class="kv">
        ${row('Fecha', formatDate(report.serviceDate))}
        ${row('Tipo de servicio', report.serviceType)}
        ${row('Técnico', report.technicianName)}
      </table>
    </div>
  </div>

  ${
    products.length
      ? `<div class="section">
    <h2>Productos aplicados</h2>
    <table class="products">
      <thead><tr>
        <th>Producto</th><th>Ingrediente activo</th><th>Registro sanitario</th>
        <th>Lote</th><th>Dosis</th><th>Cantidad</th><th>Área</th>
      </tr></thead>
      <tbody>
        ${products
          .map(
            (p) => `<tr>
          <td>${esc(p.name)}</td><td>${esc(p.activeIngredient) || '—'}</td>
          <td>${esc(p.sanitaryRegistration) || '—'}</td><td>${esc(p.batch) || '—'}</td>
          <td>${esc(p.dosage) || '—'}</td><td>${esc(p.quantityApplied) || '—'}</td>
          <td>${esc(p.applicationArea) || '—'}</td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>`
      : ''
  }

  ${
    report.observations
      ? `<div class="section"><h2>Observaciones</h2><p class="text">${multiline(report.observations)}</p></div>`
      : ''
  }

  ${
    report.recommendations
      ? `<div class="section"><h2>Recomendaciones</h2><p class="text">${multiline(report.recommendations)}</p></div>`
      : ''
  }

  ${
    photos.length
      ? `<h2>Evidencia fotográfica</h2>
  <div class="photos">
    ${photos.map((src, i) => `<div><img src="${src}" alt=""><span>Foto ${i + 1}</span></div>`).join('')}
  </div>`
      : ''
  }

  <div class="section">
    <h2>Firmas</h2>
    ${
      techSig || clientSig
        ? `<div class="signatures">
      <div class="sig">
        <div class="img">${techSig ? `<img src="${techSig}" alt="">` : ''}</div>
        <div class="who">${esc(report.technicianName)}</div>
        <div class="role">Técnico responsable</div>
      </div>
      <div class="sig">
        <div class="img">${clientSig ? `<img src="${clientSig}" alt="">` : ''}</div>
        <div class="who">${esc(report.clientName)}</div>
        <div class="role">Cliente</div>
      </div>
    </div>`
        : `<p class="pending">Este reporte todavía no está firmado.</p>`
    }
  </div>

  <div class="footer">
    <span>${esc(number)}${report.signedAt ? ` · Firmado el ${esc(formatDateTime(report.signedAt))}` : ''}</span>
    <span>Generado el ${esc(formatDateTime(new Date().toISOString()))}</span>
  </div>

</body>
</html>`;
};
