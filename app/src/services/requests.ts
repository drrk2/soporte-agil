import {
  collection, doc, getDocs, onSnapshot, orderBy, query, runTransaction, serverTimestamp,
  updateDoc, where, writeBatch, type Query,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Evento, Perfil, Prioridad, Solicitud } from '../types';

const col = collection(db, 'solicitudes');
const folioDe = (n: number) => `SA-${String(n).padStart(4, '0')}`;
const toSol = (d: { id: string; data: () => Record<string, unknown> }) => ({ id: d.id, ...d.data() }) as Solicitud;

export interface DatosReporte { categoria: string; ubicacion: string; descripcion: string }

/** Id unico de operacion (RF08): evita duplicados si el envio se reintenta. */
export function nuevaOperacion(): string {
  return doc(col).id;
}

// ---------- CREATE ----------
export async function crearSolicitud(opId: string, autor: Perfil, datos: DatosReporte): Promise<string> {
  const ref = doc(col, opId);
  const contador = doc(db, 'meta', 'contador');
  return runTransaction(db, async (tx) => {
    const previa = await tx.get(ref);
    if (previa.exists()) return (previa.data() as Solicitud).folio; // reintento: no duplica
    const c = await tx.get(contador);
    const n = ((c.data()?.n as number) ?? 0) + 1;
    const folio = folioDe(n);
    tx.update(contador, { n });
    tx.set(ref, {
      ...datos, numero: n, folio, estado: 'Abierta',
      solicitanteId: autor.uid, solicitanteNombre: autor.name,
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    tx.set(doc(ref, 'eventos', 'creada'), {
      tipo: 'Abierta', detalle: 'Solicitud registrada', autorId: autor.uid, autorNombre: autor.name, ts: serverTimestamp(),
    });
    return folio;
  });
}

// ---------- READ ----------
export function consultaPara(p: Perfil): Query {
  if (p.role === 'coordinador') return query(col, orderBy('numero', 'desc'));
  if (p.role === 'tecnico') return query(col, where('tecnicoId', '==', p.uid));
  return query(col, where('solicitanteId', '==', p.uid));
}

export function escucharSolicitudes(p: Perfil, cb: (l: Solicitud[]) => void, err: (e: unknown) => void) {
  return onSnapshot(consultaPara(p), (s) => {
    cb(s.docs.map(toSol).sort((a, b) => b.numero - a.numero));
  }, err);
}

export function escucharSolicitud(id: string, cb: (s: Solicitud | null) => void, err: (e: unknown) => void) {
  return onSnapshot(doc(col, id), (s) => cb(s.exists() ? toSol(s) : null), err);
}

export function escucharEventos(id: string, cb: (e: Evento[]) => void, err: (e: unknown) => void) {
  return onSnapshot(query(collection(doc(col, id), 'eventos'), orderBy('ts', 'desc')), (s) =>
    cb(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Evento)), err);
}

export async function listarTecnicos(): Promise<Perfil[]> {
  const s = await getDocs(query(collection(db, 'users'), where('role', '==', 'tecnico'), where('active', '==', true)));
  return s.docs.map((d) => ({ uid: d.id, ...d.data() }) as Perfil);
}

export async function listarUsuarios(): Promise<Perfil[]> {
  const s = await getDocs(collection(db, 'users'));
  return s.docs.map((d) => ({ uid: d.id, ...d.data() }) as Perfil).sort((a, b) => a.name.localeCompare(b.name));
}

// ---------- UPDATE (cada cambio y su evento van en un solo lote atomico) ----------
async function cambiar(id: string, autor: Perfil, cambios: Record<string, unknown>, tipo: string, detalle: string) {
  const ref = doc(col, id);
  const b = writeBatch(db);
  b.update(ref, { ...cambios, updatedAt: serverTimestamp() });
  b.set(doc(collection(ref, 'eventos')), {
    tipo, detalle, autorId: autor.uid, autorNombre: autor.name, ts: serverTimestamp(),
  });
  await b.commit();
}

export const asignar = (id: string, autor: Perfil, prioridad: Prioridad, tec: Perfil, anterior?: string) =>
  cambiar(id, autor,
    { estado: 'Asignada', prioridad, tecnicoId: tec.uid, tecnicoNombre: tec.name },
    'Asignada', `Asignada a ${tec.name} con prioridad ${prioridad}${anterior ? ` (antes: ${anterior})` : ''}`);

export const iniciarAtencion = (id: string, autor: Perfil) =>
  cambiar(id, autor, { estado: 'En atencion' }, 'En atencion', 'Atencion iniciada');

export const resolver = (id: string, autor: Perfil, solucion: string) =>
  cambiar(id, autor, { estado: 'Resuelta', solucion }, 'Resuelta', 'Solucion registrada');

export const confirmar = (id: string, autor: Perfil) =>
  cambiar(id, autor, { estado: 'Cerrada' }, 'Cerrada', 'Solucion confirmada por el solicitante');

export const reabrir = (id: string, autor: Perfil) =>
  cambiar(id, autor, { estado: 'En atencion' }, 'En atencion', 'El solicitante indica que la falla continua');

export const editarReporte = (id: string, autor: Perfil, datos: DatosReporte) =>
  cambiar(id, autor, { ...datos }, 'Abierta', 'Reporte corregido por el solicitante');

export const cambiarRol = (uid: string, role: Perfil['role'], active: boolean) =>
  updateDoc(doc(db, 'users', uid), { role, active });

// ---------- DELETE ----------
export async function borrarSolicitud(id: string) {
  const ref = doc(col, id);
  const ev = await getDocs(collection(ref, 'eventos'));
  const b = writeBatch(db);
  ev.docs.forEach((d) => b.delete(d.ref));
  b.delete(ref);
  await b.commit();
}
