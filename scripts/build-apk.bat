@echo off
REM Compila el APK en una ruta corta (C:\a) porque CMake/ninja fallan con rutas >260 caracteres en Windows.
REM Sincroniza el codigo desde este repositorio y respeta la carpeta android/ ya generada en C:\a.
set SRC=%~dp0..\app
robocopy "%SRC%" C:\a /E /XD android .cxx build /XF local.properties /NFL /NDL /NJH /NJS /NP
cd /d C:\a\android
call gradlew.bat assembleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a,x86_64
echo APK: C:\a\android\app\build\outputs\apk\release\app-release.apk
