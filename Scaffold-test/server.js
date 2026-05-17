const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const port = Number(process.env.PORT || 4173);
const aiServiceBase = process.env.AI_SERVICE_URL || 'http://127.0.0.1:4183';
const aiTileRoot = path.join(root, 'ai', 'tile_jobs');
const runtimeLogPath = path.join(root, 'runtime.log');
const mapStorageRoot = path.join(process.env.HOME || root, '.local', 'share', 'Map_Creator', 'maps');
const mapFilesRoot = path.join(mapStorageRoot, 'items');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

fs.writeFileSync(runtimeLogPath, '', 'utf-8');

function appendRuntimeLog(source, message, extra = '') {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] [${source}] ${message}${extra ? ` ${extra}` : ''}\n`;
  fs.appendFile(runtimeLogPath, line, () => {});
}

function resolveFile(urlPath) {
  const requestPath = decodeURIComponent(urlPath.split('?')[0] || '/');
  const clean = requestPath === '/' ? '/index.html' : requestPath;
  const absolute = path.normalize(path.join(root, clean));
  if (absolute !== root && !absolute.startsWith(`${root}${path.sep}`)) return null;
  return absolute;
}

function sendFile(res, status, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(status, {
      'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
}

function sendJson(res, status, payload) {
  const raw = Buffer.from(JSON.stringify(payload));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': String(raw.length),
  });
  res.end(raw);
}

function tileX(lng, zoom) {
  return Math.floor(((lng + 180) / 360) * (2 ** zoom));
}

function tileY(lat, zoom) {
  const latRad = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(latRad) + (1 / Math.cos(latRad))) / Math.PI) / 2) * (2 ** zoom));
}

function normalizeProviderUrl(template, x, y, z, options = {}) {
  const subdomains = typeof options.subdomains === 'string'
    ? options.subdomains.split('')
    : Array.isArray(options.subdomains) ? options.subdomains : ['a'];
  const sub = subdomains[0] || 'a';
  return template
    .replace('{s}', sub)
    .replace('{x}', String(x))
    .replace('{y}', String(y))
    .replace('{z}', String(z))
    .replace('{r}', '');
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8') || '{}';
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

async function ensureDir(dirPath) {
  await fsp.mkdir(dirPath, { recursive: true });
}

function safeSlug(value, fallback = 'map') {
  const text = String(value || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return text || fallback;
}

function safeMapFileName(savedMap = {}) {
  return `${safeSlug(savedMap.id || 'map')}-${safeSlug(savedMap.title || 'untitled')}.json`;
}

async function writeJsonFile(filePath, payload) {
  await ensureDir(path.dirname(filePath));
  await fsp.writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, 'utf-8');
}

async function removeStaleMapFiles(validNames) {
  await ensureDir(mapFilesRoot);
  const entries = await fsp.readdir(mapFilesRoot, { withFileTypes: true });
  await Promise.all(entries.map(async (entry) => {
    if (!entry.isFile()) return;
    if (validNames.has(entry.name)) return;
    await fsp.rm(path.join(mapFilesRoot, entry.name), { force: true });
  }));
}

async function writeMapStorageSnapshot(payload = {}) {
  const createdMaps = Array.isArray(payload.createdMaps) ? payload.createdMaps : [];
  const appState = payload.appState && typeof payload.appState === 'object' ? payload.appState : {};
  await ensureDir(mapStorageRoot);
  await ensureDir(mapFilesRoot);

  const fileNames = new Set();
  await Promise.all(createdMaps.map(async (savedMap, index) => {
    const fileName = safeMapFileName(savedMap);
    fileNames.add(fileName);
    await writeJsonFile(path.join(mapFilesRoot, fileName), {
      schemaVersion: 1,
      savedAt: new Date().toISOString(),
      order: index,
      map: savedMap,
    });
  }));

  await removeStaleMapFiles(fileNames);

  const metadata = {
    schemaVersion: 1,
    savedAt: new Date().toISOString(),
    mapCount: createdMaps.length,
    files: [...fileNames],
  };

  await writeJsonFile(path.join(mapStorageRoot, 'created-maps.json'), {
    schemaVersion: 1,
    savedAt: metadata.savedAt,
    createdMaps,
  });
  await writeJsonFile(path.join(mapStorageRoot, 'app-state.json'), {
    schemaVersion: 1,
    savedAt: metadata.savedAt,
    appState,
  });
  await writeJsonFile(path.join(mapStorageRoot, 'metadata.json'), metadata);

  return metadata;
}

async function readJsonFile(filePath, fallback = null) {
  try {
    const raw = await fsp.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function readMapStorageSnapshot() {
  await ensureDir(mapStorageRoot);
  await ensureDir(mapFilesRoot);

  const aggregate = await readJsonFile(path.join(mapStorageRoot, 'created-maps.json'), null);
  const appStatePayload = await readJsonFile(path.join(mapStorageRoot, 'app-state.json'), null);
  const metadata = await readJsonFile(path.join(mapStorageRoot, 'metadata.json'), {
    schemaVersion: 1,
    savedAt: null,
    mapCount: 0,
    files: [],
  });

  let createdMaps = Array.isArray(aggregate?.createdMaps) ? aggregate.createdMaps : null;
  if (!createdMaps) {
    const entries = await fsp.readdir(mapFilesRoot, { withFileTypes: true });
    const loaded = [];
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      const payload = await readJsonFile(path.join(mapFilesRoot, entry.name), null);
      if (payload?.map) {
        loaded.push(payload);
      }
    }
    loaded.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    createdMaps = loaded.map((item) => item.map);
  }

  return {
    createdMaps: Array.isArray(createdMaps) ? createdMaps : [],
    appState: appStatePayload?.appState && typeof appStatePayload.appState === 'object' ? appStatePayload.appState : {},
    metadata,
  };
}

function jobIdFor(payload) {
  const raw = JSON.stringify(payload);
  return crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16);
}

async function fetchTileToFile(url, targetPath) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`tile fetch failed with ${response.status}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  await fsp.writeFile(targetPath, Buffer.from(arrayBuffer));
}

