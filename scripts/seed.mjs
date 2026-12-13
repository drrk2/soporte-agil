// Carga cuentas demo y el contador de folios. Requiere reglas temporales abiertas (ver README).
const API_KEY = 'AIzaSyDji1ALLj4XhcWo2tJn9-xJ0HSgdA3vJrk'; // clave publica del cliente web
const PROJECT = 'soporte-agil-uvm26';
const PASS = 'Soporte2026!';
const USERS = [
  { name: 'Ana Torres', email: 'ana.torres@soporteagil.test', role: 'coordinador' },
  { name: 'Carlos Ruiz', email: 'carlos.ruiz@soporteagil.test', role: 'tecnico' },
  { name: 'Diana Lopez', email: 'diana.lopez@soporteagil.test', role: 'tecnico' },
  { name: 'Laura Mendez', email: 'laura.mendez@soporteagil.test', role: 'solicitante' },
];
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

async function signUp(email) {
  let r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: PASS, returnSecureToken: true }),
  });
  let j = await r.json();
  if (j.error?.message === 'EMAIL_EXISTS') {
    r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password: PASS, returnSecureToken: true }),
    });
    j = await r.json();
  }
  if (!j.localId) throw new Error(JSON.stringify(j));
  return j;
}

async function put(path, fields, token) {
  const r = await fetch(`${FS}/${path}`, {
    method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error(`${path}: ${await r.text()}`);
}
const str = (v) => ({ stringValue: v });

let token;
for (const u of USERS) {
  const a = await signUp(u.email);
  token = a.idToken;
  await put(`users/${a.localId}`, { name: str(u.name), email: str(u.email), role: str(u.role), active: { booleanValue: true } }, a.idToken);
  console.log('ok', u.role, u.email);
}
await put('meta/contador', { n: { integerValue: '0' } }, token);
console.log('contador listo');
