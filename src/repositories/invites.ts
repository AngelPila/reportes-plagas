/**
 * Invitaciones: el admin genera un código para un correo; la persona crea su
 * cuenta con ese correo y escribe el código para sumarse a la empresa.
 * (Sin Cloud Functions no se pueden crear cuentas para otros desde la app.)
 */
import { doc, getDoc, setDoc, deleteDoc, writeBatch, where } from 'firebase/firestore';
import { Invite, Role } from '../domain/model';
import { Db, defaultDb, now, watchQuery } from './base';

// Sin letras que se confunden (0/O, 1/I/L)
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const randomCode = (length = 8) => {
  const bytes = new Uint8Array(length);
  (globalThis.crypto?.getRandomValues
    ? globalThis.crypto.getRandomValues(bytes)
    : bytes.forEach((_, i) => (bytes[i] = Math.floor(Math.random() * 256))));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
};

export const normalizeCode = (code: string) => code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();

export const createInvite = async (
  params: { companyId: string; companyName: string; email: string; role: Exclude<Role, 'owner'>; createdBy: string },
  db: Db = defaultDb()
): Promise<string> => {
  const code = randomCode();
  const invite: Invite = {
    code,
    companyId: params.companyId,
    companyName: params.companyName,
    email: params.email.trim().toLowerCase(),
    role: params.role,
    createdBy: params.createdBy,
    createdAt: now(),
    usedBy: null,
    usedAt: null,
  };
  await setDoc(doc(db, 'invites', code), invite);
  return code;
};

export const getInvite = async (code: string, db: Db = defaultDb()): Promise<Invite | null> => {
  const snap = await getDoc(doc(db, 'invites', normalizeCode(code)));
  return snap.exists() ? (snap.data() as Invite) : null;
};

/** Usa el código: marca la invitación y suma al usuario a la empresa */
export const redeemInvite = async (code: string, uid: string, db: Db = defaultDb()) => {
  const c = normalizeCode(code);
  const invite = await getInvite(c, db);
  if (!invite) throw new Error('Ese código no existe. Revísalo con tu administrador.');
  if (invite.usedBy) throw new Error('Ese código ya fue usado.');

  const ts = now();
  const batch = writeBatch(db);
  batch.update(doc(db, 'invites', c), { usedBy: uid, usedAt: ts });
  batch.update(doc(db, 'users', uid), {
    companyId: invite.companyId,
    role: invite.role,
    inviteCode: c,
    updatedAt: ts,
  });
  await batch.commit();
  return invite;
};

export const watchCompanyInvites = (
  companyId: string,
  onData: (list: Invite[]) => void,
  onError?: (e: Error) => void,
  db: Db = defaultDb()
) =>
  watchQuery<Invite & { id: string }>(
    db,
    ['invites'],
    [where('companyId', '==', companyId)],
    (list) => onData(list.filter((i) => !i.usedBy).sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
    onError
  );

export const deleteInvite = (code: string, db: Db = defaultDb()) => deleteDoc(doc(db, 'invites', code));
