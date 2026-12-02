/**
 * Pruebas de la base multiempresa contra el emulador de Firestore.
 * Usa los repositorios reales de la app (src/repositories).
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, collection, query, where } from 'firebase/firestore';
import { ensureUser, setUserActive, setUserRole } from '../src/repositories/users';
import { createCompany, EMPTY_COMPANY, updateCompany } from '../src/repositories/companies';
import { createInvite, redeemInvite, getInvite } from '../src/repositories/invites';
import { createClient, EMPTY_CLIENT } from '../src/repositories/clients';
import { createSite, emptySite, updateSite } from '../src/repositories/sites';
import { createStations, updateStation } from '../src/repositories/stations';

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
    firestore: { rules: fs.readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8180 },
  });
  await env.clearFirestore();

  const ctx = (uid: string, email: string) =>
    env.authenticatedContext(uid, { email }).firestore() as any;

  const ownerA = ctx('owner-a', 'duena@fumiga-a.ec');
  const ownerB = ctx('owner-b', 'jefe@fumiga-b.ec');
  const tech = ctx('tech-a', 'carlos@gmail.com');
  const stranger = ctx('stranger', 'otro@gmail.com');

  let A = '', B = '', clientId = '', siteId = '', code = '';

  await test('Una cuenta nueva crea su perfil sin empresa', async () => {
    for (const [db, uid, email] of [
      [ownerA, 'owner-a', 'duena@fumiga-a.ec'],
      [ownerB, 'owner-b', 'jefe@fumiga-b.ec'],
      [tech, 'tech-a', 'carlos@gmail.com'],
      [stranger, 'stranger', 'otro@gmail.com'],
    ] as const) {
      await ensureUser(uid, email, '', db);
    }
  });

  await test('Nadie puede crear su perfil ya como admin', () =>
    assertFails(setDoc(doc(ctx('x', 'x@x.ec'), 'users', 'x'), {
      email: 'x@x.ec', name: 'X', companyId: 'cualquiera', role: 'admin', active: true,
    }))
  );

  await test('Fundar empresa deja al usuario como dueño', async () => {
    A = await createCompany('owner-a', { ...EMPTY_COMPANY, name: 'Fumigaciones A' }, ownerA);
    B = await createCompany('owner-b', { ...EMPTY_COMPANY, name: 'Plagas B' }, ownerB);
    const me = (await getDoc(doc(ownerA, 'users', 'owner-a'))).data()!;
    assert.equal(me.companyId, A);
    assert.equal(me.role, 'owner');
  });

  await test('Un dueño no puede fundar una segunda empresa', () =>
    assertFails(createCompany('owner-a', { ...EMPTY_COMPANY, name: 'Otra' }, ownerA))
  );

  await test('Nadie puede fundar una empresa a nombre de otro', () =>
    assertFails(createCompany('stranger', { ...EMPTY_COMPANY, name: 'Trampa' }, tech))
  );

  await test('El dueño registra cliente, local y estaciones (E-001…E-005)', async () => {
    clientId = await createClient(A, { ...EMPTY_CLIENT, name: 'Restaurante El Manglar', taxId: '0991234567001' }, ownerA);
    siteId = await createSite(A, { ...emptySite(clientId), name: 'Matriz Urdesa', address: 'Urdesa' }, ownerA);
    await createStations(A, { clientId, siteId, type: 'bait_station', zone: 'perimeter', location: 'Puerta norte', count: 3 }, ownerA);
    await createStations(A, { clientId, siteId, type: 'glue_board', zone: 'production', location: 'Cocina', count: 2 }, ownerA);
    const snap = await getDocs(query(collection(ownerA, 'companies', A, 'stations'), where('siteId', '==', siteId)));
    assert.deepEqual(snap.docs.map((d) => d.data().code).sort(), ['E-001', 'E-002', 'E-003', 'E-004', 'E-005']);
  });

  await test('Dos altas de estaciones al mismo tiempo no repiten códigos', async () => {
    await Promise.all([
      createStations(A, { clientId, siteId, type: 'light_trap', zone: 'storage', location: 'Bodega', count: 3 }, ownerA),
      createStations(A, { clientId, siteId, type: 'light_trap', zone: 'storage', location: 'Bodega', count: 3 }, ownerA),
    ]);
    const snap = await getDocs(query(collection(ownerA, 'companies', A, 'stations'), where('siteId', '==', siteId)));
    const codes = snap.docs.map((d) => d.data().code);
    assert.equal(new Set(codes).size, 11);
    assert.equal(codes.length, 11);
  });

  await test('El contador de estaciones no puede retroceder', () =>
    assertFails(updateDoc(doc(ownerA, 'companies', A, 'sites', siteId), { lastStationNumber: 1 }))
  );

  await test('El código de una estación no se puede cambiar', async () => {
    const st = await getDocs(query(collection(ownerA, 'companies', A, 'stations'), where('siteId', '==', siteId)));
    await assertFails(updateDoc(st.docs[0].ref, { code: 'E-999' }));
    await assertSucceeds(updateStation(A, st.docs[0].id, { location: 'Movida a puerta sur' }, ownerA));
  });

  await test('Una empresa no ve ni toca los datos de otra', async () => {
    await assertFails(getDocs(collection(ownerB, 'companies', A, 'clients')));
    await assertFails(getDoc(doc(ownerB, 'companies', A)));
    await assertFails(createSite(A, { ...emptySite(clientId), name: 'Intruso' }, ownerB));
    await assertFails(createClient(A, { ...EMPTY_CLIENT, name: 'Intruso' }, ownerB));
  });

  await test('Alguien sin empresa no ve nada', () =>
    assertFails(getDocs(collection(stranger, 'companies', A, 'clients')))
  );

  await test('Invitación: el técnico se suma con su código', async () => {
    code = await createInvite({ companyId: A, companyName: 'Fumigaciones A', email: 'Carlos@Gmail.com', role: 'technician', createdBy: 'owner-a' }, ownerA);
    await redeemInvite(code, 'tech-a', tech);
    const me = (await getDoc(doc(tech, 'users', 'tech-a'))).data()!;
    assert.equal(me.companyId, A);
    assert.equal(me.role, 'technician');
  });

  await test('Otra persona no puede ver ni usar una invitación ajena', async () => {
    const other = await createInvite({ companyId: A, companyName: 'Fumigaciones A', email: 'ana@gmail.com', role: 'admin', createdBy: 'owner-a' }, ownerA);
    await assertFails(getInvite(other, stranger));
    await assertFails(redeemInvite(other, 'stranger', stranger));
  });

  await test('Un código usado no sirve de nuevo (ni saltándose la app)', async () => {
    await assert.rejects(redeemInvite(code, 'tech-a', tech), /ya fue usado/);
    // Escritura directa, como haría alguien que modifica la app
    await assertFails(updateDoc(doc(tech, 'invites', code), { usedBy: 'tech-a', usedAt: 'x' }));
  });

  await test('El técnico lee clientes, locales y estaciones de su empresa', async () => {
    await assertSucceeds(getDocs(collection(tech, 'companies', A, 'clients')));
    await assertSucceeds(getDocs(query(collection(tech, 'companies', A, 'sites'), where('clientId', '==', clientId))));
    await assertSucceeds(getDocs(query(collection(tech, 'companies', A, 'stations'), where('siteId', '==', siteId))));
  });

  await test('El técnico no administra clientes, locales, estaciones ni la empresa', async () => {
    await assertFails(createClient(A, { ...EMPTY_CLIENT, name: 'X' }, tech));
    await assertFails(createSite(A, { ...emptySite(clientId), name: 'X' }, tech));
    await assertFails(createStations(A, { clientId, siteId, type: 'other', zone: 'other', location: '', count: 1 }, tech));
    await assertFails(updateCompany(A, { name: 'Hackeada' }, tech));
    await assertFails(updateSite(A, siteId, { name: 'X' }, tech));
  });

  await test('El técnico sí agrega productos al catálogo', () =>
    assertSucceeds(setDoc(doc(collection(tech, 'companies', A, 'products')), { name: 'Klerat', usageCount: 1 }))
  );

  await test('El técnico no puede darse rol de admin ni cambiarse de empresa', async () => {
    await assertFails(updateDoc(doc(tech, 'users', 'tech-a'), { role: 'admin' }));
    await assertFails(updateDoc(doc(tech, 'users', 'tech-a'), { companyId: B }));
  });

  await test('El dueño puede ascender al técnico, pero nadie puede hacerlo dueño', async () => {
    await assertSucceeds(setUserRole('tech-a', 'admin', ownerA));
    await assertFails(updateDoc(doc(ownerA, 'users', 'tech-a'), { role: 'owner' }));
    await assertSucceeds(setUserRole('tech-a', 'technician', ownerA));
  });

  await test('Un admin no puede tocar al dueño', async () => {
    await setUserRole('tech-a', 'admin', ownerA);
    await assertFails(setUserActive('owner-a', false, tech));
    await setUserRole('tech-a', 'technician', ownerA);
  });

  await test('Un técnico desactivado deja de ver los datos', async () => {
    await setUserActive('tech-a', false, ownerA);
    await assertFails(getDocs(collection(tech, 'companies', A, 'clients')));
    await setUserActive('tech-a', true, ownerA);
    await assertSucceeds(getDocs(collection(tech, 'companies', A, 'clients')));
  });

  await test('El dueño ve a su equipo; la otra empresa no', async () => {
    await assertSucceeds(getDocs(query(collection(ownerA, 'users'), where('companyId', '==', A))));
    await assertFails(getDocs(query(collection(ownerB, 'users'), where('companyId', '==', A))));
  });

  await env.cleanup();
  console.log(`\n${passed} pruebas pasaron${process.exitCode ? ', hubo fallas' : ''}`);
})();
