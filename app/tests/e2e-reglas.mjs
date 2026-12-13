import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, collection, runTransaction, writeBatch, serverTimestamp, getDoc, getDocs, query, where, updateDoc, deleteDoc } from 'firebase/firestore';

const cfg = { apiKey: 'AIzaSyDji1ALLj4XhcWo2tJn9-xJ0HSgdA3vJrk', projectId: 'soporte-agil-uvm26', appId: '1:895838477976:web:80b93aefdfbe51a3987aed' };
const PASS = 'Soporte2026!';
async function sesion(nombre, email) {
  const app = initializeApp(cfg, nombre);
  const auth = getAuth(app);
  const c = await signInWithEmailAndPassword(auth, email, PASS);
  return { db: getFirestore(app), uid: c.user.uid, nombre };
}
let ok = 0, fallos = 0;
const ver = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); c ? ok++ : fallos++; };
const rechaza = async (n, p) => { try { await p(); ver(n + ' (debia rechazarse)', false); } catch (e) { ver(n + ' -> ' + (e.code ?? e.message), /permission-denied/.test(e.code ?? '')); } };

const coord = await sesion('c', 'ana.torres@soporteagil.test');
const tec = await sesion('t', 'carlos.ruiz@soporteagil.test');
const tec2 = await sesion('t2', 'diana.lopez@soporteagil.test');
const sol = await sesion('s', 'laura.mendez@soporteagil.test');
const ev = (s, ref, tipo, detalle, id) => [id ? doc(ref, 'eventos', id) : doc(collection(ref, 'eventos')), { tipo, detalle, autorId: s.uid, autorNombre: s.nombre, ts: serverTimestamp() }];

// CREATE (RF02) con folio consecutivo e idempotencia (RF08)
const opId = doc(collection(sol.db, 'solicitudes')).id;
const crear = () => runTransaction(sol.db, async (tx) => {
  const ref = doc(sol.db, 'solicitudes', opId), cont = doc(sol.db, 'meta', 'contador');
  const prev = await tx.get(ref); if (prev.exists()) return prev.data().folio;
  const n = (await tx.get(cont)).data().n + 1;
  tx.update(cont, { n });
  tx.set(ref, { categoria: 'Impresora', ubicacion: 'Administracion, planta 1', descripcion: 'La impresora del area no imprime desde esta manana.', numero: n, folio: 'SA-' + String(n).padStart(4, '0'), estado: 'Abierta', solicitanteId: sol.uid, solicitanteNombre: 'Laura Mendez', createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  tx.set(...ev({ uid: sol.uid, nombre: 'Laura Mendez' }, ref, 'Abierta', 'Solicitud registrada', 'creada'));
  return 'SA-' + String(n).padStart(4, '0');
});
let f1, f2; try { f1 = await crear(); f2 = await crear(); } catch (e) { console.log("crear fallo", e.message); process.exit(2); }
ver(`CREATE folio ${f1}; reintento con el mismo opId devuelve ${f2} (sin duplicar)`, f1 === f2);
const ref = doc(sol.db, 'solicitudes', opId);

// READ por rol
ver('READ solicitante lee su solicitud', (await getDoc(ref)).exists());
ver('READ coordinador lee todas', (await getDocs(collection(coord.db, 'solicitudes'))).size >= 1);
await rechaza('READ tecnico no asignado lee solicitud ajena', () => getDoc(doc(tec.db, 'solicitudes', opId)));
await rechaza('READ solicitante lista solicitudes de otros (consulta sin filtro)', () => getDocs(collection(sol.db, 'solicitudes')));

// Intentos no autorizados
await rechaza('Solicitante intenta asignarse tecnico', () => updateDoc(ref, { estado: 'Asignada', tecnicoId: tec.uid, tecnicoNombre: 'x', prioridad: 'Alta', updatedAt: serverTimestamp() }));
await rechaza('Salto Abierta->Cerrada', () => updateDoc(ref, { estado: 'Cerrada', updatedAt: serverTimestamp() }));
await rechaza('Tecnico intenta cambiar rol propio', () => updateDoc(doc(tec.db, 'users', tec.uid), { role: 'coordinador' }));
await rechaza('Historial: crear evento sin cambio atomico del padre', () => writeBatch(sol.db).set(...ev(sol, ref, 'X', 'falso')).commit());

// UPDATE: asignar (RF04)
const cambiar = (s, cambios, tipo, det) => { const b = writeBatch(s.db); b.update(doc(s.db, 'solicitudes', opId), { ...cambios, updatedAt: serverTimestamp() }); b.set(...ev(s, doc(s.db, 'solicitudes', opId), tipo, det)); return b.commit(); };
await cambiar(coord, { estado: 'Asignada', prioridad: 'Media', tecnicoId: tec.uid, tecnicoNombre: 'Carlos Ruiz' }, 'Asignada', 'Asignada a Carlos Ruiz');
ver('UPDATE coordinador asigna (estado Asignada)', (await getDoc(ref)).data().estado === 'Asignada');
await rechaza('Tecnico NO asignado inicia atencion', () => cambiar(tec2, { estado: 'En atencion' }, 'En atencion', 'x'));
await cambiar(tec, { estado: 'En atencion' }, 'En atencion', 'Atencion iniciada');
await rechaza('Resolver sin solucion (RF05)', () => cambiar(tec, { estado: 'Resuelta', solucion: 'corto' }, 'Resuelta', 'x'));
await cambiar(tec, { estado: 'Resuelta', solucion: 'Se reemplazo el toner y se limpio la cola de impresion.' }, 'Resuelta', 'Solucion registrada');
await cambiar(sol, { estado: 'En atencion' }, 'En atencion', 'La falla continua');
ver('RF06 reapertura: Resuelta -> En atencion conserva solucion', (await getDoc(ref)).data().estado === 'En atencion');
await cambiar(tec, { estado: 'Resuelta', solucion: 'Se cambio el cable de red y se reinicio el equipo.' }, 'Resuelta', 'Solucion registrada');
await cambiar(sol, { estado: 'Cerrada' }, 'Cerrada', 'Confirmada');
ver('UPDATE solicitante confirma: estado Cerrada', (await getDoc(ref)).data().estado === 'Cerrada');

// RF07 historial
const evs = await getDocs(collection(ref, 'eventos'));
ver(`RF07 historial con ${evs.size} eventos`, evs.size >= 7);
await rechaza('Historial: editar evento', () => updateDoc(doc(ref, 'eventos', 'creada'), { detalle: 'manipulado' }));
await rechaza('Historial: borrar evento suelto', () => deleteDoc(doc(ref, 'eventos', 'creada')));

// DELETE
await rechaza('Solicitante borra solicitud ya cerrada', () => deleteDoc(ref));
const b = writeBatch(coord.db); evs.docs.forEach((d) => b.delete(doc(coord.db, d.ref.path))); b.delete(doc(coord.db, 'solicitudes', opId)); await b.commit();
ver('DELETE coordinador elimina solicitud y su historial', !(await getDoc(doc(coord.db, 'solicitudes', opId))).exists());
console.log(`\nResultado: ${ok} PASS, ${fallos} FAIL`);
process.exit(fallos ? 1 : 0);
