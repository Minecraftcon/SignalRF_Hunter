function createDebugHud() {
  const hud = document.createElement('aside');
  hud.className = 'debugHud';
  hud.innerHTML = `
    <div class="debugHudHeader">
      <span>Debug Feed</span>
      <div class="debugHudHeaderControls">
        <span id="debug-count">0</span>
        <button id="debug-toggle" class="debugToggle" type="button">Hide</button>
      </div>
    </div>
    <div id="debug-list" class="debugHudList"></div>
  `;
  document.body.appendChild(hud);

  const reopen = document.createElement('button');
  reopen.className = 'debugReopen';
  reopen.type = 'button';
  reopen.textContent = 'Show Logs';
  document.body.appendChild(reopen);

  const list = hud.querySelector('#debug-list');
  const count = hud.querySelector('#debug-count');
  const toggle = hud.querySelector('#debug-toggle');

  toggle.addEventListener('click', () => {
    hud.classList.add('hidden');
    reopen.classList.add('visible');
  });

  reopen.addEventListener('click', () => {
    hud.classList.remove('hidden');
    reopen.classList.remove('visible');
  });

  function add(level, message) {
    const line = document.createElement('div');
    line.className = `debugLine ${level}`;
    const time = new Date().toLocaleTimeString();
    line.innerHTML = `<span class="debugTime">${time}</span><span>${message}</span>`;
    list.prepend(line);
    while (list.children.length > 18) {
      list.removeChild(list.lastChild);
    }
    count.textContent = String(list.children.length);
  }

  return { add };
}

const debug = createDebugHud();
let lastSnapshot = '';

window.addEventListener('error', (event) => {
  const target = event.target;
  if (target && target !== window) {
    const source = target.getAttribute?.('src') || target.getAttribute?.('href') || target.tagName || 'resource';
    debug.add('error', `resource failed: ${source}`);
    return;
  }
  debug.add('error', `${event.message} @ ${event.filename || 'inline'}:${event.lineno || 0}`);
});

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason?.stack || event.reason?.message || String(event.reason || 'unknown promise rejection');
  debug.add('error', `promise rejected: ${reason}`);
});

debug.add('ok', 'app booting');

const mapNode = document.getElementById('map');
const mapCanvas = document.getElementById('map-canvas');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchSuggestions = document.getElementById('search-suggestions');
const drawOverlay = document.getElementById('draw-overlay');
const addPointButton = document.getElementById('add-point');
const removePointButton = document.getElementById('remove-point');
const drawStatus = document.getElementById('draw-status');
const scanViewButton = document.getElementById('scan-view');
const scanAreaButton = document.getElementById('scan-area');
const discoverStatus = document.getElementById('discover-status');
const discoverPanel = document.getElementById('discover-panel');
const discoverToggle = document.getElementById('discover-toggle');
const scanLassoButton = document.getElementById('scan-lasso');
const showLocationButton = document.getElementById('show-location');
const discoverSummary = document.getElementById('discover-summary');
const discoverTags = document.getElementById('discover-tags');
const discoverList = document.getElementById('discover-list');

if (!window.L || !mapNode || !mapCanvas || !searchForm || !searchInput || !searchSuggestions || !drawOverlay || !addPointButton || !removePointButton || !drawStatus || !scanViewButton || !scanAreaButton || !discoverStatus || !discoverPanel || !discoverToggle || !scanLassoButton || !showLocationButton || !discoverSummary || !discoverTags || !discoverList) {
  debug.add('error', 'missing map UI nodes or Leaflet');
  throw new Error('Missing map UI nodes or Leaflet');
}

const drawState = {
  addPointMode: false,
  points: [],
};

const searchState = {
  items: [],
  activeIndex: -1,
  debounceId: null,
  requestId: 0,
  abortController: null,
};

const discoverState = {
  markers: null,
  items: [],
  mode: 'none',
  loading: false,
};

const locationState = {
  watchId: null,
  marker: null,
  accuracyCircle: null,
  lastLatLng: null,
  heading: 0,
  mode: 'idle',
};

const lassoState = {
  active: false,
  drawing: false,
  tempPoints: [],
};
let lastTileErrorAt = 0;
let currentTileProviderIndex = 0;
let tileFailureCount = 0;
let suppressTileLoadedLogUntil = 0;

