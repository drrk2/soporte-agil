# Soporte Ágil

App móvil (Expo / React Native + TypeScript) para gestionar solicitudes de soporte técnico. Nube: Firebase (Authentication + Cloud Firestore). Proyecto integrador, etapa 3.

## Probar la app
- **iPhone / Android con Expo Go:** `cd app && npm install && npx expo start` y escanear el QR.
- **Android:** instalar el APK de la sección *Releases*.
- Cuentas de prueba (contraseña `Soporte2026!`): `ana.torres@soporteagil.test` (coordinador), `carlos.ruiz@soporteagil.test` y `diana.lopez@soporteagil.test` (técnicos), `laura.mendez@soporteagil.test` (solicitante).

## Estructura
- `app/` aplicación. `firestore.rules` reglas de seguridad. `app/tests/e2e-reglas.mjs` pruebas de CRUD y permisos contra Firestore. `scripts/seed.mjs` cuentas demo.
- `npm run` en `app/`; pruebas: `cd app && node tests/e2e-reglas.mjs`.
