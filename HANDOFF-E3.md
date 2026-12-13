# HANDOFF — Proyecto integrador etapa 3 (Soporte Ágil) · estado al 13-dic-2026

Documento de traspaso para continuar en otro chat. Léelo completo antes de tocar nada.
Autor/usuario: **Julio César Salazar Serrano** (iniciales JCSS). Entrega final: `A8_JCSS.pdf` (Actividad 8, "Proyecto integrador etapa 3").
Idioma de respuesta: español rioplatense con voseo (el usuario escribe en español). Artefactos técnicos (código, commits, identificadores) en inglés/ASCII; el informe PDF en español.

El usuario pidió: **"toma las decisiones correctas tú y sigue trabajando, acábate el 100%"**, sin pedirle decisiones. Está ocupado. Además pidió **una presentación de la app en Gentle Design** (pendiente). Dijo que **usará otro chat para la parte de seguridad (3.3)**.

---------------------------------------------------------------------------------------------------

## 1. Qué pide la tarea (consigna + rúbrica)

Estructura obligatoria del documento: **Portada** (universidad, asignatura, título, nombre(s) completo(s), ciudad y fecha) · **Introducción** · **Desarrollo** (puntos solicitados) · **Fuentes en APA 7** · texto **justificado, interlineado 1.5, Arial 11 o 12**. Sin faltas de ortografía. PDF nombrado `A8_JCSS.pdf`.

Desarrollo pedido:
- **3.1 Descripción de funcionalidad**: CRUD obligatorio (Agregar, Recuperar, Actualizar, Borrar) + servicio en la nube para persistencia (Firebase, Azure o MongoDB) + **diagrama** del flujo de estas operaciones.
- **3.2 Implementación**: configuración del entorno (según Unidad 3) con **capturas** del proceso de instalación/configuración.
- **3.3 Pruebas de seguridad**: **estáticas** (análisis del código) y **dinámicas** (app en ejecución) con **una herramienta de la Unidad 4**, con **capturas**.
- Productos: diagrama, capturas, **enlace al repositorio**, **archivo ejecutable (APK/IPA)**.

Rúbrica (máx. 10): (1) diagrama + pruebas de seguridad + flujo con capturas: 2 · (2) acceso a repo + APK con guía de verificación: 2 · (3) estructura/formato (portada, secciones, APA): 2 · (4) pruebas estáticas Y dinámicas con herramienta de Unidad 4 + capturas claras: 2 · (5) citas/referencias APA: 1 · (6) redacción/ortografía: 1.

Materiales de apoyo citados por la consigna (usar como referencias APA): Olivares, R. (2026) *Crea y publica tu app web gratis con Google AI Studio 2* (YouTube H-GyEVbmPyc); Grupo Babel (19 ago 2020) *Herramientas para pruebas de seguridad de aplicaciones* (G4HoSGUaF2Y); Testing Para Todos (11 ago 2020) *Cómo hacer TESTING de una APP* (miRs8XlZRcI); Argentesting (22 oct 2021) *Desarrollo seguro sobre aplicaciones móviles* (k5xOeh3WON4).