const MATIARI_DISCOVERY_QUERIES = [
  {
    name: 'Matiari Ferry Ghat',
    queries: [
      'Matiari Ferry Ghat, Nadia, West Bengal, India',
      'Matiari ferry ghat 741153',
      'ferry ghat Matiari Nadia',
    ],
    category: 'transit',
  },
  {
    name: 'Matiari Bazar',
    queries: [
      'Matiari Bazar, Nadia, West Bengal, India',
      'Matiari bazar 741153',
      'bazaar Matiari Nadia',
      'market Matiari Nadia',
    ],
    category: 'shop',
  },
  {
    name: 'Matiari Hanuman Mandir',
    queries: [
      'Hanuman Mandir, Matiari, Nadia, West Bengal, India',
      'Hanuman temple Matiari Nadia',
      'Mahavir Mandir Matiari Nadia',
    ],
    category: 'worship',
  },
  {
    name: 'Matiari Kali Mandir',
    queries: [
      'Kali Mandir, Matiari, Nadia, West Bengal, India',
      'Kali temple Matiari Nadia',
      'Kalitala Matiari Nadia',
    ],
    category: 'worship',
  },
];

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const TILE_PROVIDERS = [
  {
    name: 'osm-standard',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: {
      subdomains: 'abc',
      maxZoom: 20,
      detectRetina: true,
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
  {
    name: 'osm-de',
    url: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
    options: {
      maxZoom: 19,
      detectRetina: true,
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
  {
    name: 'carto-voyager',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    options: {
      subdomains: 'abcd',
      maxZoom: 20,
      detectRetina: true,
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    },
  },
];

const map = L.map(mapCanvas, {
  zoomControl: false,
  preferCanvas: false,
}).setView([23.622, 88.123], 14);

L.control.zoom({
  position: 'topright',
}).addTo(map);

discoverState.markers = L.layerGroup().addTo(map);

let tileLayer = null;

function attachTileLayer(layer) {
  layer.on('loading', () => {
    if (Date.now() >= suppressTileLoadedLogUntil) {
      debug.add('warn', `tiles loading (${TILE_PROVIDERS[currentTileProviderIndex].name})`);
    }
  });
  layer.on('load', () => {
    tileFailureCount = 0;
    if (Date.now() >= suppressTileLoadedLogUntil) {
      debug.add('ok', `tiles loaded (${TILE_PROVIDERS[currentTileProviderIndex].name})`);
    }
  });
  layer.on('tileerror', (event) => {
    tileFailureCount += 1;
    const now = Date.now();
    if (now - lastTileErrorAt >= 4000) {
      lastTileErrorAt = now;
      const url = event?.tile?.src || 'unknown tile';
      debug.add('error', `tile failed to load (${TILE_PROVIDERS[currentTileProviderIndex].name}): ${url}`);
    }
    if (tileFailureCount >= 6) {
      switchTileProvider('auto-fallback');
    }
  });
}

function buildTileLayer(index) {
  const provider = TILE_PROVIDERS[index];
  const layer = L.tileLayer(provider.url, provider.options);
  attachTileLayer(layer);
  return layer;
}

function switchTileProvider(reason = 'manual') {
  const nextIndex = (currentTileProviderIndex + 1) % TILE_PROVIDERS.length;
  if (nextIndex === currentTileProviderIndex) return;
  currentTileProviderIndex = nextIndex;
  tileFailureCount = 0;
  suppressTileLoadedLogUntil = Date.now() + 2500;
  if (tileLayer) {
    map.removeLayer(tileLayer);
  }
  tileLayer = buildTileLayer(currentTileProviderIndex);
  tileLayer.addTo(map);
  debug.add('warn', `switched map style -> ${TILE_PROVIDERS[currentTileProviderIndex].name} (${reason})`);
}

tileLayer = buildTileLayer(currentTileProviderIndex);
tileLayer.addTo(map);

function syncViewportHeight() {
  const height = window.innerHeight || document.documentElement.clientHeight || 0;
  if (height > 0) {
    mapNode.style.height = `${height}px`;
    debug.add('warn', `viewport height sync -> ${height}px`);
  }
}

function createDefs() {
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

  const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
  pattern.setAttribute('id', 'diagonal-fill');
  pattern.setAttribute('patternUnits', 'userSpaceOnUse');
  pattern.setAttribute('width', '14');
  pattern.setAttribute('height', '14');
  pattern.setAttribute('patternTransform', 'rotate(45)');

  const patternBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  patternBg.setAttribute('width', '14');
  patternBg.setAttribute('height', '14');
  patternBg.setAttribute('fill', 'rgba(255, 140, 0, 0.08)');
  pattern.appendChild(patternBg);

  const patternLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  patternLine.setAttribute('x1', '0');
  patternLine.setAttribute('y1', '0');
  patternLine.setAttribute('x2', '0');
  patternLine.setAttribute('y2', '14');
  patternLine.setAttribute('stroke', 'rgba(255, 255, 255, 0.32)');
  patternLine.setAttribute('stroke-width', '4');
  pattern.appendChild(patternLine);

  defs.appendChild(pattern);
  return defs;
}

function pointsToSvgString(points) {
  return points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
}

function latLngsToLayerPoints() {
  return drawState.points.map((latLng) => map.latLngToContainerPoint(latLng));
}

function logSnapshot(label) {
  const rect = mapNode.getBoundingClientRect();
  const snapshot = [
    label,
    `map=${Math.round(rect.width)}x${Math.round(rect.height)}`,
    `zoom=${map.getZoom()}`,
    `points=${drawState.points.length}`,
    `mode=${drawState.addPointMode ? 'add' : 'view'}`,
    `center=${map.getCenter().lat.toFixed(5)},${map.getCenter().lng.toFixed(5)}`,
  ].join(' ');
  if (snapshot !== lastSnapshot) {
    lastSnapshot = snapshot;
    debug.add('warn', snapshot);
  }
}

function renderOverlay() {
  const rect = mapNode.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  const layerPoints = latLngsToLayerPoints();

  drawOverlay.setAttribute('width', String(width));
  drawOverlay.setAttribute('height', String(height));
  drawOverlay.setAttribute('viewBox', `0 0 ${width} ${height}`);
  drawOverlay.setAttribute('preserveAspectRatio', 'none');
  drawOverlay.innerHTML = '';
  drawOverlay.appendChild(createDefs());

  if (layerPoints.length >= 3) {
    const fillPolygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    fillPolygon.setAttribute('points', pointsToSvgString(layerPoints));
    fillPolygon.setAttribute('class', 'shapeFill');
    fillPolygon.setAttribute('fill', 'url(#diagonal-fill)');
    drawOverlay.appendChild(fillPolygon);
  }

  if (layerPoints.length >= 2) {
    const baseLine = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    baseLine.setAttribute('points', pointsToSvgString(layerPoints));
    baseLine.setAttribute('class', 'shapeLine');
    drawOverlay.appendChild(baseLine);

    const dashLine = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    dashLine.setAttribute('points', pointsToSvgString(layerPoints));
    dashLine.setAttribute('class', 'shapeDash');
    drawOverlay.appendChild(dashLine);
  }

  if (lassoState.tempPoints.length >= 2) {
    const previewLine = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    previewLine.setAttribute('points', pointsToSvgString(lassoState.tempPoints));
    previewLine.setAttribute('class', 'shapeLine');
    previewLine.setAttribute('stroke-width', '4');
    drawOverlay.appendChild(previewLine);

    const previewDash = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    previewDash.setAttribute('points', pointsToSvgString(lassoState.tempPoints));
    previewDash.setAttribute('class', 'shapeDash');
    previewDash.setAttribute('stroke-width', '2');
    drawOverlay.appendChild(previewDash);
  }

  layerPoints.forEach((point) => {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', point.x);
    dot.setAttribute('cy', point.y);
    dot.setAttribute('r', '6');
    dot.setAttribute('class', 'shapePoint');
    drawOverlay.appendChild(dot);
  });

  debug.add('ok', `overlay render -> ${width}x${height} with ${drawState.points.length} point(s)`);
}

function updateDrawUi() {
  addPointButton.classList.toggle('active', drawState.addPointMode);
  scanLassoButton.classList.toggle('active', lassoState.active);
  drawStatus.classList.toggle('active', drawState.addPointMode);
  drawOverlay.classList.toggle('lassoActive', lassoState.active);
  if (lassoState.active) {
    drawStatus.textContent = `Mode: Lasso | Hold and drag | Points: ${drawState.points.length}`;
  } else {
    drawStatus.textContent = `Mode: ${drawState.addPointMode ? 'Add Point' : 'View'} | Points: ${drawState.points.length} | Ctrl+Z undo`;
  }
  mapCanvas.style.cursor = drawState.addPointMode || lassoState.active ? 'crosshair' : '';
}

function addPoint(latlng) {
  drawState.points.push(latlng);
  renderOverlay();
  updateDrawUi();
  debug.add('ok', `point added -> ${latlng.lat.toFixed(5)},${latlng.lng.toFixed(5)}`);
  logSnapshot('add-point');
}

function removePoint() {
  if (!drawState.points.length) {
    debug.add('warn', 'remove ignored: no points');
    return;
  }
  const removed = drawState.points.pop();
  renderOverlay();
  updateDrawUi();
  debug.add('warn', `point removed -> ${removed.lat.toFixed(5)},${removed.lng.toFixed(5)}`);
  logSnapshot('remove-point');
}

function getOverlayPoint(event) {
  const rect = drawOverlay.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function startLasso(point) {
  lassoState.drawing = true;
  lassoState.tempPoints = [point];
  map.dragging.disable();
  map.doubleClickZoom.disable();
  renderOverlay();
  debug.add('ok', `lasso start -> ${Math.round(point.x)},${Math.round(point.y)}`);
}

function extendLasso(point) {
  const last = lassoState.tempPoints[lassoState.tempPoints.length - 1];
  const dx = point.x - last.x;
  const dy = point.y - last.y;
  if ((dx * dx) + (dy * dy) < 16) return;
  lassoState.tempPoints.push(point);
  renderOverlay();
}

async function finishLasso() {
  if (!lassoState.drawing) return;
  lassoState.drawing = false;
  map.dragging.enable();
  map.doubleClickZoom.enable();

  if (lassoState.tempPoints.length >= 3) {
    drawState.points = lassoState.tempPoints.map((point) => map.containerPointToLatLng(point));
    debug.add('ok', `lasso complete -> ${drawState.points.length} points`);
    lassoState.tempPoints = [];
    renderOverlay();
    updateDrawUi();
    await fetchAreaDetails('area');
    return;
  }

  lassoState.tempPoints = [];
  renderOverlay();
  updateDrawUi();
  debug.add('warn', 'lasso ignored: need a larger gesture');
}

async function searchLocation(query, limit = 1, signal, options = {}) {
  const params = new URLSearchParams({
    format: 'jsonv2',
    limit: String(limit),
    addressdetails: '1',
    q: query,
  });

  if (options.viewbox) {
    params.set('viewbox', options.viewbox);
    params.set('bounded', '1');
  }

  const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
    signal,
  });
  if (!response.ok) {
    throw new Error(`search failed with ${response.status}`);
  }
  const results = await response.json();
  if (!Array.isArray(results)) {
    throw new Error('invalid search response');
  }
  return results;
}

function buildSuggestionMeta(item) {
  const parts = [];
  if (item.type) parts.push(item.type);
  if (item.address?.city) parts.push(item.address.city);
  else if (item.address?.town) parts.push(item.address.town);
  else if (item.address?.village) parts.push(item.address.village);
  if (item.address?.state) parts.push(item.address.state);
  if (item.address?.country) parts.push(item.address.country);
  return parts.join(' • ');
}

function hideSuggestions() {
  searchState.items = [];
  searchState.activeIndex = -1;
  searchSuggestions.classList.remove('visible');
  searchSuggestions.innerHTML = '';
}

function pointInPolygon(latlng, polygon) {
  let inside = false;
  const x = latlng.lng;
  const y = latlng.lat;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pickCategory(tags = {}) {
  if (tags.amenity === 'school' || tags.amenity === 'college' || tags.amenity === 'university') return 'education';
  if (tags.amenity === 'hospital' || tags.amenity === 'clinic' || tags.healthcare) return 'health';
  if (tags.amenity === 'bus_station' || tags.highway === 'bus_stop' || tags.public_transport || tags.railway) return 'transit';
  if (tags.amenity === 'restaurant' || tags.amenity === 'cafe' || tags.amenity === 'fast_food') return 'food';
  if (tags.shop) return 'shop';
  if (tags.amenity === 'place_of_worship' || tags.religion) return 'worship';
  if (tags.office === 'government' || tags.amenity === 'community_centre' || tags.amenity === 'townhall' || tags.government) return 'civic';
  if (tags.natural || tags.waterway || tags.man_made === 'water_tower' || tags.man_made === 'water_well') return 'resource';
  if (tags.tourism || tags.historic) return 'landmark';
  if (tags.leisure || tags.amenity === 'park') return 'leisure';
  if (tags.amenity) return tags.amenity;
  if (tags.place || tags.highway || tags.man_made) return 'local-node';
  return 'other';
}

function buildFeatureName(item) {
  return item.seedName || item.tags?.name || item.tags?.brand || item.tags?.operator || `${pickCategory(item.tags)} point`;
}

function hasDisplayName(item) {
  return Boolean(item.seedName || item.tags?.name || item.tags?.brand || item.tags?.operator);
}

function countByCategory(items) {
  const counts = new Map();
  items.forEach((item) => {
    const category = pickCategory(item.tags);
    counts.set(category, (counts.get(category) || 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function calculateBearing(from, to) {
  const lat1 = (from.lat * Math.PI) / 180;
  const lat2 = (to.lat * Math.PI) / 180;
  const deltaLon = ((to.lng - from.lng) * Math.PI) / 180;
  const y = Math.sin(deltaLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLon);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
}

function createUserLocationIcon(heading) {
  return L.divIcon({
    className: 'userLocationIcon',
    html: `
      <div class="userLocationMarker" style="transform: rotate(${heading}deg);">
        <div class="userLocationArrow"></div>
        <div class="userLocationDot"></div>
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

function ensureLocationLayers() {
  if (!locationState.marker) {
    locationState.marker = L.marker(map.getCenter(), {
      icon: createUserLocationIcon(locationState.heading),
      zIndexOffset: 1000,
    }).addTo(map);
  }

  if (!locationState.accuracyCircle) {
    locationState.accuracyCircle = L.circle(map.getCenter(), {
      radius: 1,
      color: '#2ba7ff',
      weight: 1,
      fillColor: '#2ba7ff',
      fillOpacity: 0.12,
    }).addTo(map);
  }
}

function updateLocationMarker(latlng, accuracy, heading) {
  ensureLocationLayers();
  locationState.marker.setLatLng(latlng);
  locationState.marker.setIcon(createUserLocationIcon(heading));
  locationState.accuracyCircle.setLatLng(latlng);
  locationState.accuracyCircle.setRadius(Math.max(accuracy || 1, 1));
}

function stopLocationWatch() {
  if (locationState.watchId !== null) {
    navigator.geolocation.clearWatch(locationState.watchId);
    locationState.watchId = null;
  }
  if (locationState.marker) {
    map.removeLayer(locationState.marker);
    locationState.marker = null;
  }
  if (locationState.accuracyCircle) {
    map.removeLayer(locationState.accuracyCircle);
    locationState.accuracyCircle = null;
  }
  locationState.lastLatLng = null;
  locationState.mode = 'idle';
  showLocationButton.classList.remove('active');
  showLocationButton.textContent = 'Locate';
}

function applyPosition(position, sourceLabel) {
  const latlng = {
    lat: position.coords.latitude,
    lng: position.coords.longitude,
  };
  let heading = Number.isFinite(position.coords.heading) ? position.coords.heading : locationState.heading;
  if (!Number.isFinite(heading) || heading === 0) {
    if (locationState.lastLatLng) {
      heading = calculateBearing(locationState.lastLatLng, latlng);
    } else {
      heading = 0;
    }
  }
  locationState.heading = heading;
  locationState.lastLatLng = latlng;
  updateLocationMarker(latlng, position.coords.accuracy, heading);
  showLocationButton.textContent = 'Located';
  discoverStatus.textContent = `Your location ±${Math.round(position.coords.accuracy || 0)}m`;
  debug.add('ok', `${sourceLabel} -> ${latlng.lat.toFixed(5)},${latlng.lng.toFixed(5)} heading ${Math.round(heading)}deg`);
  if (!map.getBounds().pad(-0.15).contains(latlng)) {
    map.setView([latlng.lat, latlng.lng], Math.max(map.getZoom(), 17));
  }
}

function beginHighAccuracyWatch() {
  if (locationState.watchId !== null) {
    navigator.geolocation.clearWatch(locationState.watchId);
    locationState.watchId = null;
  }

  locationState.mode = 'watch-high';
  debug.add('warn', 'starting high accuracy location watch');
  discoverStatus.textContent = 'Tracking your location...';

  locationState.watchId = navigator.geolocation.watchPosition(
    (position) => {
      applyPosition(position, 'location watch');
    },
    (error) => {
      debug.add('error', `location watch failed: ${error.message}`);
      if (locationState.mode === 'watch-high') {
        discoverStatus.textContent = `Location watch issue: ${error.message}`;
      }
    },
    {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 30000,
    },
  );
}

function startLocationWatch() {
  if (!navigator.geolocation) {
    debug.add('error', 'geolocation not supported');
    discoverStatus.textContent = 'Geolocation not supported';
    return;
  }
  if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    debug.add('error', 'geolocation requires https or localhost on this browser');
    discoverStatus.textContent = 'Location needs HTTPS or localhost on Android browser';
    return;
  }
  if (locationState.watchId !== null) {
    stopLocationWatch();
    return;
  }

  showLocationButton.classList.add('active');
  showLocationButton.textContent = 'Locating';
  locationState.mode = 'probe-low';
  discoverStatus.textContent = 'Getting quick Android location fix...';
  debug.add('warn', `location start secure=${window.isSecureContext} host=${location.hostname}`);

  navigator.geolocation.getCurrentPosition(
    (position) => {
      applyPosition(position, 'location probe');
      beginHighAccuracyWatch();
    },
    (error) => {
      debug.add('error', `location probe failed: ${error.message}`);
      discoverStatus.textContent = `Quick fix failed: ${error.message}. Retrying...`;
      locationState.mode = 'probe-fallback';
      navigator.geolocation.getCurrentPosition(
        (fallbackPosition) => {
          applyPosition(fallbackPosition, 'location fallback');
          beginHighAccuracyWatch();
        },
        (fallbackError) => {
          debug.add('error', `location fallback failed: ${fallbackError.message}`);
          discoverStatus.textContent = `Location failed: ${fallbackError.message}`;
          stopLocationWatch();
        },
        {
          enableHighAccuracy: false,
          maximumAge: 60000,
          timeout: 45000,
        },
      );
    },
    {
      enableHighAccuracy: false,
      maximumAge: 15000,
      timeout: 15000,
    },
  );
}

function inferAreaTags(items) {
  const counts = Object.fromEntries(countByCategory(items));
  const tags = [];
  const total = items.length;

  if (total >= 25) tags.push('dense-poi-zone');
  if (total >= 10 && Object.keys(counts).length >= 4) tags.push('mixed-activity-cluster');
  if ((counts.food || 0) >= 4) tags.push('food-stretch');
  if ((counts.shop || 0) >= 5) tags.push('market-pocket');
  if ((counts.transit || 0) >= 2) tags.push('transit-node');
  if ((counts.landmark || 0) >= 2) tags.push('landmark-corridor');
  if ((counts.education || 0) >= 2) tags.push('education-pocket');
  if ((counts.health || 0) >= 2) tags.push('health-access-zone');
  if ((counts.leisure || 0) >= 2) tags.push('leisure-band');
  if ((counts.worship || 0) >= 2) tags.push('worship-cluster');
  if ((counts.civic || 0) >= 1) tags.push('civic-node');
  if ((counts.resource || 0) >= 1) tags.push('water-resource-point');
  if ((counts['local-node'] || 0) >= 3) tags.push('village-node-cluster');
  if (!tags.length && total > 0) tags.push('local-activity-point');

  return tags;
}

function dedupeDiscoveredItems(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.type || 'x'}:${item.id || item.seedName || `${item.lat},${item.lon}`}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getMarkerColor(category) {
  return category === 'food' ? '#ff9854'
    : category === 'shop' ? '#ffe26d'
    : category === 'transit' ? '#73c8ff'
    : category === 'landmark' ? '#d0a3ff'
    : category === 'health' ? '#8cffb1'
    : category === 'worship' ? '#f6b0ff'
    : category === 'civic' ? '#9dc6ff'
    : category === 'resource' ? '#6ff0de'
    : '#ffffff';
}

function currentScanCenter(mode) {
  if (mode === 'area' && drawState.points.length) {
    const lat = drawState.points.reduce((sum, point) => sum + point.lat, 0) / drawState.points.length;
    const lng = drawState.points.reduce((sum, point) => sum + point.lng, 0) / drawState.points.length;
    return { lat, lng };
  }
  const center = map.getCenter();
  return { lat: center.lat, lng: center.lng };
}

function buildLocalViewbox(center, deltaLat = 0.08, deltaLng = 0.08) {
  const left = center.lng - deltaLng;
  const right = center.lng + deltaLng;
  const top = center.lat + deltaLat;
  const bottom = center.lat - deltaLat;
  return `${left},${top},${right},${bottom}`;
}

function isNearMatiari(mode) {
  const center = currentScanCenter(mode);
  return Math.abs(center.lat - 23.66) < 0.2 && Math.abs(center.lng - 88.35) < 0.2;
}

async function resolveSeededLandmark(entry, searchOptions) {
  for (const query of entry.queries) {
    try {
      const results = await searchLocation(query, 3, undefined, searchOptions);
      if (!results.length) continue;
      const result = results[0];
      return {
        type: 'seed',
        id: entry.name,
        lat: Number(result.lat),
        lon: Number(result.lon),
        tags: {
          name: entry.name,
          amenity: entry.category === 'worship' ? 'place_of_worship' : undefined,
          shop: entry.category === 'shop' ? 'yes' : undefined,
          highway: entry.category === 'transit' ? 'bus_stop' : undefined,
        },
        seedName: entry.name,
        seedCategory: entry.category,
      };
    } catch (error) {
      debug.add('warn', `seed query failed: ${query} -> ${error.message}`);
    }
  }
  return null;
}

async function fetchSeededLandmarks(mode = 'view') {
  const center = currentScanCenter(mode);
  const searchOptions = {
    viewbox: buildLocalViewbox(center),
  };

  const settled = await Promise.allSettled(
    MATIARI_DISCOVERY_QUERIES.map((entry) => resolveSeededLandmark(entry, searchOptions)),
  );

  return settled
    .filter((item) => item.status === 'fulfilled' && item.value)
    .map((item) => item.value);
}

async function fetchOverpassPayload(query) {
  let lastError = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      debug.add('warn', `trying map discovery source -> ${endpoint}`);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=UTF-8',
        },
        body: query,
      });

      if (!response.ok) {
        throw new Error(`overpass failed with ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      lastError = error;
      debug.add('error', `map discovery source failed: ${endpoint} -> ${error.message}`);
    }
  }

  throw lastError || new Error('all map discovery sources failed');
}

function renderDiscoverPanel(items, mode) {
  const categories = countByCategory(items);
  const areaTags = inferAreaTags(items);
  const topLines = categories.slice(0, 4).map(([name, count]) => `${name}:${count}`).join(' | ');

  discoverSummary.textContent = items.length
    ? `${items.length} mapped details found in ${mode}. Top mix: ${topLines || 'n/a'}. Auto tags below are heuristic area-discovery hints, not ground truth.`
    : `No POIs found in ${mode}. Try zooming out or scanning a larger area.`;

  discoverTags.innerHTML = '';
  areaTags.forEach((tag) => {
    const chip = document.createElement('div');
    chip.className = 'discoverTag';
    chip.textContent = tag;
    discoverTags.appendChild(chip);
  });

  discoverList.innerHTML = '';
  items.slice(0, 18).forEach((item) => {
    const row = document.createElement('div');
    row.className = 'discoverItem';
    row.innerHTML = `
      <div class="discoverItemTitle">${buildFeatureName(item)}</div>
      <div class="discoverItemMeta">${pickCategory(item.tags)} | ${item.tags?.amenity || item.tags?.shop || item.tags?.tourism || item.tags?.historic || item.tags?.leisure || 'untagged detail'}</div>
    `;
    discoverList.appendChild(row);
  });
}

function getBoundsQueryPart() {
  const bounds = map.getBounds();
  return `(${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()})`;
}

function polygonBoundingBox(points) {
  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  return `(${Math.min(...lats)},${Math.min(...lngs)},${Math.max(...lats)},${Math.max(...lngs)})`;
}

async function fetchAreaDetails(mode) {
  const usePolygon = mode === 'area';
  if (usePolygon && drawState.points.length < 3) {
    debug.add('warn', 'scan area ignored: need at least 3 points');
    discoverStatus.textContent = 'Need at least 3 points for area scan';
    return;
  }

  discoverState.loading = true;
  discoverState.mode = mode;
  discoverStatus.textContent = mode === 'area' ? 'Scanning drawn area...' : 'Scanning current view...';
  discoverSummary.textContent = 'Collecting OSM details and inferring area tags...';
  discoverTags.innerHTML = '';
  discoverList.innerHTML = '';

  const bbox = usePolygon ? polygonBoundingBox(drawState.points) : getBoundsQueryPart();
  const query = `
[out:json][timeout:20];
(
  node["amenity"]${bbox};
  node["shop"]${bbox};
  node["office"]${bbox};
  node["government"]${bbox};
  node["tourism"]${bbox};
  node["leisure"]${bbox};
  node["historic"]${bbox};
  node["healthcare"]${bbox};
  node["public_transport"]${bbox};
  node["railway"]${bbox};
  node["highway"="bus_stop"]${bbox};
  node["place"]${bbox};
  node["religion"]${bbox};
  node["natural"]${bbox};
  node["waterway"]${bbox};
  node["man_made"]${bbox};
  way["amenity"]${bbox};
  way["shop"]${bbox};
  way["office"]${bbox};
  way["government"]${bbox};
  way["tourism"]${bbox};
  way["leisure"]${bbox};
  way["historic"]${bbox};
  way["healthcare"]${bbox};
  way["public_transport"]${bbox};
  way["railway"]${bbox};
  way["highway"="bus_stop"]${bbox};
  way["place"]${bbox};
  way["religion"]${bbox};
  way["natural"]${bbox};
  way["waterway"]${bbox};
  way["man_made"]${bbox};
);
out center tags;
`;

  try {
    const payload = await fetchOverpassPayload(query);
    let items = dedupeDiscoveredItems((payload.elements || []).map((item) => ({
      ...item,
      lat: item.lat ?? item.center?.lat,
      lon: item.lon ?? item.center?.lon,
    })).filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lon)));

    if (usePolygon) {
      items = items.filter((item) => pointInPolygon({ lat: item.lat, lng: item.lon }, drawState.points));
    }

    if ((!items.length || items.length < 3) && isNearMatiari(mode)) {
      debug.add('warn', 'generic scan sparse near Matiari, trying seeded landmarks');
      const seededItems = await fetchSeededLandmarks(mode);
      items = dedupeDiscoveredItems([...items, ...seededItems]);
    }

    discoverState.items = items;
    discoverState.markers.clearLayers();

    items.forEach((item) => {
      const category = item.seedCategory || pickCategory(item.tags);
      const color = getMarkerColor(category);
      const marker = L.circleMarker([item.lat, item.lon], {
        radius: item.seedName ? 7 : 5,
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: item.seedName ? 0.55 : 0.35,
      });
      const featureName = buildFeatureName(item);
      marker.bindPopup(`<strong>${featureName}</strong><br>${category}`);
      if (hasDisplayName(item)) {
        marker.bindTooltip(featureName, {
          permanent: true,
          direction: 'top',
          offset: [0, -10],
          className: 'detectedLocationLabel',
        });
      }
      marker.addTo(discoverState.markers);
    });

    renderDiscoverPanel(items, mode);
    discoverStatus.textContent = `${items.length} details found`;
    debug.add('ok', `discover ${mode} -> ${items.length} items`);
  } catch (error) {
    debug.add('error', `discover ${mode} failed: ${error.message}`);

    if (isNearMatiari(mode)) {
      debug.add('warn', 'trying Matiari named landmark fallback after discovery failure');
      const seededItems = await fetchSeededLandmarks(mode);

      if (seededItems.length) {
        discoverState.items = seededItems;
        discoverState.markers.clearLayers();

        seededItems.forEach((item) => {
          const category = item.seedCategory || pickCategory(item.tags);
          const color = getMarkerColor(category);
          const marker = L.circleMarker([item.lat, item.lon], {
            radius: 7,
            color,
            weight: 2,
            fillColor: color,
            fillOpacity: 0.55,
          });
          const featureName = buildFeatureName(item);
          marker.bindPopup(`<strong>${featureName}</strong><br>${category}`);
          marker.bindTooltip(featureName, {
            permanent: true,
            direction: 'top',
            offset: [0, -10],
            className: 'detectedLocationLabel',
          });
          marker.addTo(discoverState.markers);
        });

        renderDiscoverPanel(seededItems, 'matiari-fallback');
        discoverStatus.textContent = `${seededItems.length} named Matiari landmarks found`;
        discoverSummary.textContent = 'Generic area discovery failed, but named Matiari fallback landmarks were recovered and marked on the map.';
        return;
      }
    }

    discoverStatus.textContent = 'Discovery failed';
    discoverSummary.textContent = `Discovery failed: ${error.message}`;
  } finally {
    discoverState.loading = false;
  }
}

function renderSuggestions() {
  searchSuggestions.innerHTML = '';
  if (!searchState.items.length) {
    searchSuggestions.classList.remove('visible');
    return;
  }

  searchState.items.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `suggestionItem${index === searchState.activeIndex ? ' active' : ''}`;
    button.innerHTML = `
      <span class="suggestionTitle">${item.display_name}</span>
      <span class="suggestionMeta">${buildSuggestionMeta(item)}</span>
    `;
    button.addEventListener('mousedown', (event) => {
      event.preventDefault();
    });
    button.addEventListener('click', () => {
      applySuggestion(item, 'suggestion');
    });
    searchSuggestions.appendChild(button);
  });

  searchSuggestions.classList.add('visible');
}

function applySuggestion(item, source) {
  const lat = Number(item.lat);
  const lng = Number(item.lon);
  searchInput.value = item.display_name;
  map.setView([lat, lng], 16);
  hideSuggestions();
  debug.add('ok', `${source} result -> ${lat.toFixed(5)},${lng.toFixed(5)}`);
  logSnapshot(source);
}

async function fetchSuggestions(query) {
  searchState.requestId += 1;
  const currentRequestId = searchState.requestId;

  if (searchState.abortController) {
    searchState.abortController.abort();
  }

  const abortController = new AbortController();
  searchState.abortController = abortController;

  try {
    const results = await searchLocation(query, 5, abortController.signal);
    if (currentRequestId !== searchState.requestId) return;
    searchState.items = results;
    searchState.activeIndex = results.length ? 0 : -1;
    renderSuggestions();
    debug.add('ok', `suggestions -> ${results.length} for "${query}"`);
  } catch (error) {
    if (error.name === 'AbortError') {
      return;
    }
    hideSuggestions();
    debug.add('error', `suggestions failed: ${error.message}`);
  }
}

function scheduleSuggestions() {
  const query = searchInput.value.trim();
  if (searchState.debounceId) {
    window.clearTimeout(searchState.debounceId);
  }
  if (query.length < 2) {
    hideSuggestions();
    return;
  }
  searchState.debounceId = window.setTimeout(() => {
    fetchSuggestions(query);
  }, 220);
}

syncViewportHeight();
debug.add('ok', 'leaflet loaded');

map.whenReady(() => {
  debug.add('ok', `map ready at ${map.getCenter().lat.toFixed(5)}, ${map.getCenter().lng.toFixed(5)}`);
  renderOverlay();
  logSnapshot('ready');
});

map.on('click', (event) => {
  if (!drawState.addPointMode) return;
  debug.add('ok', `map click -> ${event.latlng.lat.toFixed(5)},${event.latlng.lng.toFixed(5)}`);
  addPoint(event.latlng);
});

map.on('move zoom resize', () => {
  renderOverlay();
  logSnapshot('map-update');
});

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    debug.add('warn', 'search ignored: empty query');
    return;
  }
  debug.add('warn', `searching -> ${query}`);
  try {
    const results = await searchLocation(query, 1);
    if (!results.length) {
      throw new Error('location not found');
    }
    applySuggestion(results[0], 'search');
  } catch (error) {
    debug.add('error', `search failed: ${error.message}`);
  }
});

searchInput.addEventListener('input', () => {
  scheduleSuggestions();
});

searchInput.addEventListener('focus', () => {
  if (searchState.items.length) {
    renderSuggestions();
  }
});

searchInput.addEventListener('keydown', (event) => {
  if (!searchState.items.length) return;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    searchState.activeIndex = (searchState.activeIndex + 1) % searchState.items.length;
    renderSuggestions();
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    searchState.activeIndex = (searchState.activeIndex - 1 + searchState.items.length) % searchState.items.length;
    renderSuggestions();
    return;
  }

  if (event.key === 'Enter' && searchState.activeIndex >= 0) {
    event.preventDefault();
    applySuggestion(searchState.items[searchState.activeIndex], 'keyboard');
    return;
  }

  if (event.key === 'Escape') {
    hideSuggestions();
  }
});

document.addEventListener('click', (event) => {
  if (searchForm.contains(event.target)) return;
  hideSuggestions();
});

addPointButton.addEventListener('click', () => {
  lassoState.active = false;
  lassoState.tempPoints = [];
  drawState.addPointMode = !drawState.addPointMode;
  updateDrawUi();
  debug.add('ok', `add point mode -> ${drawState.addPointMode ? 'on' : 'off'}`);
  logSnapshot('toggle-add');
});

removePointButton.addEventListener('click', () => {
  removePoint();
});

scanViewButton.addEventListener('click', () => {
  fetchAreaDetails('view');
});

scanAreaButton.addEventListener('click', () => {
  fetchAreaDetails('area');
});

scanLassoButton.addEventListener('click', () => {
  drawState.addPointMode = false;
  lassoState.active = !lassoState.active;
  lassoState.tempPoints = [];
  updateDrawUi();
  discoverStatus.textContent = lassoState.active ? 'Lasso armed: hold and drag on map to scan' : 'Lasso off';
  debug.add('ok', `lasso mode -> ${lassoState.active ? 'on' : 'off'}`);
});

showLocationButton.addEventListener('click', () => {
  startLocationWatch();
});

drawOverlay.addEventListener('pointerdown', (event) => {
  if (!lassoState.active) return;
  event.preventDefault();
  drawOverlay.setPointerCapture(event.pointerId);
  startLasso(getOverlayPoint(event));
});

drawOverlay.addEventListener('pointermove', (event) => {
  if (!lassoState.active || !lassoState.drawing) return;
  event.preventDefault();
  extendLasso(getOverlayPoint(event));
});

drawOverlay.addEventListener('pointerup', async (event) => {
  if (!lassoState.active || !lassoState.drawing) return;
  event.preventDefault();
  extendLasso(getOverlayPoint(event));
  await finishLasso();
});

drawOverlay.addEventListener('pointercancel', async () => {
  await finishLasso();
});

discoverToggle.addEventListener('click', () => {
  const collapsed = discoverPanel.classList.toggle('collapsed');
  discoverToggle.textContent = collapsed ? 'Show' : 'Hide';
});

window.addEventListener('keydown', (event) => {
  const isUndo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z';
  if (!isUndo) return;
  event.preventDefault();
  removePoint();
});

window.addEventListener('resize', () => {
  syncViewportHeight();
  map.invalidateSize();
  renderOverlay();
  debug.add('warn', `resize -> ${window.innerWidth}x${window.innerHeight}`);
  logSnapshot('resize');
});

updateDrawUi();

window.setInterval(() => {
  logSnapshot('poll');
}, 2500);
