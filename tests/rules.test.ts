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
const OTHER = 'other-1'; // técnico de otra empresa
const C = 'c1';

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
    const user = (role: string, companyId = C) => ({ role, companyId, name: role, active: true });
    await setDoc(doc(db, 'users', ADMIN), user('admin'));
    await setDoc(doc(db, 'users', TECH), user('technician'));
    await setDoc(doc(db, 'users', TECH2), user('technician'));
    await setDoc(doc(db, 'users', OTHER), user('technician', 'c2'));
    await setDoc(doc(db, 'companies', C), { name: 'Empresa Demo', ownerUid: 'owner-x', reportPrefix: 'CP' });
  });

  const tech = env.authenticatedContext(TECH).firestore() as any;
  const tech2 = env.authenticatedContext(TECH2).firestore() as any;
  const admin = env.authenticatedContext(ADMIN).firestore() as any;
  const anon = env.unauthenticatedContext().firestore() as any;
  const other = env.authenticatedContext(OTHER).firestore() as any;
  const R = (db: any, id: string) => doc(db, 'companies', C, 'reports', id);
  const reports = (db: any) => collection(db, 'companies', C, 'reports');
  const counter = (db: any) => doc(db, 'companies', C, 'counters', 'reports');

  let first = '';

  await test('El primer reporte del año es CP-AAAA-0001', async () => {
    first = await createReport(form('Primero'), TECH, 'CP', C, tech);
    const n = (await getDoc(R(tech, first))).data()!.reportNumber;
    assert.equal(n, `CP-${new Date().getFullYear()}-0001`);
  });

  await test('Varios técnicos guardando a la vez reciben números distintos y seguidos', async () => {
    const ids = await Promise.all(
      ['A', 'B', 'C', 'D', 'E', 'F'].map((name, i) =>
        i % 2 ? createReport(form(name), TECH2, 'CP', C, tech2) : createReport(form(name), TECH, 'CP', C, tech)
      )
    );
    const nums = await Promise.all(
      ids.map(async (id) => (await getDoc(R(admin, id))).data()!.reportNumber as string)
    );
    const seq = nums.map((n) => Number(n.split('-')[2])).sort((a, b) => a - b);
    assert.deepEqual(seq, [2, 3, 4, 5, 6, 7]);
  });

  await test('Reporte con 4 fotos cabe en el límite de Firestore', async () => {
    const photo = 'data:image/jpeg;base64,' + Buffer.alloc(110_000, 7).toString('base64');
    const id = await createReport(form('Fotos', [photo, photo, photo, photo]), TECH, 'CP', C, tech);
    const data = (await getDoc(R(tech, id))).data()!;
    assert.equal(data.photos.length, 4);
  });

  await test('Sin sesión no se leen reportes', () => assertFails(getDocs(reports(anon))));

  await test('Un técnico de otra empresa no ve ni crea reportes aquí', async () => {
    await assertFails(getDoc(R(other, first)));
    await assertFails(createReport(form('Intruso'), OTHER, 'CP', C, other));
  });

  await test('El admin ve todos los reportes de su empresa', () => assertSucceeds(getDocs(reports(admin))));

  await test('Un técnico no puede listar todos los reportes', () => assertFails(getDocs(reports(tech))));

  await test('Técnico no ve reportes de otro técnico', () =>
    assertFails(getDocs(query(reports(tech2), where('technicianId', '==', TECH))))
  );

  await test('Técnico no puede cambiar el número', () =>
    assertFails(updateDoc(R(tech, first), { reportNumber: 'CP-2026-9999' }))
  );

  await test('Técnico sí puede editar su borrador', () =>
    assertSucceeds(updateDoc(R(tech, first), { observations: 'editado' }))
  );

  await test('No se puede crear un reporte sin número', () =>
    assertFails(setDoc(doc(reports(tech)), { technicianId: TECH, status: 'draft' }))
  );

  await test('No se puede inventar un número sin pasar por el contador', () =>
    assertFails(
      setDoc(doc(reports(tech)), {
        technicianId: TECH,
        status: 'draft',
        reportNumber: `CP-${new Date().getFullYear()}-0500`,
      })
    )
  );

  await test('El contador no puede retroceder', () =>
    assertFails(setDoc(counter(tech), { year: new Date().getFullYear(), last: 1 }))
  );

  await test('El contador no puede saltar números', () =>
    assertFails(setDoc(counter(tech), { year: new Date().getFullYear(), last: 500 }))
  );

  await test('Técnico no puede cambiar los datos de la empresa', () =>
    assertFails(updateDoc(doc(tech, 'companies', C), { name: 'Otra' }))
  );

  await test('Admin guarda los datos de la empresa y el técnico los lee', async () => {
    await assertSucceeds(
      updateDoc(doc(admin, 'companies', C), {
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
    await assertSucceeds(getDoc(doc(tech, 'companies', C)));
  });

  await test('Reporte firmado: nadie lo edita, solo el admin lo borra', async () => {
    await updateDoc(R(tech, first), {
      status: 'signed',
      technicianSignature: 'data:image/png;base64,AAAA',
      clientSignature: 'data:image/png;base64,BBBB',
    });
    await assertFails(updateDoc(R(tech, first), { observations: 'x' }));
    await assertFails(updateDoc(R(admin, first), { observations: 'x' }));
    await assertFails(deleteDoc(R(tech, first)));
    await assertSucceeds(deleteDoc(R(admin, first)));
  });

  await test('El PDF lleva número, empresa, registro sanitario y escapa el HTML', async () => {
    const id = await createReport(form('PDF'), TECH, 'CP', C, tech);
    const report = { id, ...(await getDoc(R(tech, id))).data() } as any;
    const company = (await getDoc(doc(tech, 'companies', C))).data() as any;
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
