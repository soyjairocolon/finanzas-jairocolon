import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const proyecto = fileURLToPath(new URL('../', import.meta.url));
const dist = join(proyecto, 'dist');
const refDeploy = 'refs/heads/deploy';

function git(argumentos, cwd, capturar = false) {
  const resultado = spawnSync('git', argumentos, {
    cwd,
    encoding: 'utf8',
    stdio: capturar ? ['inherit', 'pipe', 'inherit'] : 'inherit',
  });

  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) throw new Error(`Falló el paso de Git ${argumentos[0]}.`);

  return capturar ? resultado.stdout.trim() : '';
}

function publicar() {
  if (git(['branch', '--show-current'], proyecto, true) !== 'main') {
    throw new Error('Ejecuta npm run deploy desde la rama main.');
  }

  if (git(['status', '--porcelain'], proyecto, true)) {
    throw new Error('Revisa git status y deja main limpia antes de publicar.');
  }

  for (const archivo of ['index.html', '.htaccess']) {
    if (!existsSync(join(dist, archivo))) throw new Error(`Falta dist/${archivo}.`);
  }

  const origen = git(['remote', 'get-url', '--push', 'origin'], proyecto, true);
  const commitFuente = git(['rev-parse', 'HEAD'], proyecto, true);
  const referencias = git(['ls-remote', '--heads', origen, 'refs/heads/main', refDeploy], proyecto, true);
  const ramas = new Map(referencias.split(/\r?\n/).filter(Boolean).map((linea) => {
    const [sha, referencia] = linea.split('\t');
    return [referencia, sha];
  }));

  if (ramas.get('refs/heads/main') !== commitFuente) {
    throw new Error('La rama main local debe coincidir con origin/main antes de publicar.');
  }

  const temporal = mkdtempSync(join(tmpdir(), 'jlc-finanzas-deploy-'));
  try {
    git(['init', '--quiet', '--initial-branch=deploy'], temporal);
    git(['remote', 'add', 'origin', origen], temporal);

    if (ramas.has(refDeploy)) {
      git(['fetch', '--quiet', '--no-tags', '--depth=1', 'origin', refDeploy], temporal);
      git(['reset', '--quiet', '--hard', 'FETCH_HEAD'], temporal);
    }

    // Solo se reemplazan archivos dentro del repositorio temporal.
    for (const archivo of readdirSync(temporal)) {
      if (archivo !== '.git') rmSync(join(temporal, archivo), { recursive: true, force: true });
    }

    for (const archivo of readdirSync(dist)) {
      cpSync(join(dist, archivo), join(temporal, archivo), { recursive: true });
    }

    git(['add', '--all', '--force'], temporal);
    if (!git(['status', '--porcelain'], temporal, true)) {
      console.log('El build coincide con deploy. Se conserva el último commit.');
      return;
    }

    const nombre = git(['config', '--get', 'user.name'], proyecto, true);
    const email = git(['config', '--get', 'user.email'], proyecto, true);
    git([
      '-c', `user.name=${nombre}`,
      '-c', `user.email=${email}`,
      'commit', '-m', `build: publica finanzas ${commitFuente.slice(0, 7)}`,
    ], temporal);
    git(['push', 'origin', `HEAD:${refDeploy}`], temporal);
    console.log('Build publicado en origin/deploy. Revisa el estado en Hostinger.');
  } finally {
    rmSync(temporal, { recursive: true, force: true, maxRetries: 3 });
  }
}

try {
  publicar();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
