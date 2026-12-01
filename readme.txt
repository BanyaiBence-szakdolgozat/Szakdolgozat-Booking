IDŐPONTFOGLALÓ RENDSZER
==============================

Készítette: Bányai Bence

1. AZ ALKALMAZÁS ELŐKÉSZÍTÉSE

Töltse le a Node.js Windows x64 ZIP-változatát (legalább 22.12.0) az alábbi oldalról:

https://nodejs.org/en/download/

A teljes csomag tartalmát helyezze a projekt gyökérkönyvtárában létrehozott node mappába.

Töltse le a MongoDB Community Server Windows x64 ZIP-változatát az alábbi oldalról:

https://www.mongodb.com/try/download/community

A csomag tartalmát helyezze a projekt gyökérkönyvtárában létrehozott mongodb mappába.

A futtatható állományok elérési útvonala:

- node/node.exe
- mongodb/bin/mongod.exe

**Visual Studio Code használata esetén:**

Nyissa meg a projekt gyökérkönyvtárát a Visual Studio Code-ban, majd a Terminal → New Terminal menüpont segítségével nyisson egy PowerShell-terminált.

**Visual Studio Code nélkül:**

Nyissa meg a projekt gyökérkönyvtárát a Windows Fájlkezelőben, írja be a címsorba a powershell parancsot, majd nyomja meg az Enter billentyűt.

Mindkét esetben futtassa a következő parancsokat a PowerShell-terminálban:

$env:Path = "$PWD\node;$env:Path"

npm.cmd run setup

A parancs telepíti a szükséges függőségeket és elkészíti a React alkalmazás futtatható változatát. Az előkészítést csak az első indítás előtt szükséges elvégezni.

2. AZ ALKALMAZÁS INDÍTÁSA

**Visual Studio Code használata esetén:**

A PowerShell-terminálban futtassa a következő parancsot:

.\inditas.bat

**Visual Studio Code nélkül:**

A projekt gyökérkönyvtárában található inditas.bat fájlt indítsa el dupla kattintással.

Az alkalmazás automatikusan elindítja a helyi adatbázist és a szervert, majd megnyitja az alapértelmezett webböngészőt.

Foglalási felület:
http://127.0.0.1:5000

Adminisztrációs felület:
http://127.0.0.1:5000/admin

Adminisztrátori jelszó: admin123

3. AZ ALKALMAZÁS LEÁLLÍTÁSA

A futtatáshoz használt terminálablakban nyomja meg a Ctrl+C billentyűkombinációt.

A rögzített foglalások az alkalmazás újraindítása után is megmaradnak.

4. MEGJEGYZÉS

Az első előkészítéshez internetkapcsolat szükséges, ezt követően az alkalmazás internetkapcsolat nélkül is futtatható.

A működéshez nem szükséges Visual Studio Code, külön adatbázisfiók, MongoDB Compass vagy Postman.

Az alkalmazás az 5000-es és a 27017-es portot használja, ezért ezeknek indításkor szabadnak kell lenniük.