/**
 * Pruebas de las reglas de Firestore y de la numeración, contra el emulador.
 * No toca la base de datos real.
 *
 *   npm run test:rules        (corre el emulador en Docker con Java)
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where } from 'firebase/firestore';
import { createReport } from '../src/services/firebase';
import { generarPlantillaHTML } from '../src/utils/pdfTemplate';
import { ReportFormData } from '../src/types/reports';

const TECH = 'tech-1';
const TECH2 = 'tech-2';
const ADMIN = 'admin-1';

const form = (name: string, photos: string[] = []): ReportFormData => ({
  clientName: name,
  clientCedula: '0900000000',
  clientContact: '0999999999',
  property: 'Bodega',
  propertyAddress: 'Guayaquil',
  serviceDate: '2026-12-02',
  serviceType: 'Desratización',
  technicianName: 'Técnico de prueba',
  productsUsed: [
    {
      name: 'Brodifacoum',
      activeIngredient: 'Brodifacoum 0.005%',
      dosage: '20 g',
      applicationArea: 'Perímetro',
      sanitaryRegistration: 'REG-123',
      batch: 'L77',
      quantityApplied: '200 g',
    },
  ],
  observations: 'Consumo en estación 3 <b>alto</b>',
  recommendations: 'Sellar puertas',
  photos,
});

let passed = 0;
const test = async (name: string, fn: () => Promise<unknown>) => {
  try {
    await fn();
    passed++;
    console.log('✔', name);
  } catch (e: any) {
    console.log('✘', name, '\n   ', e.message);
    process.exitCode = 1;
  }
};

(async () => {
  const env: RulesTestEnvironment = await initializeTestEnvironment({
    projectId: 'demo-control-plagas',
    firestore: {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8180,
    },
  });

  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users', ADMIN), { role: 'admin', name: 'Admin' });
    await setDoc(doc(db, 'users', TECH), { role: 'technician', name: 'Tec 1' });
    await setDoc(doc(db, 'users', TECH2), { role: 'technician', name: 'Tec 2' });
  });

  const tech = env.authenticatedContext(TECH).firestore() as any;
  const tech2 = env.authenticatedContext(TECH2).firestore() as any;
  const admin = env.authenticatedContext(ADMIN).firestore() as any;
  const anon = env.unauthenticatedContext().firestore() as any;

  let first = '';

  await test('El primer reporte del año es CP-AAAA-0001', async () => {
    first = await createReport(form('Primero'), TECH, 'CP', tech);
    const n = (await getDoc(doc(tech, 'reports', first))).data()!.reportNumber;
    assert.equal(n, `CP-${new Date().getFullYear()}-0001`);
  });

  await test('Varios técnicos guardando a la vez reciben números distintos y seguidos', async () => {
    const ids = await Promise.all(
      ['A', 'B', 'C', 'D', 'E', 'F'].map((name, i) =>
        i % 2 ? createReport(form(name), TECH2, 'CP', tech2) : createReport(form(name), TECH, 'CP', tech)
      )
    );
    const nums = await Promise.all(
      ids.map(async (id) => (await getDoc(doc(admin, 'reports', id))).data()!.reportNumber as string)
    );
    const seq = nums.map((n) => Number(n.split('-')[2])).sort((a, b) => a - b);
    assert.deepEqual(seq, [2, 3, 4, 5, 6, 7]);
  });

  await test('Reporte con 4 fotos cabe en el límite de Firestore', async () => {
    const photo = 'data:image/jpeg;base64,' + Buffer.alloc(110_000, 7).toString('base64');
    const id = await createReport(form('Fotos', [photo, photo, photo, photo]), TECH, 'CP', tech);
    const data = (await getDoc(doc(tech, 'reports', id))).data()!;
    assert.equal(data.photos.length, 4);
  });

  await test('Sin sesión no se leen reportes', () => assertFails(getDocs(collection(anon, 'reports'))));

  await test('Técnico no ve reportes de otro técnico', () =>
    assertFails(getDocs(query(collection(tech2, 'reports'), where('technicianId', '==', TECH))))
  );

  await test('Técnico no puede cambiar el número', () =>
    assertFails(updateDoc(doc(tech, 'reports', first), { reportNumber: 'CP-2026-9999' }))
  );

  await test('Técnico sí puede editar su borrador', () =>
    assertSucceeds(updateDoc(doc(tech, 'reports', first), { observations: 'editado' }))
  );

  await test('No se puede crear un reporte sin número', () =>
    assertFails(setDoc(doc(collection(tech, 'reports')), { technicianId: TECH, status: 'draft' }))
  );

  await test('El contador no puede retroceder', () =>
    assertFails(setDoc(doc(tech, 'counters', 'reports'), { year: new Date().getFullYear(), last: 1 }))
  );

  await test('El contador no puede saltar números', () =>
    assertFails(setDoc(doc(tech, 'counters', 'reports'), { year: new Date().getFullYear(), last: 500 }))
  );

  await test('Técnico no puede cambiar los datos de la empresa', () =>
    assertFails(setDoc(doc(tech, 'settings', 'company'), { name: 'Otra' }))
  );

  await test('Admin guarda los datos de la empresa y el técnico los lee', async () => {
    await assertSucceeds(
      setDoc(doc(admin, 'settings', 'company'), {
        name: 'Empresa Demo',
        ruc: '0990000000001',
        address: 'Guayaquil',
        phone: '',
        email: '',
        license: '',
        logo: '',
        reportPrefix: 'CP',
      })
    );
    await assertSucceeds(getDoc(doc(tech, 'settings', 'company')));
  });

  await test('Reporte firmado: nadie lo edita, solo el admin lo borra', async () => {
    await updateDoc(doc(tech, 'reports', first), {
      status: 'signed',
      technicianSignature: 'data:image/png;base64,AAAA',
      clientSignature: 'data:image/png;base64,BBBB',
    });
    await assertFails(updateDoc(doc(tech, 'reports', first), { observations: 'x' }));
    await assertFails(updateDoc(doc(admin, 'reports', first), { observations: 'x' }));
    await assertFails(deleteDoc(doc(tech, 'reports', first)));
    await assertSucceeds(deleteDoc(doc(admin, 'reports', first)));
  });

  await test('El PDF lleva número, empresa, registro sanitario y escapa el HTML', async () => {
    const id = await createReport(form('PDF'), TECH, 'CP', tech);
    const report = { id, ...(await getDoc(doc(tech, 'reports', id))).data() } as any;
    const company = (await getDoc(doc(tech, 'settings', 'company'))).data() as any;
    const html = generarPlantillaHTML(report, company);
    assert.ok(html.includes(report.reportNumber));
    assert.ok(html.includes('Empresa Demo'));
    assert.ok(html.includes('REG-123') && html.includes('L77') && html.includes('200 g'));
    assert.ok(html.includes('&lt;b&gt;alto'), 'el HTML del usuario debe ir escapado');
    assert.ok(!html.includes('<b>alto'));
  });

  await env.cleanup();
  console.log(`\n${passed} pruebas pasaron${process.exitCode ? ', hubo fallas' : ''}`);
})();
