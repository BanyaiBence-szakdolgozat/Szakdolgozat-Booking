const { spawn, spawnSync } = require ('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dbPath = path.join(root, 'data', 'db');
fs.mkdirSync(dbPath, {recursive: true});

const exe = process.platform === 'win32' ? 'mongod.exe' : 'mongod';
const portable = path.join(root, 'mongodb', 'bin', exe);

const installed = () => {
    const r = spawnSync('mongod', ['--version'], {stdio: 'ignore'});
    return !r.error && r.status === 0;
};

let command = null;

if (fs.existsSync(portable)) {
    command = portable;
    console.log('Hordozható MongoDB használata.', portable);
} else if (installed()) {
    command = 'mongod';
    console.log('A rendszerre telepített MongoDB használata (mongod).');
}

if (!command) {
    console.error(`
        Nem található MongoDB. Válasszon az alábbiak közül:
        1. Telepítse a MongoDB Community Servert (https://www.mongodb.com/try/download/community), majd futassa újra: npm run db
        2. Töltse le a MongoDB ZIP változatát és csomagolja ki úgy, hogy létezzen: mongodb/bin/${exe}
        `)
        process.exit(1);
}

console.log('Adatmappa: ${dbPath}');
console.log('A MongoDB a 27017-es porton fut. Leállítás Ctrl+C\b');

const child = spawn(command, ['--dbpath', dbPath, '--bind_ip', '127.0.0.1', '--port', '27017'], { stdio: 'inherit'});
child.on('error', (err) => {
    console.error('A MongoDB indítása nem sikerült:', err.message);
    process.exit(1);
});
child.on('exit', (code) => process.exit(code || 0));
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));