async function callAiUpscale(inputPath, model, cacheKey) {
  const response = await fetch(`${aiServiceBase}/api/upscale`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input_path: inputPath,
      model,
      cache_key: cacheKey,
    }),
  });
  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    throw new Error(payload.error || `ai service failed with ${response.status}`);
  }
  return payload;
}

async function callAiLineDetect(tiles, tileSize, cacheKey) {
  const response = await fetch(`${aiServiceBase}/api/detect-lines`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tiles,
      tile_size: tileSize,
      cache_key: cacheKey,
    }),
  });
  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    throw new Error(payload.error || `ai line detect failed with ${response.status}`);
  }
  return payload;
}

async function buildEnhancedTiles(payload) {
  const {
    mapId,
    model,
    zoom,
    provider,
    bounds,
  } = payload;

  if (!provider?.url || !bounds) {
    throw new Error('provider and bounds are required');
  }

  const z = Number(zoom);
  const xMin = tileX(bounds.west, z);
  const xMax = tileX(bounds.east, z);
  const yMin = tileY(bounds.north, z);
  const yMax = tileY(bounds.south, z);
  const jobId = jobIdFor({ mapId, model, z, provider: provider.name || provider.url, bounds });
  const jobDir = path.join(aiTileRoot, jobId, String(z));
  await ensureDir(jobDir);

  let tileCount = 0;
  for (let x = Math.min(xMin, xMax); x <= Math.max(xMin, xMax); x += 1) {
    for (let y = Math.min(yMin, yMax); y <= Math.max(yMin, yMax); y += 1) {
      const inputDir = path.join(root, 'ai', 'cache', 'input_tiles', jobId, String(z), String(x));
      const outputDir = path.join(aiTileRoot, jobId, String(z), String(x));
      await ensureDir(inputDir);
      await ensureDir(outputDir);

      const sourcePath = path.join(inputDir, `${y}.jpg`);
      const outputPath = path.join(outputDir, `${y}.jpg`);
      if (!fs.existsSync(sourcePath)) {
        const tileUrl = normalizeProviderUrl(provider.url, x, y, z, provider.options || {});
        await fetchTileToFile(tileUrl, sourcePath);
      }
      if (!fs.existsSync(outputPath)) {
        const aiResult = await callAiUpscale(sourcePath, model, `${jobId}-${z}-${x}-${y}`);
        await fsp.copyFile(aiResult.output_path, outputPath);
      }
      tileCount += 1;
    }
  }

  return {
    jobId,
    tileCount,
    model,
  };
}

async function detectShortcutLines(payload) {
  const {
    mapId,
    zoom,
    provider,
    bounds,
  } = payload;

  if (!provider?.url || !bounds) {
    throw new Error('provider and bounds are required');
  }

  const z = Number(zoom);
  const xMin = tileX(bounds.west, z);
  const xMax = tileX(bounds.east, z);
  const yMin = tileY(bounds.north, z);
  const yMax = tileY(bounds.south, z);
  const tileSize = Number(provider?.options?.tileSize || 256);
  const jobId = jobIdFor({ type: 'shortcut-detect', mapId, z, provider: provider.name || provider.url, bounds });
  const inputRoot = path.join(root, 'ai', 'cache', 'shortcut_detect', jobId, String(z));
  await ensureDir(inputRoot);

  const tiles = [];
  for (let x = Math.min(xMin, xMax); x <= Math.max(xMin, xMax); x += 1) {
    for (let y = Math.min(yMin, yMax); y <= Math.max(yMin, yMax); y += 1) {
      const inputDir = path.join(inputRoot, String(x));
      await ensureDir(inputDir);
      const sourcePath = path.join(inputDir, `${y}.jpg`);
      if (!fs.existsSync(sourcePath)) {
        const tileUrl = normalizeProviderUrl(provider.url, x, y, z, provider.options || {});
        await fetchTileToFile(tileUrl, sourcePath);
      }
      tiles.push({ path: sourcePath, x, y });
    }
  }

  const result = await callAiLineDetect(tiles, tileSize, `${jobId}-lines`);
  return {
    jobId,
    zoom: z,
    width: result.width,
    height: result.height,
    segments: result.segments,
  };
}

