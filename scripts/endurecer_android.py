"""Endurece el proyecto Android generado por `expo prebuild` tras el analisis estatico con MobSF.

Uso: python scripts/endurecer_android.py C:\\a\\android
Cambios (hallazgos de MobSF): firma de release propia (no debug), allowBackup=false,
minSdk 26 (definido en la etapa 2) y sin permisos de almacenamiento externo ni SYSTEM_ALERT_WINDOW.
Requiere un archivo android/keystore.properties (fuera del repositorio) con storeFile, storePassword,
keyAlias y keyPassword.
"""
import pathlib
import re
import sys

root = pathlib.Path(sys.argv[1])

# --- Manifiesto ---
man = root / 'app/src/main/AndroidManifest.xml'
t = man.read_text(encoding='utf8')
t = t.replace('android:allowBackup="true"', 'android:allowBackup="false"')
if 'tools:node="remove"' not in t:
    # Las bibliotecas reintroducen estos permisos al fusionar manifiestos; se eliminan de forma explicita.
    quitar = ''.join(
        '  <uses-permission android:name="android.permission.%s" tools:node="remove"/>\n' % n
        for n in ('READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE', 'SYSTEM_ALERT_WINDOW'))
    t = re.sub(r'\s*<uses-permission android:name="android.permission.(READ|WRITE)_EXTERNAL_STORAGE"[^>]*/>', '', t)
    t = re.sub(r'\s*<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW"\s*/>', '', t)
    marker = '<uses-permission android:name="android.permission.INTERNET"/>'
    t = t.replace(marker, marker + '\n' + quitar, 1)
man.write_text(t, encoding='utf8')

# --- build.gradle: minSdk y firma de release ---
g = root / 'app/build.gradle'
s = g.read_text(encoding='utf8')
s = s.replace('minSdkVersion rootProject.ext.minSdkVersion', 'minSdkVersion 26')
if 'keystore.properties' not in s:
    s = s.replace('android {', '''def ksProps = new Properties()
def ksFile = rootProject.file('keystore.properties')
if (ksFile.exists()) { ksFile.withInputStream { ksProps.load(it) } }

android {''', 1)
    s = s.replace('signingConfigs {', '''signingConfigs {
        release {
            storeFile file(ksProps['storeFile'] ?: 'release.keystore')
            storePassword ksProps['storePassword']
            keyAlias ksProps['keyAlias']
            keyPassword ksProps['keyPassword']
        }''', 1)
    s = re.sub(r'(release \{[^}]*?)signingConfig signingConfigs\.debug', r'\1signingConfig signingConfigs.release', s, count=1, flags=re.S)
g.write_text(s, encoding='utf8')

# --- gradle.properties: minificacion R8 ---
gp = root / 'gradle.properties'
p = gp.read_text(encoding='utf8')
if 'enableMinifyInReleaseBuilds' not in p:
    gp.write_text(p.rstrip('\n') + '\nandroid.enableMinifyInReleaseBuilds=true\n', encoding='utf8')
print('ok')
