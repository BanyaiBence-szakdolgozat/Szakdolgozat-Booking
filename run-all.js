const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const parts = ['server', 'client'];
const installOnly = process.argv.includes('--install-only');

function install(dir) {
    const cwd = path.join(root, dir);
    if (fs.existsSync(path.join(cwd, 'node_modules'))) {
        console.log(`${dir} node_modules megtalálva, telepítés kihagyva`);
        return true;
    }
    console.log(`[${dir}] Függőségek telepítése (internetkapcsolat szükséges)...`);
    const result = spawnSync('npm install --no-audit --no-fund', { cwd, shell: true, stdio: 'inherit'});
    return result.status === 0;
}

if (installOnly) {
    console.log('A függőségek telepítése sikeres.');
    process.exit(0);
}

for (const dir of parts) {
    if (!install(dir)) {
        console.error(`\nHIBA: a(z) ${dir} függőségeinek telepítése nem sikerült. Ellenőrizze az internetkapcsolatot vagy másolja be a node_modules mappát. (Részletek: olvassel.txt)`);
        process.exit(1);
    }
}

const children = [];
let stopping = false;

function stopAll() {
    if(stopping) return;
    stopping = true;

    for (const child of children) {
        if (process.platform === 'win32') {
            spawnSync(`taskkill /pid ${child.pid} /T /F`, {
            shell: true, stdio: 'ignore'});
    } else {
        try { process.kill(-child.pid, 'SIGTERM');
        } catch(e) { /* már leállt */}
    }
}

 setTimeout(() => process.exit(0), 500);
}

for (const dir of parts) {
    const child = spawn( 'npm start', { cwd: path.join(root, dir), shell: true, stdio: 'inherit', detached: process.platform !== 'win32' });
    children.push(child);
    child.on('exit', (code) => {
        if (!stopping) {
            console.error(`\nA(z) ${dir} leállt (kilépési kód: ${code}). Az összes folyamat leáll.`);
            stopAll();
            process.exitCode = code || 1;
        }
    });
}

process.on('SIGINT', stopAll);
process.on('SIGTERM', stopAll);