async function handleApi(req, res) {
  const pathname = (req.url || '').split('?')[0];

  if (req.method === 'POST' && pathname === '/api/log') {
    try {
      const payload = await parseJsonBody(req);
      appendRuntimeLog(payload.source || 'client', payload.message || 'empty log', payload.level ? `level=${payload.level}` : '');
      sendJson(res, 200, { ok: true });
    } catch (error) {
      sendJson(res, 400, { ok: false, error: error.message });
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/log') {
    try {
      const data = await fsp.readFile(runtimeLogPath, 'utf-8');
      sendJson(res, 200, { ok: true, log: data });
    } catch (error) {
      sendJson(res, 500, { ok: false, error: error.message });
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/storage/maps') {
    try {
      const snapshot = await readMapStorageSnapshot();
      sendJson(res, 200, { ok: true, ...snapshot, storageRoot: mapStorageRoot });
    } catch (error) {
      appendRuntimeLog('server', 'map storage read failed', error.message);
      sendJson(res, 500, { ok: false, error: error.message, storageRoot: mapStorageRoot });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/storage/maps') {
    try {
      const payload = await parseJsonBody(req);
      const metadata = await writeMapStorageSnapshot(payload);
      appendRuntimeLog('server', 'map storage saved', `count=${metadata.mapCount}`);
      sendJson(res, 200, { ok: true, metadata, storageRoot: mapStorageRoot });
    } catch (error) {
      appendRuntimeLog('server', 'map storage save failed', error.message);
      sendJson(res, 500, { ok: false, error: error.message, storageRoot: mapStorageRoot });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/ai/enhance-view') {
    try {
      const payload = await parseJsonBody(req);
      appendRuntimeLog('server', 'enhance-view requested', `mapId=${payload.mapId || 'unknown'} model=${payload.model || 'unknown'}`);
      const result = await buildEnhancedTiles(payload);
      appendRuntimeLog('server', 'enhance-view completed', `jobId=${result.jobId} tiles=${result.tileCount}`);
      sendJson(res, 200, { ok: true, ...result });
    } catch (error) {
      appendRuntimeLog('server', 'enhance-view failed', error.message);
      sendJson(res, 500, { ok: false, error: error.message });
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/ai/detect-shortcuts') {
    try {
      const payload = await parseJsonBody(req);
      appendRuntimeLog('server', 'detect-shortcuts requested', `mapId=${payload.mapId || 'unknown'} zoom=${payload.zoom || 'unknown'}`);
      const result = await detectShortcutLines(payload);
      appendRuntimeLog('server', 'detect-shortcuts completed', `jobId=${result.jobId} segments=${result.segments?.length || 0}`);
      sendJson(res, 200, { ok: true, ...result });
    } catch (error) {
      appendRuntimeLog('server', 'detect-shortcuts failed', error.message);
      sendJson(res, 500, { ok: false, error: error.message });
    }
    return true;
  }

  if (req.method === 'GET' && pathname.startsWith('/api/ai/tiles/')) {
    const relative = pathname.replace('/api/ai/tiles/', '');
    const filePath = path.normalize(path.join(aiTileRoot, relative));
    if (filePath !== aiTileRoot && !filePath.startsWith(`${aiTileRoot}${path.sep}`)) {
      sendJson(res, 403, { ok: false, error: 'forbidden' });
      return true;
    }
    sendFile(res, 200, filePath);
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/ai/health') {
    try {
      const response = await fetch(`${aiServiceBase}/health`);
      const payload = await response.json();
      appendRuntimeLog('server', 'ai-health ok');
      sendJson(res, response.status, payload);
    } catch (error) {
      appendRuntimeLog('server', 'ai-health failed', error.message);
      sendJson(res, 500, { ok: false, error: error.message });
    }
    return true;
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  appendRuntimeLog('http', `${req.method} ${(req.url || '/').split('?')[0]}`);
  if (await handleApi(req, res)) {
    return;
  }

  const filePath = resolveFile(req.url || '/');
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isFile()) {
      sendFile(res, 200, filePath);
      return;
    }
    sendFile(res, 200, path.join(root, 'index.html'));
  });
});

server.listen(port, '127.0.0.1', () => {
  appendRuntimeLog('server', `startup root=${root} port=${port}`);
  console.log(`Scaffold server running at http://127.0.0.1:${port}`);
});

process.on('SIGINT', () => server.close(() => process.exit(0)));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
