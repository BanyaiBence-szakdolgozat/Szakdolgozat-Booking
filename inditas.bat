@echo off
setlocal

chcp 65001 >nul
cd /d "%~dp0"

title Szakdolgozat - Booking

if not exist "node\node.exe" (
    echo HIBA: Nem talalhato a node\node.exe fajl.
    pause
    exit /b 1
)

if not exist "mongodb\bin\mongod.exe" (
    echo HIBA: Nem talalhato a mongodb\bin\mongod.exe fajl.
    pause
    exit /b 1
)

if not exist "client\build\index.html" (
    echo HIBA: Hianyzik a leforditott React alkalmazas.
    pause
    exit /b 1
)

if not exist "server\node_modules\mongoose" (
    echo HIBA: Hianyoznak a szerver fuggosegei.
    pause
    exit /b 1
)

"node\node.exe" "run-all.js"

set "RESULT=%ERRORLEVEL%"

echo.

if not "%RESULT%"=="0" (
    echo Az alkalmazas hibaval allt le.
) else (
    echo Az alkalmazas leallt.
)

pause

exit /b %RESULT%