const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const net = require('net');

const ROOT = __dirname;
const SERVER_DIR = path.join(ROOT, 'server');
const CLIENT_DIR = path.join(ROOT, 'client');
const DB_PATH = path.join(ROOT, 'data', 'db');

const DB_PORT = 27017;
const SERVER_PORT = 5000;

const MONGO_URI = `mongodb://127.0.0.1:${DB_PORT}/Booking`;
const APP_URL = `http://127.0.0.1:${SERVER_PORT}`;

const installOnly = process.argv.includes('--install-only');
const dbOnly = process.argv.includes('--db-only');

let mongoProcess = null;
let serverProcess = null;
let stopping = false;
let MongoClient;

const delay = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

function isRunning(child) {
    return Boolean(
        child &&
        child.pid &&
        child.exitCode === null &&
        child.signalCode === null
    );
}

function runNpm(args, cwd) {
    const command = process.platform === 'win32'
        ? 'npm.cmd'
        : 'npm';

    const result = spawnSync(command, args, {
        cwd,
        shell: process.platform === 'win32',
        stdio: 'inherit'
    });

    if (result.error || result.status !== 0) {
        throw new Error(`Sikertelen npm művelet: ${cwd}`);
    }
}

function setup() {
    for (const dir of [SERVER_DIR, CLIENT_DIR]) {
        console.log(`Függőségek telepítése: ${dir}`);

        const command = fs.existsSync(
            path.join(dir, 'package-lock.json')
        ) ? 'ci' : 'install';

        runNpm([command, '--no-audit', '--no-fund'], dir);
    }

    console.log('React alkalmazás fordítása...');
    runNpm(['run', 'build'], CLIENT_DIR);

    console.log('Az alkalmazás előkészítése sikeres.');
}

function checkPort(port) {
    return new Promise((resolve, reject) => {
        const tester = net.createServer();

        tester.once('error', () => {
            reject(new Error(
                `A(z) ${port}-es port foglalt vagy nem használható.`
            ));
        });

        tester.listen(port, '127.0.0.1', () => {
            tester.close(resolve);
        });
    });
}

function findMongoDB() {
    const exe = process.platform === 'win32'
        ? 'mongod.exe'
        : 'mongod';

    const portable = path.join(
        ROOT, 'mongodb', 'bin', exe
    );

    if (fs.existsSync(portable)) {
        return portable;
    }

    const installed = spawnSync('mongod', ['--version'], {
        stdio: 'ignore'
    });

    if (!installed.error && installed.status === 0) {
        return 'mongod';
    }

    throw new Error(
        `Nem található MongoDB: mongodb/bin/${exe}`
    );
}

function monitorProcess(child, name) {
    child.on('error', (error) => {
        console.error(`${name}: ${error.message}`);
        stopAll(1);
    });

    child.on('exit', (code) => {
        if (!stopping) {
            console.error(`${name} leállt. Kód: ${code}`);
            stopAll(1);
        }
    });
}

function startMongoDB() {
    const command = findMongoDB();

    fs.mkdirSync(DB_PATH, { recursive: true });

    console.log('MongoDB indítása...');
    console.log(`Adatmappa: ${DB_PATH}`);

    mongoProcess = spawn(command, [
        '--dbpath', DB_PATH,
        '--bind_ip', '127.0.0.1',
        '--port', String(DB_PORT),
        '--logpath', path.join(ROOT, 'data', 'mongodb.log'),
        '--logappend'
    ], {
        cwd: ROOT,
        stdio: 'ignore',
        windowsHide: true
    });

    monitorProcess(mongoProcess, 'MongoDB');
}

function createMongoClient() {
    return new MongoClient(MONGO_URI, {
        serverSelectionTimeoutMS: 1500,
        connectTimeoutMS: 1500,
        socketTimeoutMS: 3000
    });
}

async function waitForMongoDB() {
    const deadline = Date.now() + 30000;

    while (Date.now() < deadline && !stopping) {
        if (!isRunning(mongoProcess)) {
            throw new Error('A MongoDB folyamat leállt.');
        }

        const client = createMongoClient();

        try {
            await client.connect();

            const status = await client.db('admin').command({
                serverStatus: 1
            });

            if (Number(status.pid) !== mongoProcess.pid) {
                throw new Error(
                    'Nem a projekt saját MongoDB folyamata válaszol.'
                );
            }

            console.log('MongoDB sikeresen elindult.');
            return;
        } catch (error) {
            // Az adatbázis még nem áll rendelkezésre.
        } finally {
            await client.close();
        }

        await delay(500);
    }

    throw new Error(
        'A MongoDB nem indult el. Ellenőrizd a data/mongodb.log fájlt.'
    );
}

