APPOINTMENT BOOKING SYSTEM – RUNNING INSTRUCTIONS
Author: Bányai Bence, 2026
Source code: https://github.com/BanyaiBence-szakdolgozat/Szakdolgozat-Booking

1. INITIAL SETUP

On GitHub, select Code > Download ZIP and extract the project into a writable folder.

Download the Node.js Windows x64 ZIP package (declared project minimum: 22.12.0):
https://nodejs.org/en/download/

Extract the ZIP package, rename the extracted folder (for example, node-v26.14.0-win-x64) to node and place it in the project root directory.

Download the MongoDB Community Server Windows x64 ZIP package:
https://www.mongodb.com/try/download/community

Extract the ZIP package, rename the extracted MongoDB folder (for example, mongodb-win32-x86_64-windows-9.0.8) to mongodb, and place it in the project root directory. No separate MongoDB installation or startup is required.

The following paths must exist in the project root:
  node/node.exe
  node/npm.cmd
  mongodb/bin/mongod.exe
  inditas.bat
  run-all.js
  package.json

With VS Code: open the project folder and select Terminal > New Terminal (PowerShell).
Without VS Code: open the project folder in File Explorer, type powershell in the address bar and press Enter.

Run these two commands:

$env:Path = "$PWD\node;$env:Path"
npm.cmd run setup

This installs dependencies and builds the React application. Internet access is required for initial setup.

2. START AND USE

After successful setup, double-click inditas.bat or run this command in PowerShell:

.\inditas.bat

The database and server start automatically, and the browser opens.

Booking page: http://127.0.0.1:5000/
Administration: http://127.0.0.1:5000/admin
Default admin password: admin123

Use the public form to book an available future appointment. In the admin view, bookings can be listed, created, edited and deleted. The interface is in Hungarian: Foglalás Rögzítése (Save booking), Szerk. (Edit), Módosítás Mentése (Save changes), Törlés (Delete).

3. STOP AND TROUBLESHOOTING

To stop, press Ctrl+C in the launcher terminal and confirm if prompted. Closing the browser does not stop the server.
Bookings are stored in data/db. Do not delete this directory if you wish to retain the data.

If the launcher reports a port conflict, check that ports 5000 and 27017 are available. Shut down any previous instance of this project normally; do not stop unrelated processes without permission.
If dependencies or the React build are missing, repeat the setup commands with Internet access.

The prepared application is intended for local offline operation.

4. VERSIONS

Local environment:
Node.js 26.13.1; npm 11.20.0; MongoDB Community Server 9.0.8;
Visual Studio Code 1.149.0 (x64).

Main dependencies recorded in the package-lock.json files:
React and React DOM 19.2.3; React Router DOM 7.18.7; Bootstrap 5.3.8;
Axios 1.13.2; Express.js 5.2.1; Mongoose 9.1.3;
MongoDB Node.js Driver 7.0.0; CORS 2.8.5; React Scripts 5.0.1;
Nodemon 3.1.11.