Etapas previas (PDF en `C:\Users\Cesar\Downloads\`): `Proyecto_integrador_E1_Soporte_Agil.pdf` (requisitos RF01-RF08, RNF01-RNF04, caso hipotético de empresa de 40 colaboradores), `Proyecto_integrador_E2_Soporte_Agil.pdf` (matriz de tecnología → Android nativo Kotlin; 10 pantallas P01-P10; navegación por rol; estados Abierta→Asignada→En atención→Resuelta→Cerrada) e `InstruccionesProyectoE3_IA26.pdf` (consigna). Portada de E2: "UNIVERSIDAD DEL VALLE DE MÉXICO", asignatura "Soluciones de programación móvil", "Soporte Ágil – Aplicación móvil para la gestión de solicitudes de soporte técnico", ciudad Guadalajara, Jalisco. E1 tenía 3 integrantes, E2 2 (Julio César Salazar Serrano y Nicolás Salas Guzmán); la consigna E3 sugiere trabajo **individual** → portada solo con Julio César Salazar Serrano. Fecha del sistema: 13 de diciembre de 2026.

---------------------------------------------------------------------------------------------------

## 2. Decisiones tomadas (y por qué) — deben reflejarse en el informe

| Decisión | Motivo |
|---|---|
| **Expo (React Native + TypeScript)** en vez de Kotlin nativo (E2) | Usuario trabaja en **Windows y tiene iPhone**: Expo Go permite probar en iPhone. Expo ya figuraba como alternativa en la matriz de E2. El informe debe incluir un apartado de "ajuste de tecnología" respecto a E2. |
| **Firebase** (Authentication + Cloud Firestore), plan Spark gratuito | Opción permitida por la consigna. |
| **Sin Cloud Functions** (E2 las proponía) | Requieren plan Blaze de pago. Las transiciones de estado e historial las valida **Firestore Security Rules** con escrituras atómicas por lote (`writeBatch`/`runTransaction`). |
| **IPA no se entrega** | Requiere cuenta Apple Developer de pago. El iPhone se usa con Expo Go para pruebas manuales; el entregable es el **APK**. |
| **"Google IA"** de la consigna | E1 dejó la IA fuera de alcance. No se inventó función de IA; se usa Firebase como servicio Google en la nube y se aclara en el informe (Google AI Studio aparece solo como material de apoyo). Si se quisiera, un extra opcional sería Gemini (no hecho; requeriría clave secreta). |
| **MobSF** como herramienta de pruebas de seguridad (estático + dinámico) | El usuario aceptó MobSF (no tengo el temario de la Unidad 4). Verificar si el usuario indica otra herramienta de la Unidad 4. |
| Cuentas: autoregistro solo como "solicitante"; el coordinador cambia roles/deshabilita en pestaña **Usuarios** | Sin Functions no hay forma de invitar con rol; las reglas fuerzan `role == 'solicitante'` al crear. |

---------------------------------------------------------------------------------------------------

## 3. Estado: HECHO

### Ubicación del proyecto (fuente de verdad)
`C:\Users\Cesar\Downloads\soporte-agil` (repo git; el usuario pidió trabajar ahí). Copia vieja en `C:\Users\Cesar\soporte-agil` (no borrar sin necesidad; puede divergir). **Espejo de compilación**: `C:\a` (ver §6).

Estructura: `app/` (Expo), `firestore.rules`, `firebase.json`, `.firebaserc`, `scripts/` (seed, build, endurecimiento), `app/tests/e2e-reglas.mjs`, `entregables/` (APK, MobSF, capturas, evidencias), `odd/tasks/soporte-agil-e3.md`, `README.md`, este archivo.

### Repo GitHub
`https://github.com/drrk2/soporte-agil` (público, rama `master`, cuenta `drrk2`). Último push: `9e02459`. Cambios posteriores (evidencias/, capturas/, este HANDOFF) **no están commiteados**. `git push` suele tardar mucho en esta máquina → correrlo con `bash_background`. `.gitignore` excluye `*.apk`, `*.keystore`, `keystore.properties`, `android/`, `node_modules`. **Falta publicar el APK como GitHub Release** (`gh release create v1.0 entregables/SoporteAgil-v1.0.apk ...`).

### Firebase (nube)
- Proyecto: **`soporte-agil-uvm26`** (nuevo; no se tocaron `autenbase-4dee7` ni `inclunet-38762` del usuario). Cuenta de la CLI: `cesarloboc2@gmail.com` (login hecho con `firebase login --no-localhost` + código; el código ya está gastado). App web id `1:895838477976:web:80b93aefdfbe51a3987aed`.
- Firestore `(default)` creado (nam5) y Auth con correo/contraseña habilitado vía `firebase deploy --only firestore,auth`.
- La apiKey web está en `app/src/firebase.ts` (es identificador público de Firebase, no secreto; MobSF la marca como "hardcoded secret" → falso positivo a documentar; protección real = reglas + (opcional) App Check / restricción de clave).
- Reglas: `firestore.rules` (desplegadas). Cubren RF01–RF07: usuarios, contador `meta/contador`, `solicitudes` (create/update por rol y transición, delete), `eventos` (historial solo se agrega junto con el cambio del padre: `getAfter(parent).updatedAt == request.time`; no update/delete salvo al borrar el padre). Regla añadida para idempotencia: `allow get: if active() && resource == null`.
- **Cuentas demo** (contraseña `Soporte2026!`): `ana.torres@soporteagil.test` (coordinador), `carlos.ruiz@…` y `diana.lopez@…` (técnicos), `laura.mendez@…` (solicitante). Cargadas con `scripts/seed.mjs` (requirió reglas temporales abiertas y luego restaurar las reales; ya restauradas). Si hay que reseedear: backup en `/tmp/firestore.rules.real` no persiste → usar la versión de git.

### App (Expo, `app/`)
Pantallas (`app/src/screens`): Login/registro, Lista (con búsqueda por folio, filtros, borrador "Pendiente de envío"), Nuevo reporte (borrador en AsyncStorage + `opId` idempotente), Detalle (acciones por rol/estado, historial), Asignar, Recibido, Panel (coordinador), Usuarios (coordinador), Perfil. Servicios: `src/services/auth.tsx`, `src/services/requests.ts`.
**CRUD**: C = `crearSolicitud` (transacción folio SA-000N + evento) y alta de usuario; R = `escucharSolicitudes/Solicitud/Eventos`, `listarTecnicos/Usuarios`; U = `asignar`, `iniciarAtencion`, `resolver`, `confirmar`, `reabrir`, `editarReporte`, `cambiarRol` (cada cambio + evento en un `writeBatch`); D = `borrarSolicitud` (solicitante si está Abierta; coordinador siempre; borra historial en el mismo lote).
`npx tsc --noEmit` limpio.

### Pruebas de reglas contra Firestore real (dinámicas sobre el backend)
`app/tests/e2e-reglas.mjs` → **19 PASS / 0 FAIL** (log en `entregables/evidencias/e2e-reglas.log`). Cubre CRUD completo, idempotencia (reintento con mismo opId = mismo folio), lecturas por rol, y rechazos: solicitante autoasignándose, salto Abierta→Cerrada, técnico cambiando su rol, evento sin cambio atómico, técnico no asignado, resolver sin solución, editar/borrar eventos, solicitante borrando solicitud cerrada. Ejecutar: `cd app && node tests/e2e-reglas.mjs` (usa 4 cuentas demo; deja la solicitud borrada al final; incrementa el contador de folios, ya va en SA-0005+).

### APK
- `entregables/SoporteAgil-v1.0.apk` — **final endurecido**, firmado con keystore propio de release (`C:\a\android\app\release.keystore`, credenciales en `C:\a\android\keystore.properties`, **no copiar a ningún lado ni commitear**), minSdk 26, allowBackup=false, sin permisos READ/WRITE_EXTERNAL_STORAGE ni SYSTEM_ALERT_WINDOW, R8 activado, ABIs arm64-v8a + x86_64. Package `mx.soporteagil.app`, versión 1.0.0, ~45 MB.
- `entregables/SoporteAgil-v1.0-inicial-firma-debug.apk` — primera compilación (firma debug) = la "antes" del análisis.
- Script de endurecimiento reproducible: `scripts/endurecer_android.py`. Copia de referencia del `build.gradle` de app: `scripts/android-app-build.gradle.reference`.

### MobSF (análisis estático) — HECHO
- Contenedor Docker `mobsf` (imagen `opensecurity/mobile-security-framework-mobsf:latest`, v4.7.2), puerto **8000**, API key local `soporteagil2026local` (`MOBSF_API_KEY`). Los escaneos viven en el contenedor (si se borra, se pierden; los reportes ya están guardados como archivos).
- Reportes: `entregables/mobsf/mobsf-static-report.{json,pdf}` (APK inicial, hash md5 `944cb359adb6df2ca0588335cf8d9b98`) y `mobsf-static-report-v2.{json,pdf}` (APK final, md5 `cfe422c20e215cf1e23bf4158352950f`, sha256 `1914515054734a0aa03c758682571048a9e6932cb7f42cfbfadc18831c504d15`).
- **Resultados**: inicial **score 42/100** → 4 altos, 15 advertencias. Final **score 51/100** → 1 alto, 15 advertencias.
  - Altos del inicial: firmado con certificado debug; algoritmo de certificado vulnerable a colisión (debug); minSdk 24 (Android 7 sin parches); "hardcoded secret/API key" en JS.
  - Corregidos: firma de release propia; allowBackup=false; minSdk 26; permisos de almacenamiento y SYSTEM_ALERT_WINDOW eliminados (`tools:node="remove"`); R8.
  - Alto restante: apiKey de Firebase en JS = **falso positivo aceptado** (identificador público; la seguridad está en las reglas).
  - Advertencias restantes (en su mayoría ruido de bibliotecas de React Native/Expo/Hermes): MD5/SHA-1, RNG inseguro, archivo temporal, raw SQL (SQLite de AsyncStorage), WebView, eval, IP disclosure, ProfileInstallReceiver (androidx), minSdk 26 aún "<29".
  - El APK final se instaló con éxito en el emulador (`Success`, `package:mx.soporteagil.app`).

---------------------------------------------------------------------------------------------------

## 4. PENDIENTE (en orden sugerido)

### A. Seguridad (lo que el usuario llevará a otro chat — 3.3)
1. **Dinámico**: la rúbrica exige estático **y** dinámico con herramienta de la Unidad 4. MobSF dinámico no está hecho. Opciones: (a) intentar el análisis dinámico de MobSF (requiere que el contenedor alcance el adb del emulador; el AVD es Android 14/API 34, MobSF soporta mejor ≤ Android 11; probable fricción) o (b) crear AVD API 30 (`system-images;android-30;google_apis;x86_64`, no root-prod) y apuntar `MOBSF_ANALYZER_IDENTIFIER`; o (c) documentar honestamente: dinámico = ejecución instrumentada en emulador (adb/logcat/dumpsys, intentos no autorizados en la app, y las 19 pruebas contra Firestore real) + intento de MobSF dinámico y su limitación. **No inventar resultados**.
2. Capturas de pantalla de MobSF (UI en `http://localhost:8000`, abrir con la herramienta `browser` en perfil agent): dashboard, resumen del escaneo, hallazgos altos, comparativa inicial vs final, manifiesto, permisos.
3. Tabla hallazgo → acción → resultado (antes/después) para el informe.
4. Opcional: App Check / restringir apiKey a la app Android en Google Cloud (no hecho).

### B. Capturas de implementación (3.2) y del flujo en la app
- Capturas de la app en el emulador por rol (login, lista, nuevo reporte, recibido, detalle con historial, asignar, panel, usuarios, rechazo de acción no autorizada). **`entregables/capturas/01-login.png` es un error: muestra el panel de notificaciones, no el login** — repetir (ver §5 para cómo capturar).
- Capturas del proceso: instalación de Node/Expo, Android SDK/emulador, Firebase CLI y login, creación del proyecto Firebase, despliegue de reglas, consola Firebase (Auth users, Firestore datos/reglas; la herramienta `browser` con `profile: shared` usa las sesiones del usuario), `tsc` limpio, compilación Gradle (BUILD SUCCESSFUL), repo en GitHub. Las de terminal pueden generarse renderizando la salida real en una imagen (declararlo como "salida de terminal").

### C. Informe PDF `A8_JCSS.pdf`
- Escribir en HTML (CSS: Arial 11pt, `text-align: justify`, `line-height: 1.5`) y convertir a PDF con Edge headless (`msedge --headless --print-to-pdf`). Contenido: portada, introducción, 3.1 (diagrama SVG propio de arquitectura + flujo CRUD + tabla de reglas por rol/estado + nota sobre "Google IA" + ajuste de tecnología vs E2 + justificación Sin-Functions), 3.2 (entorno, versiones, capturas, estructura del repo, guía de verificación), 3.3 (estático/dinámico con MobSF, tabla antes/después, falsos positivos, limitaciones), enlaces (repo, Release del APK) y **guía para verificar** (cuentas demo, pasos), conclusiones, **referencias APA 7** (documentación oficial de Expo, Firebase, MobSF, OWASP MASVS, los 4 videos de la consigna, E1/E2 como propias). Ortografía impecable.
- Verificar que los enlaces funcionen (rúbrica 2).

### D. Entrega técnica
- Commit + push de lo nuevo (background) y **GitHub Release v1.0 con el APK** (`gh release create`).
- Actualizar `odd/tasks/soporte-agil-e3.md` (estados de T1–T5).

### E. Presentación en Gentle Design (la pidió el usuario)
- `gentle_design` opera sobre el **cwd de la sesión** (`C:\Users\Cesar\revoe-control`); ahí ya existe `design/fotoforensics-presentacion` (otro proyecto). Crear `design/soporte-agil-presentacion/` (nuevo slug), artboard HTML autocontenido 1920×1080 estilo slides (ver `01-presentacion.html` de fotoforensics como referencia de formato: `.deck/.scaler/.slide`, navegación por teclado), `design.json`, luego `gentle_design open`. Sin URLs externas, accesible. Paleta de la app: azul `#1A4DB3`, fondo `#F5F7FA`, estados (Abierta `#607D8B`, Asignada `#7B1FA2`, En atención `#E65100`, Resuelta `#2E7D32`, Cerrada `#424242`, Pendiente `#795548`). La skill pide "design system sync" si hay `designSources` (el repo revoe-control tiene `app/src/ui/styles.css`): ese sistema es de OTRO proyecto → no aplicarlo; decirlo al usuario. Usar capturas reales cuando existan (convertir a base64 inline).

---------------------------------------------------------------------------------------------------

## 5. Cómo operar el emulador (frágil en esta máquina)

- AVD `soporte` (Pixel 6, Android 14 API 34 google_apis x86_64, WHPX disponible). Instalado en `C:\Users\Cesar\AppData\Local\Android\Sdk` (cmdline-tools instalados; `JAVA_HOME` para sdkmanager = `C:\Program Files\Android\Android Studio\jbr`).
- **Lo que funciona**: lanzar con ventana visible desde PowerShell:
  `powershell -NoProfile -Command "Start-Process -FilePath 'C:\Users\Cesar\AppData\Local\Android\Sdk\emulator\emulator.exe' -ArgumentList '-avd','soporte','-no-snapshot','-no-audio','-no-metrics','-gpu','angle_indirect','-no-boot-anim'"` y esperar ~90 s a que `adb devices` muestre `device` y `sys.boot_completed=1`.
- **Lo que NO funciona**: `-no-window`/`Hidden` con `swiftshader_indirect` (el guest se cuelga: `adb shell` no responde; además aparece un diálogo de crash invisible); `-gpu host` como proceso sin ventana (sale con código 1); lanzar el emulador dentro de la misma llamada de shell que termina (muere con el árbol de procesos).
- Si se cuelga: `taskkill /F /IM qemu-system-x86_64.exe`, `/IM emulator.exe`, `/IM crashpad_handler.exe`, y relanzar.
- **Git Bash**: usar `export MSYS_NO_PATHCONV=1` (si no, `/sdcard/...` se convierte a ruta de Windows y `screencap` falla). `adb` = `~/AppData/Local/Android/Sdk/platform-tools/adb.exe`.
- Helper de capturas (recrear en `/tmp/a.sh`):
  ```
  export MSYS_NO_PATHCONV=1
  ADB=~/AppData/Local/Android/Sdk/platform-tools/adb.exe
  C=/c/Users/Cesar/Downloads/soporte-agil/entregables/capturas
  shot(){ timeout 90 $ADB shell screencap -p /sdcard/s.png && timeout 60 $ADB pull /sdcard/s.png 'C:\Users\Cesar\s_tmp.png' >/dev/null && mv /c/Users/Cesar/s_tmp.png $C/$1.png; }
  tap(){ $ADB shell input tap $1 $2; }   # pantalla 1080x2400
  txt(){ $ADB shell input text "$1"; }   # espacios como %s
  key(){ $ADB shell input keyevent $1; } # 4=BACK, 3=HOME
  ```
  Primero cerrar el panel de notificaciones: `adb shell cmd statusbar collapse`, luego `adb shell monkey -p mx.soporteagil.app -c android.intent.category.LAUNCHER 1`. Para ubicar botones: `adb shell uiautomator dump` o mirar la captura (la imagen se muestra al 83%: multiplicar por 1.2).
- Estado al corte: emulador encendido (lanzado con angle_indirect), APK final instalado, app lanzada, pero la captura tomada fue del panel de notificaciones.

---------------------------------------------------------------------------------------------------

## 6. Trampas de entorno ya resueltas (no repetir)

- **Rutas > 260 caracteres en Windows**: CMake/ninja (codegen de `react-native-safe-area-context` y otros) fallan compilando desde `Downloads\...`. Solución: compilar desde **`C:\a`** (copia de `app/`) con `buildStagingDirectory "C:/b"` en `android/app/build.gradle`. `scripts/build-apk.bat` documenta el flujo (robocopy a `C:\a` + `gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64`). `subst X:` no es visible en procesos `bash_background`. Desde Git Bash invocar `./gradlew.bat` (cmd no busca en el cwd). Compilar toma ~3–8 min con caché; siempre en `bash_background`.
- **`C:\a\android` no está en git** (generado por `expo prebuild`): contiene el `build.gradle` con staging + firma, `keystore.properties` y `release.keystore`. Si se hace `prebuild --clean` se pierde → reaplicar `scripts/endurecer_android.py C:\a\android`, regenerar keystore y volver a poner el staging.
- `local.properties` debe usar **barras normales**: `sdk.dir=C:/Users/Cesar/AppData/Local/Android/Sdk`.
- Al editar `gradle.properties` con `echo >>`, asegurar salto de línea previo (rompió `expo-autolinking`).
- Al sincronizar `node_modules` con robocopy **no** excluir directorios `build` (rompe `idb` y otros).
- Heredocs largos en bash pueden truncarse silenciosamente → usar la herramienta Write para archivos grandes.
- `rm -rf` con ciertas rutas es bloqueado por la política de seguridad; borrar rutas explícitas y acotadas.
- Descargas pesadas (Gradle 9.4.1, imagen MobSF ~55 min, system image) son lentas; usar `bash_background`.
- Docker Desktop hay que iniciarlo con `powershell Start-Process '...\Docker Desktop.exe'`; tarda ~1 min en estar listo.
- Expo 58 / RN 0.88 / firebase 13: `getReactNativePersistence` solo está tipado para RN → `// @ts-ignore` en `src/firebase.ts`.
- Sesiones/jobs previos: los trabajos de fondo no sobreviven si se reinicia la sesión; no hay herramienta de memoria (Engram) disponible → este archivo es la memoria.

---------------------------------------------------------------------------------------------------

## 7. Reglas de trabajo acordadas

- No pedir decisiones al usuario; decidir lo correcto y documentarlo. Sí avisar de límites reales (IPA, Functions, "Google IA").
- Nunca leer/copiar secretos (`keystore.properties`, tokens de `firebase`/`gh`, `.env`). La apiKey de Firebase web y las cuentas demo son públicas por diseño.
- Remoto: ya hay autorización para el repo `drrk2/soporte-agil` (público) y el proyecto Firebase `soporte-agil-uvm26`; no crear otros destinos.
- Ser honesto en el informe: no presentar como hecho lo que no se ejecutó (p. ej. dinámico de MobSF si no se logra).