function startServer() {
    console.log('Express szerver indítása...');

    serverProcess = spawn(
        process.execPath,
        [path.join(SERVER_DIR, 'server.js')],
        {
            cwd: SERVER_DIR,
            stdio: 'inherit',
            env: {
                ...process.env,
                PORT: String(SERVER_PORT),
                NODE_ENV: 'production'
            }
        }
    );

    monitorProcess(serverProcess, 'Express szerver');
}

async function waitForServer() {
    const deadline = Date.now() + 30000;

    while (Date.now() < deadline && !stopping) {
        try {
            const response = await fetch(`${APP_URL}/api/health`, {
                signal: AbortSignal.timeout(1500)
            });

            if (response.ok) {
                return;
            }
        } catch (error) {
            // A szerver még nem áll rendelkezésre.
        }

        await delay(500);
    }

    throw new Error('Az Express szerver nem indult el időben.');
}

function openBrowser() {
    if (process.platform !== 'win32') {
        return;
    }

    const browser = spawn('cmd.exe', [
        '/d', '/c', 'start', APP_URL
    ], {
        stdio: 'ignore',
        windowsHide: true
    });

    browser.on('error', () => {
        console.log(`Nyisd meg a böngészőben: ${APP_URL}`);
    });
}

async function stopMongoDB() {
    const deadline = Date.now() + 15000;

    while (isRunning(mongoProcess) && Date.now() < deadline) {
        const client = createMongoClient();

        try {
            await client.connect();

            const admin = client.db('admin');

            const status = await admin.command({
                serverStatus: 1
            });

            if (Number(status.pid) === mongoProcess.pid) {
                await admin.command({
                    shutdown: 1
                });
            }
        } catch (error) {
            // Leállításkor a MongoDB megszakíthatja a kapcsolatot.
        } finally {
            await client.close();
        }

        await delay(500);
    }

    return !isRunning(mongoProcess);
}

async function stopAll(exitCode = 0) {
    if (stopping) return;
    stopping = true;

    console.log('\nAz alkalmazás leállítása...');

    if (isRunning(serverProcess)) {
        serverProcess.kill();
    }

    if (isRunning(mongoProcess)) {
        const stopped = await stopMongoDB();

        if (!stopped) {
            console.error(
                `A MongoDB nem állt le. Folyamatazonosító: ${mongoProcess.pid}`
            );

            console.error(
                'Ne húzd ki az adathordozót, amíg az adatbázis fut.'
            );

            process.exit(1);
        }
    }

    console.log('Az alkalmazás leállt.');
    process.exit(exitCode);
}

async function main() {
    if (installOnly) {
        setup();
        return;
    }

    if (!dbOnly && !fs.existsSync(
        path.join(CLIENT_DIR, 'build', 'index.html')
    )) {
        throw new Error(
            'Hiányzik a React build. Futtasd: npm run setup'
        );
    }

    MongoClient = require(
        path.join(SERVER_DIR, 'node_modules', 'mongodb')
    ).MongoClient;

    await checkPort(DB_PORT);

    if (!dbOnly) {
        await checkPort(SERVER_PORT);
    }

    startMongoDB();

    await waitForMongoDB();

    if (stopping) return;

    if (dbOnly) {
        console.log('Az adatbázis fut. Leállítás: Ctrl+C');
        return;
    }

    startServer();

    await waitForServer();

    if (stopping) return;

    console.log('\nAz alkalmazás sikeresen elindult.');
    console.log(`Foglalás: ${APP_URL}`);
    console.log(`Adminisztráció: ${APP_URL}/admin`);
    console.log('Leállítás: Ctrl+C');

    openBrowser();
}

process.on('SIGINT', () => stopAll());
process.on('SIGTERM', () => stopAll());

main().catch(error => {
    if (!stopping) {
        console.error('HIBA:', error.message);
        stopAll(1);
    }
});