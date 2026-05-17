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
    queueRuntimeLog(level, message);
  }

  return { add };
}

function queueRuntimeLog(level, message) {
  fetch('/api/log', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      source: 'client',
      level,
      message,
    }),
  }).catch(() => {});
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
const toggleViewButton = document.getElementById('toggle-view');
const switchSatelliteProviderButton = document.getElementById('switch-satellite-provider');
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
const trimSelectionButton = document.getElementById('trim-selection');
const showSelectButton = document.getElementById('show-select');
const selectionPanel = document.getElementById('selection-panel');
const selectionToggle = document.getElementById('selection-toggle');
const selectionCurrentButton = document.getElementById('selection-current');
const selectionStatus = document.getElementById('selection-status');
const selectionButtons = Array.from(document.querySelectorAll('.selectionBtn'));
const homeScreen = document.getElementById('home-screen');
const createdScreen = document.getElementById('created-screen');
const detailScreen = document.getElementById('detail-screen');
const editorScreen = document.getElementById('editor-screen');
const openEditorButton = document.getElementById('open-editor');
const openCreatedButton = document.getElementById('open-created');
const backHomeButton = document.getElementById('back-home');
const backHomeFromCreatedButton = document.getElementById('back-home-from-created');
const addMapFromCreatedButton = document.getElementById('add-map-from-created');
const importMapsButton = document.getElementById('import-maps-button');
const exportMapsButton = document.getElementById('export-maps-button');
const importMapsInput = document.getElementById('import-maps-input');
const createdMapsList = document.getElementById('created-maps-list');
const backToCreatedButton = document.getElementById('back-to-created');
const detailMapTitle = document.getElementById('detail-map-title');
const detailMapSummary = document.getElementById('detail-map-summary');
const detailStateNameInput = document.getElementById('detail-state-name');
const detailStateChip = document.getElementById('detail-state-chip');
const saveDetailMapButton = document.getElementById('save-detail-map');
const detailAiModel = document.getElementById('detail-ai-model');
const detailBuildEnhancedButton = document.getElementById('detail-build-enhanced');
const detailToggleEnhancedButton = document.getElementById('detail-toggle-enhanced');
const detailAiStatus = document.getElementById('detail-ai-status');
const detailToggleViewerButton = document.getElementById('detail-toggle-viewer');
const detailToggleBaseButton = document.getElementById('detail-toggle-base');
const detailSwitchProviderButton = document.getElementById('detail-switch-provider');
const detailHideRestButton = document.getElementById('detail-hide-rest');
const toolDefinePathButton = document.getElementById('tool-define-path');
const detailToolButtons = Array.from(document.querySelectorAll('.detailToolBtn'));
const detailSpotButtons = Array.from(document.querySelectorAll('[data-spot-type]'));
const snapPathButton = document.getElementById('snap-path');
const resetRouteButton = document.getElementById('reset-route');
const detectZonePathsButton = document.getElementById('detect-zone-paths');
const traceConnectPathsButton = document.getElementById('trace-connect-paths');
const finishPathButton = document.getElementById('finish-path');
const cancelToolButton = document.getElementById('cancel-tool');
const detailToolStatus = document.getElementById('detail-tool-status');
const detailEmpty = document.getElementById('detail-empty');
const detailForm = document.getElementById('detail-form');
const detailItemName = document.getElementById('detail-item-name');
const detailItemTag = document.getElementById('detail-item-tag');
const detailItemDetails = document.getElementById('detail-item-details');
const detailItemHeat = document.getElementById('detail-item-heat');
const detailItemHeatValue = document.getElementById('detail-item-heat-value');
const detailItemColor = document.getElementById('detail-item-color');
const detailItemOpacity = document.getElementById('detail-item-opacity');
const detailPathFields = document.getElementById('detail-path-fields');
const detailPathType = document.getElementById('detail-path-type');
const detailPathWidth = document.getElementById('detail-path-width');
const detailPathMarking = document.getElementById('detail-path-marking');
const detailPathRadius = document.getElementById('detail-path-radius');
const detailPathZoneEnabled = document.getElementById('detail-path-zone-enabled');
const detailRadiusFields = document.getElementById('detail-radius-fields');
const detailItemRadius = document.getElementById('detail-item-radius');
const detailItemShape = document.getElementById('detail-item-shape');
const deleteDetailItemButton = document.getElementById('delete-detail-item');
const detailMetaPanel = document.getElementById('detail-meta-panel');
const detailMapCanvas = document.getElementById('detail-map-canvas');
const editorSelectionSummary = document.getElementById('editor-selection-summary');
const trimModal = document.getElementById('trim-modal');
const trimResearch = document.getElementById('trim-research');
const trimTitleInput = document.getElementById('trim-title-input');
const trimCancelButton = document.getElementById('trim-cancel');
const trimSaveButton = document.getElementById('trim-save');
const discoverSummary = document.getElementById('discover-summary');
const discoverTags = document.getElementById('discover-tags');
const discoverList = document.getElementById('discover-list');

if (!window.L || !mapNode || !mapCanvas || !searchForm || !searchInput || !searchSuggestions || !drawOverlay || !toggleViewButton || !switchSatelliteProviderButton || !addPointButton || !removePointButton || !drawStatus || !scanViewButton || !scanAreaButton || !discoverStatus || !discoverPanel || !discoverToggle || !scanLassoButton || !showLocationButton || !trimSelectionButton || !showSelectButton || !selectionPanel || !selectionToggle || !selectionCurrentButton || !selectionStatus || !selectionButtons.length || !homeScreen || !createdScreen || !detailScreen || !editorScreen || !openEditorButton || !openCreatedButton || !backHomeButton || !backHomeFromCreatedButton || !addMapFromCreatedButton || !importMapsButton || !exportMapsButton || !importMapsInput || !createdMapsList || !backToCreatedButton || !detailMapTitle || !detailMapSummary || !detailStateNameInput || !detailStateChip || !saveDetailMapButton || !detailAiModel || !detailBuildEnhancedButton || !detailToggleEnhancedButton || !detailAiStatus || !detailToggleViewerButton || !detailToggleBaseButton || !detailSwitchProviderButton || !detailHideRestButton || !toolDefinePathButton || !detailToolButtons.length || !detailSpotButtons.length || !snapPathButton || !resetRouteButton || !detectZonePathsButton || !traceConnectPathsButton || !finishPathButton || !cancelToolButton || !detailToolStatus || !detailEmpty || !detailForm || !detailItemName || !detailItemTag || !detailItemDetails || !detailItemHeat || !detailItemHeatValue || !detailItemColor || !detailItemOpacity || !detailPathFields || !detailPathType || !detailPathWidth || !detailPathMarking || !detailPathRadius || !detailPathZoneEnabled || !detailRadiusFields || !detailItemRadius || !detailItemShape || !deleteDetailItemButton || !detailMetaPanel || !detailMapCanvas || !editorSelectionSummary || !trimModal || !trimResearch || !trimTitleInput || !trimCancelButton || !trimSaveButton || !discoverSummary || !discoverTags || !discoverList) {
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
const selectionState = {
  presetVisible: false,
  shapeType: null,
  radiusMeters: 0,
  center: null,
  handleMarker: null,
  resizeMarker: null,
  draggingCustom: false,
  customReferenceCenter: null,
};
const controlState = {
  activeScreen: 'home',
  createdMaps: [],
  selectedMapId: null,
  pendingTrim: null,
  miniMaps: [],
};
const detailState = {
  activeMapId: null,
  mode: 'view',
  activeSpotType: null,
  viewerMode: false,
  hideRestMap: false,
  draftSourcePath: [],
  baseMode: 'street',
  providerIndex: 0,
  draftPath: [],
  selectedItem: null,
  map: null,
  boundaryLayer: null,
  maskLayer: null,
  pathDraftLayer: null,
  pathLayerGroup: null,
  spotLayerGroup: null,
  routeOverlayGroup: null,
  animatedDots: [],
  animationFrame: 0,
  dragLayerGroup: null,
  detailTileLayer: null,
  detailOverlayLayer: null,
  enhancedTileLayer: null,
  enhancedReady: false,
  enhancedVisible: false,
  enhancedJobId: '',
  enhancedNativeZoom: 0,
  enhancedSourceKey: '',
  enhancedAuto: false,
  autoEnhanceTimer: 0,
  autoEnhanceInFlightKey: '',
};
let lastTileErrorAt = 0;
let currentTileProviderIndex = 0;
let tileFailureCount = 0;
let suppressTileLoadedLogUntil = 0;
let currentViewMode = 'street';
const MAPTILER_KEY = window.MAPTILER_KEY || localStorage.getItem('maptiler-key') || 'nKPJrajOekNYIGTznwb0';
const MAPBOX_TOKEN = window.MAPBOX_TOKEN || localStorage.getItem('mapbox-token') || '';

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
const CREATED_MAPS_STORAGE_KEY = 'srf-created-maps-v1';
const SERVER_MAP_STORAGE_ENDPOINT = '/api/storage/maps';
const autosaveState = {
  timer: 0,
  inFlight: false,
  lastSavedHash: '',
  loadedFromServer: false,
  storageRoot: '',
};
const NAMED_LOCAL_MAP_KEY_PREFIX = 'srf-created-map::';

const TILE_PROVIDERS = [
  {
    name: 'osm-standard',
    mode: 'street',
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
    mode: 'street',
    url: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
    options: {
      maxZoom: 19,
      detectRetina: true,
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
  {
    name: 'carto-voyager',
    mode: 'street',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    options: {
      subdomains: 'abcd',
      maxZoom: 20,
      detectRetina: true,
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    },
  },
  ...(MAPTILER_KEY ? [{
    name: 'maptiler-satellite',
    label: 'MapTiler Satellite',
    mode: 'satellite',
    url: `https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg?key=${MAPTILER_KEY}`,
    options: {
      maxZoom: 22,
      maxNativeZoom: 22,
      tileSize: 512,
      zoomOffset: -1,
      detectRetina: true,
      attribution: '&copy; MapTiler &copy; OpenStreetMap contributors',
    },
  },
  {
    name: 'maptiler-hybrid',
    label: 'MapTiler Hybrid',
    mode: 'satellite',
    url: `https://api.maptiler.com/maps/hybrid/{z}/{x}/{y}.jpg?key=${MAPTILER_KEY}`,
    options: {
      maxZoom: 22,
      maxNativeZoom: 22,
      tileSize: 512,
      zoomOffset: -1,
      detectRetina: true,
      attribution: '&copy; MapTiler &copy; OpenStreetMap contributors',
    },
  }] : []),
  ...(MAPBOX_TOKEN ? [{
    name: 'mapbox-satellite',
    label: 'Mapbox Satellite',
    mode: 'satellite',
    url: `https://api.mapbox.com/styles/v1/mapbox/satellite-v9/tiles/256/{z}/{x}/{y}@2x?access_token=${MAPBOX_TOKEN}`,
    options: {
      maxZoom: 20,
      tileSize: 256,
      zoomOffset: 0,
      attribution: '&copy; Mapbox &copy; OpenStreetMap contributors',
    },
  }] : []),
  {
    name: 'esri-satellite',
    label: 'Esri Satellite',
    mode: 'satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 22,
      maxNativeZoom: 18,
      noWrap: true,
      attribution: 'Tiles &copy; Esri',
    },
  },
  {
    name: 'esri-hybrid',
    label: 'Esri Hybrid',
    mode: 'satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 22,
      maxNativeZoom: 18,
      noWrap: true,
      attribution: 'Tiles &copy; Esri',
    },
    overlayUrl: 'https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png',
    overlayOptions: {
      subdomains: 'abcd',
      maxZoom: 20,
      maxNativeZoom: 20,
      detectRetina: true,
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    },
  },
];

const map = L.map(mapCanvas, {
  zoomControl: false,
  preferCanvas: false,
}).setView([23.622, 88.123], 14);

const detailMap = L.map(detailMapCanvas, {
  zoomControl: true,
  preferCanvas: false,
}).setView([23.622, 88.123], 15);

function createZoomLevelControl(initialZoom) {
  const control = L.control({ position: 'topleft' });
  control.onAdd = () => {
    const node = L.DomUtil.create('div', 'leaflet-control-zoomlevel');
    node.textContent = `z${initialZoom}`;
    return node;
  };
  return control;
}

const mapZoomLevelControl = createZoomLevelControl(map.getZoom());
const detailZoomLevelControl = createZoomLevelControl(detailMap.getZoom());

L.control.zoom({
  position: 'topright',
}).addTo(map);
mapZoomLevelControl.addTo(map);
detailZoomLevelControl.addTo(detailMap);

discoverState.markers = L.layerGroup().addTo(map);
detailState.map = detailMap;
detailState.pathLayerGroup = L.layerGroup().addTo(detailMap);
detailState.routeOverlayGroup = L.layerGroup().addTo(detailMap);
detailState.spotLayerGroup = L.layerGroup().addTo(detailMap);
detailState.dragLayerGroup = L.layerGroup().addTo(detailMap);

let tileLayer = null;
let tileOverlayLayer = null;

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

function providerIndicesForMode(mode) {
  return TILE_PROVIDERS
    .map((provider, index) => ({ provider, index }))
    .filter((entry) => entry.provider.mode === mode)
    .map((entry) => entry.index);
}

function buildTileLayer(index) {
  const provider = TILE_PROVIDERS[index];
  const layer = L.tileLayer(provider.url, provider.options);
  attachTileLayer(layer);
  return layer;
}

function buildOverlayLayer(provider) {
  if (!provider.overlayUrl) return null;
  return L.tileLayer(provider.overlayUrl, provider.overlayOptions || provider.options);
}

function satelliteProviderIndices() {
  return providerIndicesForMode('satellite');
}

function providerLabel(index) {
  const provider = TILE_PROVIDERS[index];
  return provider?.label || provider?.name || 'Unknown';
}

function activeDetailProvider() {
  const index = detailState.baseMode === 'satellite'
    ? (providerIndicesForMode('satellite').includes(detailState.providerIndex) ? detailState.providerIndex : detailModeProviderIndex('satellite'))
    : detailModeProviderIndex('street');
  return { index, provider: TILE_PROVIDERS[index] };
}

function isEsriProvider(provider) {
  return Boolean(provider?.name && provider.name.startsWith('esri-'));
}

function detailEnhanceTargetZoom(provider) {
  if (isEsriProvider(provider)) return 18;
  const fallbackZoom = detailMap.getZoom();
  return Number(provider?.options?.maxNativeZoom || provider?.options?.maxZoom || fallbackZoom);
}

function detailBoundsKey(bounds) {
  return [
    bounds.getNorth().toFixed(4),
    bounds.getSouth().toFixed(4),
    bounds.getEast().toFixed(4),
    bounds.getWest().toFixed(4),
  ].join(':');
}

function detailEnhancedSourceKey(provider, bounds) {
  return [
    detailState.activeMapId || 'no-map',
    provider?.name || 'no-provider',
    detailEnhanceTargetZoom(provider),
    detailBoundsKey(bounds),
    detailAiModel.value,
  ].join('|');
}

function updateEnhancedButtonUi() {
  detailToggleEnhancedButton.disabled = !detailState.enhancedReady;
  detailToggleEnhancedButton.classList.toggle('active', detailState.enhancedVisible);
  detailToggleEnhancedButton.querySelector('span:last-child').textContent = detailState.enhancedVisible ? 'Hide Enhanced' : 'Show Enhanced';
}

function removeEnhancedLayer() {
  if (detailState.enhancedTileLayer) {
    detailMap.removeLayer(detailState.enhancedTileLayer);
    detailState.enhancedTileLayer = null;
  }
  detailState.enhancedVisible = false;
  updateEnhancedButtonUi();
}

function applyEnhancedLayer() {
  if (!detailState.enhancedReady || !detailState.enhancedJobId) return;
  removeEnhancedLayer();
  detailState.enhancedTileLayer = L.tileLayer(`/api/ai/tiles/${detailState.enhancedJobId}/{z}/{x}/{y}.jpg`, {
    maxZoom: 22,
    maxNativeZoom: detailState.enhancedNativeZoom || 22,
    tileSize: 256,
    opacity: 0.95,
    attribution: 'Enhanced locally',
  }).addTo(detailMap);
  detailState.enhancedVisible = true;
  updateEnhancedButtonUi();
}

function shouldShowEnhancedAtCurrentZoom() {
  return detailState.enhancedReady && detailMap.getZoom() > (detailState.enhancedNativeZoom || 22);
}

function syncAutoEnhancedVisibility() {
  if (!detailState.enhancedReady || !detailState.enhancedAuto) return;
  if (shouldShowEnhancedAtCurrentZoom()) {
    if (!detailState.enhancedVisible) {
      applyEnhancedLayer();
      detailAiStatus.textContent = `Enhanced overlay active from z${detailState.enhancedNativeZoom}.`;
    }
    return;
  }
  if (detailState.enhancedVisible) {
    removeEnhancedLayer();
    detailAiStatus.textContent = `Enhanced cache is ready and will auto-appear above z${detailState.enhancedNativeZoom}.`;
  }
}

function updateSatelliteProviderButton() {
  const satelliteActive = currentViewMode === 'satellite';
  switchSatelliteProviderButton.disabled = !satelliteProviderIndices().length;
  switchSatelliteProviderButton.textContent = `Satellite: ${providerLabel(currentTileProviderIndex)}`;
  switchSatelliteProviderButton.classList.toggle('active', satelliteActive);
}

function switchTileProvider(reason = 'manual') {
  const candidates = providerIndicesForMode(currentViewMode);
  if (!candidates.length) return;
  const currentPos = candidates.indexOf(currentTileProviderIndex);
  const nextIndex = candidates[(currentPos + 1 + candidates.length) % candidates.length];
  if (nextIndex === currentTileProviderIndex && reason !== 'set-mode') return;
  currentTileProviderIndex = nextIndex;
  tileFailureCount = 0;
  suppressTileLoadedLogUntil = Date.now() + 2500;
  if (tileLayer) {
    map.removeLayer(tileLayer);
  }
  if (tileOverlayLayer) {
    map.removeLayer(tileOverlayLayer);
    tileOverlayLayer = null;
  }
  tileLayer = buildTileLayer(currentTileProviderIndex);
  tileLayer.addTo(map);
  const provider = TILE_PROVIDERS[currentTileProviderIndex];
  tileOverlayLayer = buildOverlayLayer(provider);
  if (tileOverlayLayer) {
    tileOverlayLayer.addTo(map);
  }
  debug.add('warn', `switched map style -> ${TILE_PROVIDERS[currentTileProviderIndex].name} (${reason})`);
  updateViewButton();
  updateSatelliteProviderButton();
}

function setViewMode(mode) {
  currentViewMode = mode;
  const firstMatch = providerIndicesForMode(mode)[0];
  if (typeof firstMatch === 'number' && firstMatch !== currentTileProviderIndex) {
    currentTileProviderIndex = firstMatch;
  }
  switchTileProvider('set-mode');
}

function updateViewButton() {
  toggleViewButton.textContent = currentViewMode === 'satellite' ? 'Street View' : 'Satellite View';
}

function cycleSatelliteProvider() {
  const satellites = satelliteProviderIndices();
  if (!satellites.length) return;
  if (currentViewMode !== 'satellite') {
    currentTileProviderIndex = satellites[0];
    setViewMode('satellite');
    return;
  }
  switchTileProvider('satellite-cycle');
}

tileLayer = buildTileLayer(currentTileProviderIndex);
tileLayer.addTo(map);
detailState.detailTileLayer = L.tileLayer(TILE_PROVIDERS[0].url, TILE_PROVIDERS[0].options).addTo(detailMap);
updateViewButton();
updateSatelliteProviderButton();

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

function pointsToLatLngString(points) {
  return points.map((point) => `${point.lat.toFixed(5)},${point.lng.toFixed(5)}`).join(' | ');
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

function updateZoomBadges() {
  if (mapZoomLevelControl.getContainer()) {
    mapZoomLevelControl.getContainer().textContent = `z${map.getZoom()}`;
  }
  if (detailZoomLevelControl.getContainer()) {
    detailZoomLevelControl.getContainer().textContent = `z${detailMap.getZoom()}`;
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
  const hasAreaSelection = selectionState.shapeType !== null || drawState.points.length >= 3;
  addPointButton.classList.toggle('active', drawState.addPointMode);
  scanLassoButton.classList.toggle('active', lassoState.active);
  showSelectButton.classList.toggle('active', selectionState.presetVisible);
  drawStatus.classList.toggle('active', drawState.addPointMode);
  drawOverlay.classList.toggle('lassoActive', lassoState.active);
  removePointButton.disabled = !drawState.points.length;
  scanAreaButton.disabled = !hasAreaSelection;
  trimSelectionButton.disabled = !hasAreaSelection;
  selectionCurrentButton.disabled = !hasAreaSelection;
  if (lassoState.active) {
    drawStatus.textContent = `Lasso armed. Hold and drag on the map, then release to scan the captured area.`;
  } else {
    drawStatus.textContent = drawState.addPointMode
      ? `Boundary edit mode. Tap map points to trace the area. Ctrl+Z removes the last point.`
      : `View mode. ${drawState.points.length} boundary point(s) ready${hasAreaSelection ? ' for scan or trim.' : '.'}`;
  }
  mapCanvas.style.cursor = drawState.addPointMode || lassoState.active ? 'crosshair' : '';
  refreshSelectionHandle();
  updateEditorSelectionSummary();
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

function midpointLatLng(a, b) {
  return {
    lat: (a.lat + b.lat) / 2,
    lng: (a.lng + b.lng) / 2,
  };
}

function searchSegmentBoundaryIntersection(start, end, polygon) {
  const startInside = pointInPolygon(start, polygon);
  const endInside = pointInPolygon(end, polygon);
  if (startInside === endInside) return null;
  let insidePoint = startInside ? start : end;
  let outsidePoint = startInside ? end : start;
  for (let step = 0; step < 22; step += 1) {
    const mid = midpointLatLng(insidePoint, outsidePoint);
    if (pointInPolygon(mid, polygon) === startInside) {
      insidePoint = mid;
    } else {
      outsidePoint = mid;
    }
  }
  return insidePoint;
}

function clipPolylineToPolygon(points, polygon) {
  if (!Array.isArray(points) || points.length < 2 || !Array.isArray(polygon) || polygon.length < 3) return [];
  const chunks = [];
  let currentChunk = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    const startInside = pointInPolygon(start, polygon);
    const endInside = pointInPolygon(end, polygon);
    if (startInside && !currentChunk.length) {
      currentChunk.push(start);
    }
    if (startInside && endInside) {
      currentChunk.push(end);
      continue;
    }
    const crossing = searchSegmentBoundaryIntersection(start, end, polygon);
    if (startInside && crossing) {
      currentChunk.push(crossing);
      if (currentChunk.length >= 2) chunks.push(currentChunk);
      currentChunk = [];
      continue;
    }
    if (!startInside && endInside && crossing) {
      currentChunk = [crossing, end];
      continue;
    }
    if (!startInside && !endInside) {
      if (currentChunk.length >= 2) chunks.push(currentChunk);
      currentChunk = [];
    }
  }
  if (currentChunk.length >= 2) chunks.push(currentChunk);
  return chunks;
}

function classifyDetectedPath(tags = {}) {
  const highway = tags.highway || '';
  if (tags.indoor === 'yes' || highway === 'corridor') return 'corridor';
  if (['path', 'footway', 'track', 'bridleway'].includes(highway)) return 'small';
  if (['service', 'steps', 'pedestrian', 'living_street', 'cycleway'].includes(highway)) return 'shortcut';
  return 'main';
}

function prettyPathTypeName(pathType = 'main') {
  if (pathType === 'corridor') return 'Corridor Path';
  if (pathType === 'small') return 'Small Path';
  if (pathType === 'shortcut') return 'Shortcut Path';
  if (pathType === 'custom') return 'Custom Path';
  return 'Main Path';
}

function pathCenter(points = []) {
  return polygonCenter(points) || points[0] || null;
}

function pathLengthMeters(points = []) {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    total += map.distance(points[index - 1], points[index]);
  }
  return total;
}

function clonePathPoints(points = []) {
  return points.map((point) => ({ lat: Number(point.lat), lng: Number(point.lng) }))
    .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng));
}

function endpointDistance(a, b) {
  return map.distance(a, b);
}

function orientPathPoints(points, fromStart = false, matchPoint = null) {
  const cloned = clonePathPoints(points);
  if (!matchPoint || cloned.length < 2) return cloned;
  const startDistance = endpointDistance(cloned[0], matchPoint);
  const endDistance = endpointDistance(cloned[cloned.length - 1], matchPoint);
  if (fromStart) {
    return startDistance <= endDistance ? cloned : cloned.reverse();
  }
  return endDistance <= startDistance ? cloned : cloned.reverse();
}

function mergePathPair(aPoints, bPoints, threshold = 24) {
  const a = clonePathPoints(aPoints);
  const b = clonePathPoints(bPoints);
  if (a.length < 2 || b.length < 2) return null;
  const options = [
    { distance: endpointDistance(a[a.length - 1], b[0]), aReverse: false, bReverse: false },
    { distance: endpointDistance(a[a.length - 1], b[b.length - 1]), aReverse: false, bReverse: true },
    { distance: endpointDistance(a[0], b[0]), aReverse: true, bReverse: false },
    { distance: endpointDistance(a[0], b[b.length - 1]), aReverse: true, bReverse: true },
  ].sort((left, right) => left.distance - right.distance);
  const best = options[0];
  if (!best || best.distance > threshold) return null;
  const orientedA = best.aReverse ? a.reverse() : a;
  const orientedB = best.bReverse ? b.reverse() : b;
  return [...orientedA, ...orientedB.slice(1)];
}

function collapseDetectedMainPaths(paths = []) {
  const mainPaths = paths.filter((path) => (path.pathType || 'main') === 'main');
  const otherPaths = paths.filter((path) => (path.pathType || 'main') !== 'main');
  let changed = true;
  while (changed) {
    changed = false;
    outer:
    for (let i = 0; i < mainPaths.length; i += 1) {
      for (let j = i + 1; j < mainPaths.length; j += 1) {
        const merged = mergePathPair(mainPaths[i].points, mainPaths[j].points, 28);
        if (!merged) continue;
        mainPaths[i].points = merged;
        mainPaths[i].sourcePoints = clonePathPoints(merged);
        mainPaths[i].name = prettyPathTypeName('main');
        mainPaths.splice(j, 1);
        changed = true;
        break outer;
      }
    }
  }
  return [...mainPaths, ...otherPaths];
}

function latLngFromBoundsPixel(bounds, width, height, x, y) {
  const lng = bounds.west + (x / Math.max(1, width)) * (bounds.east - bounds.west);
  const lat = bounds.north - (y / Math.max(1, height)) * (bounds.north - bounds.south);
  return { lat, lng };
}

function buildPathEndpointGaps(savedMap) {
  const paths = savedMap?.mapDetails?.paths || [];
  const candidates = [];
  for (let i = 0; i < paths.length; i += 1) {
    for (let j = i + 1; j < paths.length; j += 1) {
      const left = paths[i];
      const right = paths[j];
      const leftType = left.pathType || 'main';
      const rightType = right.pathType || 'main';
      if (leftType === 'corridor' || leftType === 'shortcut' || rightType === 'corridor' || rightType === 'shortcut') {
        continue;
      }
      const options = [
        { a: left.points[0], b: right.points[0] },
        { a: left.points[0], b: right.points[right.points.length - 1] },
        { a: left.points[left.points.length - 1], b: right.points[0] },
        { a: left.points[left.points.length - 1], b: right.points[right.points.length - 1] },
      ].filter((option) => option.a && option.b)
        .map((option) => ({ ...option, distance: map.distance(option.a, option.b) }))
        .sort((a, b) => a.distance - b.distance);
      const best = options[0];
      if (!best || best.distance < 8 || best.distance > 85) continue;
      const midpoint = midpointLatLng(best.a, best.b);
      if (!pointInPolygon(midpoint, savedMap.points)) continue;
      candidates.push({
        start: best.a,
        end: best.b,
        distance: best.distance,
      });
    }
  }
  return candidates;
}

async function detectShortcutSegmentsFromTiles(savedMap) {
  const { provider } = activeDetailProvider();
  const polygonBounds = L.latLngBounds(savedMap.points.map((point) => [point.lat, point.lng]));
  const detectBounds = {
    north: polygonBounds.getNorth(),
    south: polygonBounds.getSouth(),
    east: polygonBounds.getEast(),
    west: polygonBounds.getWest(),
  };
  const payload = {
    mapId: savedMap.id,
    zoom: Math.min(18, detailEnhanceTargetZoom(provider)),
    provider: {
      name: provider.name,
      label: provider.label || provider.name,
      url: provider.url,
      options: provider.options || {},
    },
    bounds: detectBounds,
  };
  const response = await fetch('/api/ai/detect-shortcuts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || `shortcut detect failed with ${response.status}`);
  }
  return {
    bounds: detectBounds,
    width: result.width,
    height: result.height,
    segments: Array.isArray(result.segments) ? result.segments : [],
  };
}

function buildShortcutImports(savedMap, lineDetection) {
  const gaps = buildPathEndpointGaps(savedMap);
  if (!gaps.length || !lineDetection.segments.length) return [];
  const existingKeys = new Set(savedMap.mapDetails.paths.map((path) => pathKeyFromPoints(path.points)));
  const shortcutPaths = [];
  const confidenceWeight = {
    strong: 1,
    medium: 0.78,
    weak: 0.52,
  };
  gaps.forEach((gap) => {
    let best = null;
    lineDetection.segments.forEach((segment) => {
      const start = latLngFromBoundsPixel(lineDetection.bounds, lineDetection.width, lineDetection.height, segment.x1, segment.y1);
      const end = latLngFromBoundsPixel(lineDetection.bounds, lineDetection.width, lineDetection.height, segment.x2, segment.y2);
      if (!pointInPolygon(start, savedMap.points) || !pointInPolygon(end, savedMap.points)) return;
      const direct = map.distance(start, gap.start) + map.distance(end, gap.end);
      const reversed = map.distance(start, gap.end) + map.distance(end, gap.start);
      const baseScore = Math.min(direct, reversed);
      const confidence = segment.confidence || 'weak';
      const weight = confidenceWeight[confidence] || confidenceWeight.weak;
      const score = baseScore / weight;
      const threshold = confidence === 'strong' ? 86 : confidence === 'medium' ? 68 : 48;
      if (score > threshold) return;
      if (!best || score < best.score) {
        best = {
          start,
          end,
          score,
          confidence,
          confidenceScore: Number(segment.confidence_score) || 0,
          contrast: Number(segment.contrast) || 0,
          whitenessGain: Number(segment.whiteness_gain) || 0,
        };
      }
    });
    if (!best) return;
    const points = [best.start, best.end];
    const key = pathKeyFromPoints(points);
    if (!key || existingKeys.has(key)) return;
    const path = buildDetectedPath(points, { highway: 'path' }, savedMap);
    path.pathType = 'shortcut';
    applyPathTypePreset(path, 'shortcut', true);
    path.name = nextDetectedPathName('shortcut', savedMap);
    path.sourcePoints = clonePathPoints(points);
    path.details = `auto shortcut ${best.confidence} | contrast ${best.contrast.toFixed(1)} | whiteness ${best.whitenessGain.toFixed(1)}`;
    path.heat = best.confidence === 'strong' ? 76 : best.confidence === 'medium' ? 60 : 42;
    path.detectConfidence = best.confidence;
    path.detectScore = best.confidenceScore;
    shortcutPaths.push(path);
    existingKeys.add(key);
  });
  return shortcutPaths;
}

function pathSegmentDistanceMeters(pathA = [], pathB = []) {
  const centerA = pathCenter(pathA);
  const centerB = pathCenter(pathB);
  if (!centerA || !centerB) return Number.POSITIVE_INFINITY;
  return map.distance(centerA, centerB);
}

function basePathName(name = '') {
  return name.replace(/\s+\d+$/u, '').trim();
}

function findExamplePathForDetectedChunk(chunk, savedMap, fallbackType) {
  const existingPaths = savedMap?.mapDetails?.paths || [];
  if (!existingPaths.length) return null;
  let bestOverall = null;
  let bestTyped = null;
  const targetLength = pathLengthMeters(chunk);
  existingPaths.forEach((path) => {
    if (!Array.isArray(path.points) || path.points.length < 2) return;
    const distance = pathSegmentDistanceMeters(chunk, path.points);
    const exampleLength = pathLengthMeters(path.points);
    const lengthDelta = Math.abs(exampleLength - targetLength);
    const score = distance + (lengthDelta * 0.18);
    const candidate = { path, distance, score };
    if (!bestOverall || candidate.score < bestOverall.score) {
      bestOverall = candidate;
    }
    if ((path.pathType || 'main') === fallbackType && (!bestTyped || candidate.score < bestTyped.score)) {
      bestTyped = candidate;
    }
  });
  if (bestTyped && bestTyped.distance <= 240) return bestTyped.path;
  if (bestOverall && bestOverall.distance <= 110) return bestOverall.path;
  return null;
}

function nextDetectedPathName(pathType, savedMap, examplePath = null) {
  const existingPaths = savedMap?.mapDetails?.paths || [];
  const base = basePathName(examplePath?.name || prettyPathTypeName(pathType)) || prettyPathTypeName(pathType);
  const used = existingPaths
    .map((path) => path.name || '')
    .filter((name) => basePathName(name).toLowerCase() === base.toLowerCase()).length;
  return `${base} ${used + 1}`;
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

function createSelectionHandleIcon() {
  return L.divIcon({
    className: 'selectionHandleIcon',
    html: '<div class="selectionHandle"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function createSelectionResizeIcon() {
  return L.divIcon({
    className: 'selectionHandleIcon',
    html: '<div class="selectionHandle selectionResizeHandle"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function destinationPoint(latlng, bearingDeg, distanceMeters) {
  const radius = 6378137;
  const bearing = (bearingDeg * Math.PI) / 180;
  const lat1 = (latlng.lat * Math.PI) / 180;
  const lon1 = (latlng.lng * Math.PI) / 180;
  const angular = distanceMeters / radius;
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angular) +
    Math.cos(lat1) * Math.sin(angular) * Math.cos(bearing),
  );
  const lon2 = lon1 + Math.atan2(
    Math.sin(bearing) * Math.sin(angular) * Math.cos(lat1),
    Math.cos(angular) - Math.sin(lat1) * Math.sin(lat2),
  );
  return {
    lat: (lat2 * 180) / Math.PI,
    lng: (lon2 * 180) / Math.PI,
  };
}

function polygonCenter(points) {
  if (!points.length) return null;
  return {
    lat: points.reduce((sum, point) => sum + point.lat, 0) / points.length,
    lng: points.reduce((sum, point) => sum + point.lng, 0) / points.length,
  };
}

function saveCreatedMapsToStorage() {
  localStorage.setItem(CREATED_MAPS_STORAGE_KEY, JSON.stringify(controlState.createdMaps));
  persistNamedLocalMapEntries();
  queueServerAutosave('created-maps-updated');
}

function localMapStorageKey(savedMap = {}) {
  const name = String(savedMap.title || savedMap.id || 'untitled')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'untitled';
  return `${NAMED_LOCAL_MAP_KEY_PREFIX}${name}`;
}

function persistNamedLocalMapEntries() {
  const nextKeys = new Set(controlState.createdMaps.map((savedMap) => localMapStorageKey(savedMap)));
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || !key.startsWith(NAMED_LOCAL_MAP_KEY_PREFIX)) continue;
    if (!nextKeys.has(key)) {
      localStorage.removeItem(key);
      index -= 1;
    }
  }
  controlState.createdMaps.forEach((savedMap, index) => {
    localStorage.setItem(localMapStorageKey(savedMap), JSON.stringify({
      schemaVersion: 1,
      savedAt: new Date().toISOString(),
      order: index,
      map: savedMap,
    }));
  });
}

function saveSingleMapToLocalStorage(savedMap) {
  const key = localMapStorageKey(savedMap);
  localStorage.setItem(key, JSON.stringify({
    schemaVersion: 1,
    savedAt: new Date().toISOString(),
    map: savedMap,
  }));
  debug.add('ok', `saved local copy -> ${savedMap.title}`);
}

function hasLocalNamedSave(savedMap) {
  return Boolean(localStorage.getItem(localMapStorageKey(savedMap)));
}

function buildMapImageTags(savedMap = {}) {
  const isImaged = Boolean(savedMap.isImaged);
  return [
    isImaged ? 'Imaged Map' : 'Non-Imaged Map',
  ];
}

function metersPerDegreeLng(lat) {
  return 111320 * Math.cos((lat * Math.PI) / 180);
}

function latLngToLocalMeters(point, originLat) {
  return {
    x: point.lng * metersPerDegreeLng(originLat),
    y: point.lat * 111320,
  };
}

function localMetersToLatLng(point, originLat) {
  return {
    lat: point.y / 111320,
    lng: point.x / metersPerDegreeLng(originLat),
  };
}

function projectPointOnSegmentMeters(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSq = (dx * dx) + (dy * dy);
  if (!lengthSq) {
    return { x: start.x, y: start.y, t: 0, distance: Math.hypot(point.x - start.x, point.y - start.y) };
  }
  const t = Math.max(0, Math.min(1, (((point.x - start.x) * dx) + ((point.y - start.y) * dy)) / lengthSq));
  const projected = {
    x: start.x + (dx * t),
    y: start.y + (dy * t),
  };
  return {
    ...projected,
    t,
    distance: Math.hypot(point.x - projected.x, point.y - projected.y),
  };
}

function cleanupBoundaryPoints(points = []) {
  if (!Array.isArray(points) || points.length < 3) return Array.isArray(points) ? points : [];
  const normalized = points.map((point) => ({ lat: Number(point.lat), lng: Number(point.lng) }))
    .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng));
  if (normalized.length < 3) return normalized;
  const originLat = normalized.reduce((sum, point) => sum + point.lat, 0) / normalized.length;
  let cleaned = normalized.filter((point, index, array) => (
    index === 0 || map.distance(point, array[index - 1]) >= 3
  ));

  for (let i = 0; i < cleaned.length; i += 1) {
    for (let j = i + 2; j < cleaned.length; j += 1) {
      if (i === 0 && j === cleaned.length - 1) continue;
      const distance = map.distance(cleaned[i], cleaned[j]);
      if (distance > 0 && distance <= 10) {
        const midpoint = {
          lat: (cleaned[i].lat + cleaned[j].lat) / 2,
          lng: (cleaned[i].lng + cleaned[j].lng) / 2,
        };
        cleaned[i] = midpoint;
        cleaned[j] = midpoint;
      }
    }
  }

  cleaned = cleaned.map((point, index, array) => {
    let best = null;
    const pointMeters = latLngToLocalMeters(point, originLat);
    for (let j = 0; j < array.length; j += 1) {
      const nextIndex = (j + 1) % array.length;
      if (j === index || nextIndex === index) continue;
      if ((index > 0 && j === index - 1) || (index === 0 && j === array.length - 1)) continue;
      const start = latLngToLocalMeters(array[j], originLat);
      const end = latLngToLocalMeters(array[nextIndex], originLat);
      const projected = projectPointOnSegmentMeters(pointMeters, start, end);
      if (projected.t <= 0.1 || projected.t >= 0.9) continue;
      if (projected.distance <= 8 && (!best || projected.distance < best.distance)) {
        best = projected;
      }
    }
    return best ? localMetersToLatLng(best, originLat) : point;
  });

  return cleaned;
}

function buildDefaultMapDetails() {
  return {
    stateName: '',
    paths: [],
    spots: [],
  };
}

function buildPersistentAppState() {
  return {
    schemaVersion: 1,
    selectedMapId: controlState.selectedMapId || '',
    currentViewMode,
    currentTileProviderIndex,
    detailBaseMode: detailState.baseMode,
    detailProviderIndex: detailState.providerIndex,
    pendingTrim: controlState.pendingTrim || null,
    homeMapView: {
      center: {
        lat: Number(map.getCenter().lat.toFixed(6)),
        lng: Number(map.getCenter().lng.toFixed(6)),
      },
      zoom: map.getZoom(),
    },
    detailMapView: {
      center: {
        lat: Number(detailMap.getCenter().lat.toFixed(6)),
        lng: Number(detailMap.getCenter().lng.toFixed(6)),
      },
      zoom: detailMap.getZoom(),
    },
  };
}

function buildServerStoragePayload() {
  return {
    createdMaps: controlState.createdMaps,
    appState: buildPersistentAppState(),
  };
}

function queueServerAutosave(reason = 'update') {
  window.clearTimeout(autosaveState.timer);
  autosaveState.timer = window.setTimeout(() => {
    persistCreatedMapsToServer(reason);
  }, 350);
}

async function persistCreatedMapsToServer(reason = 'update') {
  if (autosaveState.inFlight) {
    queueServerAutosave(`${reason}-retry`);
    return;
  }
  const payload = buildServerStoragePayload();
  const payloadHash = JSON.stringify(payload);
  if (payloadHash === autosaveState.lastSavedHash) {
    return;
  }

  autosaveState.inFlight = true;
  try {
    const response = await fetch(SERVER_MAP_STORAGE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: payloadHash,
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(result.error || `autosave failed with ${response.status}`);
    }
    autosaveState.lastSavedHash = payloadHash;
    autosaveState.storageRoot = result.storageRoot || autosaveState.storageRoot;
    debug.add('ok', `autosaved ${controlState.createdMaps.length} maps -> ${autosaveState.storageRoot || 'disk'} (${reason})`);
  } catch (error) {
    debug.add('error', `autosave failed: ${error.message}`);
  } finally {
    autosaveState.inFlight = false;
  }
}

function normalizeCreatedMap(savedMap = {}) {
  const mapDetails = savedMap.mapDetails || buildDefaultMapDetails();
  const points = cleanupBoundaryPoints(Array.isArray(savedMap.points) ? savedMap.points : []);
  return {
    ...savedMap,
    points,
    isImaged: Boolean(savedMap.isImaged),
    isEdited: Boolean(savedMap.isEdited),
    imageTags: Array.isArray(savedMap.imageTags) && savedMap.imageTags.length
      ? savedMap.imageTags
      : buildMapImageTags(savedMap),
    mapDetails: {
      stateName: mapDetails.stateName || '',
      paths: Array.isArray(mapDetails.paths) ? mapDetails.paths : [],
      spots: Array.isArray(mapDetails.spots) ? mapDetails.spots : [],
    },
  };
}

function loadCreatedMapsFromStorage() {
  try {
    const raw = localStorage.getItem(CREATED_MAPS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    controlState.createdMaps = Array.isArray(parsed)
      ? parsed.map((savedMap) => normalizeCreatedMap(savedMap))
      : [];
  } catch (error) {
    controlState.createdMaps = [];
    debug.add('error', `created map storage failed: ${error.message}`);
  }
}

function mergeImportedMaps(importedMaps = []) {
  const byId = new Map(controlState.createdMaps.map((savedMap) => [savedMap.id, normalizeCreatedMap(savedMap)]));
  importedMaps.forEach((savedMap) => {
    const normalized = normalizeCreatedMap(savedMap);
    if (!normalized.id) {
      normalized.id = `map-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    }
    byId.set(normalized.id, normalized);
  });
  controlState.createdMaps = [...byId.values()];
  controlState.selectedMapId = controlState.selectedMapId || controlState.createdMaps[0]?.id || null;
  saveCreatedMapsToStorage();
  renderCreatedMaps();
}

function exportMapsToJson() {
  const payload = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    createdMaps: controlState.createdMaps,
    appState: buildPersistentAppState(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const link = document.createElement('a');
  link.href = url;
  link.download = `map-creator-export-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  debug.add('ok', `exported ${controlState.createdMaps.length} maps to json`);
}

async function importMapsFromFile(file) {
  if (!file) return;
  try {
    const raw = await file.text();
    const payload = JSON.parse(raw);
    const createdMaps = Array.isArray(payload)
      ? payload
      : Array.isArray(payload.createdMaps) ? payload.createdMaps : [];
    if (!createdMaps.length) {
      throw new Error('no createdMaps array found');
    }
    mergeImportedMaps(createdMaps);
    if (payload.appState && typeof payload.appState === 'object') {
      applyServerAppState(payload.appState);
    }
    setViewMode(currentViewMode);
    debug.add('ok', `imported ${createdMaps.length} maps from ${file.name}`);
  } catch (error) {
    debug.add('error', `import failed: ${error.message}`);
  } finally {
    importMapsInput.value = '';
  }
}

function applyServerAppState(appState = {}) {
  if (appState.selectedMapId) {
    controlState.selectedMapId = appState.selectedMapId;
  }
  if (appState.pendingTrim && typeof appState.pendingTrim === 'object') {
    controlState.pendingTrim = appState.pendingTrim;
  }
  if (appState.currentViewMode === 'street' || appState.currentViewMode === 'satellite') {
    currentViewMode = appState.currentViewMode;
  }
  if (Number.isInteger(appState.currentTileProviderIndex) && TILE_PROVIDERS[appState.currentTileProviderIndex]) {
    currentTileProviderIndex = appState.currentTileProviderIndex;
  }
  if (appState.detailBaseMode === 'street' || appState.detailBaseMode === 'satellite') {
    detailState.baseMode = appState.detailBaseMode;
  }
  if (Number.isInteger(appState.detailProviderIndex) && TILE_PROVIDERS[appState.detailProviderIndex]) {
    detailState.providerIndex = appState.detailProviderIndex;
  }
  if (appState.homeMapView?.center && Number.isFinite(appState.homeMapView.center.lat) && Number.isFinite(appState.homeMapView.center.lng)) {
    map.setView(appState.homeMapView.center, Number.isFinite(appState.homeMapView.zoom) ? appState.homeMapView.zoom : map.getZoom());
  }
  if (appState.detailMapView?.center && Number.isFinite(appState.detailMapView.center.lat) && Number.isFinite(appState.detailMapView.center.lng)) {
    detailMap.setView(appState.detailMapView.center, Number.isFinite(appState.detailMapView.zoom) ? appState.detailMapView.zoom : detailMap.getZoom());
  }
}

async function loadCreatedMapsFromServer() {
  try {
    const response = await fetch(SERVER_MAP_STORAGE_ENDPOINT, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(result.error || `load failed with ${response.status}`);
    }
    autosaveState.storageRoot = result.storageRoot || '';
    if (Array.isArray(result.createdMaps) && result.createdMaps.length) {
      controlState.createdMaps = result.createdMaps.map((savedMap) => normalizeCreatedMap(savedMap));
      localStorage.setItem(CREATED_MAPS_STORAGE_KEY, JSON.stringify(controlState.createdMaps));
      debug.add('ok', `loaded ${controlState.createdMaps.length} saved maps from ${autosaveState.storageRoot || 'disk'}`);
    } else {
      debug.add('warn', `no disk maps found yet in ${autosaveState.storageRoot || 'server storage'}`);
    }
    if (result.appState && typeof result.appState === 'object') {
      applyServerAppState(result.appState);
    }
    renderCreatedMaps();
    setViewMode(currentViewMode);
    autosaveState.loadedFromServer = true;
    autosaveState.lastSavedHash = JSON.stringify(buildServerStoragePayload());
  } catch (error) {
    debug.add('error', `server map load failed: ${error.message}`);
  }
}

function thumbnailSvg(points) {
  if (!points.length) return '';
  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const width = Math.max(maxLng - minLng, 0.00001);
  const height = Math.max(maxLat - minLat, 0.00001);
  const scaled = points.map((point) => {
    const x = 8 + ((point.lng - minLng) / width) * 184;
    const y = 76 - ((point.lat - minLat) / height) * 60;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return `
    <svg viewBox="0 0 200 84" class="createdMapThumb" aria-hidden="true">
      <rect x="0" y="0" width="200" height="84" fill="rgba(255,255,255,0.03)"></rect>
      <polygon points="${scaled}" fill="rgba(255,140,0,0.12)" stroke="#ff8c00" stroke-width="3"></polygon>
    </svg>
  `;
}

function updateEditorSelectionSummary() {
  if (drawState.points.length >= 3) {
    editorSelectionSummary.textContent = `Active selection: ${drawState.points.length} points | ${selectionState.shapeType || 'custom'} | Center ${polygonCenter(drawState.points).lat.toFixed(4)}, ${polygonCenter(drawState.points).lng.toFixed(4)}`;
  } else {
    editorSelectionSummary.textContent = 'No active trimmed selection yet.';
  }
}

function destroyMiniMaps() {
  controlState.miniMaps.forEach((item) => item.remove());
  controlState.miniMaps = [];
}

function getCreatedMapById(id) {
  return controlState.createdMaps.find((savedMap) => savedMap.id === id) || null;
}

function buildDetailSummary(savedMap) {
  const pathCount = savedMap.mapDetails?.paths?.length || 0;
  const spotCount = savedMap.mapDetails?.spots?.length || 0;
  return `${savedMap.mode} | ${savedMap.points.length} boundary points | ${pathCount} paths | ${spotCount} spots`;
}

function createDetailHandleIcon(kind = 'drag') {
  return L.divIcon({
    className: kind === 'vertex' ? 'detailVertexHandleIcon' : 'detailDragHandleIcon',
    html: `<div class="${kind === 'vertex' ? 'detailVertexHandle' : 'detailDragHandle'}"></div>`,
    iconSize: kind === 'vertex' ? [16, 16] : [18, 18],
    iconAnchor: kind === 'vertex' ? [8, 8] : [9, 9],
  });
}

function detailModeProviderIndex(mode) {
  return providerIndicesForMode(mode)[0] ?? 0;
}

function updateDetailBaseButton() {
  detailToggleBaseButton.classList.toggle('active', detailState.baseMode === 'satellite');
  detailToggleBaseButton.querySelector('span:last-child').textContent = detailState.baseMode === 'satellite' ? 'Street View' : 'Satellite View';
  detailSwitchProviderButton.textContent = `Satellite: ${providerLabel(detailState.providerIndex || detailModeProviderIndex('satellite'))}`;
  detailSwitchProviderButton.classList.toggle('active', detailState.baseMode === 'satellite');
}

function setDetailBaseMode(mode) {
  detailState.baseMode = mode;
  const index = mode === 'satellite'
    ? (providerIndicesForMode('satellite').includes(detailState.providerIndex) ? detailState.providerIndex : detailModeProviderIndex('satellite'))
    : detailModeProviderIndex(mode);
  const provider = TILE_PROVIDERS[index];
  if (detailState.detailTileLayer) {
    detailMap.removeLayer(detailState.detailTileLayer);
  }
  if (detailState.detailOverlayLayer) {
    detailMap.removeLayer(detailState.detailOverlayLayer);
    detailState.detailOverlayLayer = null;
  }
  detailState.providerIndex = index;
  detailState.detailTileLayer = L.tileLayer(provider.url, provider.options).addTo(detailMap);
  detailState.detailOverlayLayer = buildOverlayLayer(provider);
  if (detailState.detailOverlayLayer) {
    detailState.detailOverlayLayer.addTo(detailMap);
  }
  detailState.detailTileLayer.bringToBack();
  if (detailState.enhancedVisible && detailState.enhancedTileLayer) {
    detailState.enhancedTileLayer.bringToFront();
  }
  updateDetailBaseButton();
  queueAutoEnhanceForEsri();
}

function cycleDetailSatelliteProvider() {
  const satellites = satelliteProviderIndices();
  if (!satellites.length) return;
  if (detailState.baseMode !== 'satellite') {
    detailState.providerIndex = satellites[0];
    setDetailBaseMode('satellite');
    return;
  }
  const currentPos = satellites.indexOf(detailState.providerIndex);
  detailState.providerIndex = satellites[(currentPos + 1 + satellites.length) % satellites.length];
  setDetailBaseMode('satellite');
}

function outerWorldRing() {
  return [
    [-89.9, -180],
    [-89.9, 180],
    [89.9, 180],
    [89.9, -180],
  ];
}

function renderDetailMask(points) {
  if (detailState.maskLayer) {
    detailMap.removeLayer(detailState.maskLayer);
    detailState.maskLayer = null;
  }
  if (!detailState.hideRestMap || points.length < 3) return;
  detailState.maskLayer = L.polygon([
    outerWorldRing(),
    points.map((point) => [point.lat, point.lng]),
  ], {
    stroke: false,
    fillColor: '#02070b',
    fillOpacity: 0.62,
    interactive: false,
  }).addTo(detailMap);
  detailState.maskLayer.bringToBack();
}

function cumulativeDistances(points) {
  const distances = [0];
  for (let index = 1; index < points.length; index += 1) {
    distances[index] = distances[index - 1] + map.distance(points[index - 1], points[index]);
  }
  return distances;
}

function interpolateAlongPath(points, ratio) {
  if (points.length === 1) return points[0];
  const distances = cumulativeDistances(points);
  const total = distances[distances.length - 1] || 1;
  const target = ratio * total;
  for (let index = 1; index < points.length; index += 1) {
    if (target <= distances[index]) {
      const segmentStart = points[index - 1];
      const segmentEnd = points[index];
      const segmentDistance = distances[index] - distances[index - 1] || 1;
      const localRatio = (target - distances[index - 1]) / segmentDistance;
      return {
        lat: segmentStart.lat + ((segmentEnd.lat - segmentStart.lat) * localRatio),
        lng: segmentStart.lng + ((segmentEnd.lng - segmentStart.lng) * localRatio),
      };
    }
  }
  return points[points.length - 1];
}

function stopDetailAnimation() {
  if (detailState.animationFrame) {
    cancelAnimationFrame(detailState.animationFrame);
    detailState.animationFrame = 0;
  }
  detailState.animatedDots.forEach((marker) => marker.remove());
  detailState.animatedDots = [];
}

function startDetailAnimation(savedMap) {
  stopDetailAnimation();
  if (controlState.activeScreen !== 'detail' || !savedMap?.mapDetails?.paths?.length) return;
  const animated = savedMap.mapDetails.paths
    .filter((path) => Array.isArray(path.points) && path.points.length >= 2 && (path.marking || 'moving-dots') === 'moving-dots')
    .map((path, index) => {
      const marker = L.circleMarker([path.points[0].lat, path.points[0].lng], {
        radius: 4,
        color: '#ffffff',
        weight: 1,
        fillColor: '#ffffff',
        fillOpacity: 1,
        interactive: false,
      }).addTo(detailState.routeOverlayGroup);
      return { path, marker, offset: (index * 0.17) % 1 };
    });
  detailState.animatedDots = animated.map((item) => item.marker);

  const startedAt = performance.now();
  const animate = (timestamp) => {
    if (controlState.activeScreen !== 'detail') {
      stopDetailAnimation();
      return;
    }
    const elapsed = (timestamp - startedAt) / 2400;
    animated.forEach((item) => {
      const ratio = (elapsed + item.offset) % 1;
      const latlng = interpolateAlongPath(item.path.points, ratio);
      item.marker.setLatLng([latlng.lat, latlng.lng]);
    });
    detailState.animationFrame = requestAnimationFrame(animate);
  };
  detailState.animationFrame = requestAnimationFrame(animate);
}

function renderDetailMeta(savedMap) {
  const item = getSelectedDetailItem();
  if (detailState.viewerMode) {
    const base = [
      `Map: ${savedMap.title}`,
      `Mode: ${savedMap.mode}`,
      `Boundary points: ${savedMap.points.length}`,
      `State: ${savedMap.isEdited ? (savedMap.mapDetails.stateName || 'Setted') : 'Unedited'}`,
      `Paths: ${savedMap.mapDetails.paths.length}`,
      `Spots: ${savedMap.mapDetails.spots.length}`,
    ];
    if (item) {
      base.push('');
      base.push(`Selected: ${item.kind}`);
      base.push(`Name: ${item.name || '-'}`);
      base.push(`Tag: ${item.tag || '-'}`);
      base.push(`Heat: ${item.heat || 50}`);
      if (item.kind === 'spot') {
        base.push(`Shape: ${item.shape || 'circle'}`);
        base.push(`Range: ${item.radius || 0}m`);
      } else {
        base.push(`Points: ${item.points?.length || 0}`);
        base.push(`Path Type: ${item.pathType || 'main'}`);
        base.push(`Thickness: ${item.width || 4}px`);
        base.push(`Marking: ${item.marking || 'moving-dots'}`);
        base.push(`Pipe Range: ${item.zoneEnabled ? `${item.radius || 0}m` : 'Off'}`);
      }
      if (item.details) base.push(`Details: ${item.details}`);
    }
    detailMetaPanel.textContent = base.join('\n');
    return;
  }
  detailMetaPanel.textContent = 'Viewer mode shows read-only metadata for the current map, selected paths, and selected spots.';
}

function updateDetailViewerUi(savedMap) {
  detailToggleViewerButton.classList.toggle('active', detailState.viewerMode);
  detailHideRestButton.classList.toggle('active', detailState.hideRestMap);
  detailToggleViewerButton.querySelector('span:last-child').textContent = detailState.viewerMode ? 'Editing Mode' : 'Viewer Mode';
  const disableEditing = detailState.viewerMode;
  [
    toolDefinePathButton,
    ...detailSpotButtons,
    snapPathButton,
    resetRouteButton,
    detectZonePathsButton,
    traceConnectPathsButton,
    finishPathButton,
    cancelToolButton,
    saveDetailMapButton,
    deleteDetailItemButton,
    detailStateNameInput,
    detailItemName,
    detailItemTag,
    detailItemDetails,
    detailItemHeat,
    detailItemColor,
    detailItemOpacity,
    detailPathType,
    detailPathWidth,
    detailPathMarking,
    detailPathRadius,
    detailPathZoneEnabled,
    detailItemRadius,
    detailItemShape,
  ].forEach((node) => {
    node.disabled = disableEditing;
  });
  renderDetailMeta(savedMap);
}

function clearDetailDragHandles() {
  detailState.dragLayerGroup.clearLayers();
}

function renderDetailDragHandles(savedMap) {
  clearDetailDragHandles();
  if (detailState.viewerMode || !detailState.selectedItem) return;
  const item = getSelectedDetailItem();
  if (!item) return;
  if (item.kind === 'path') {
    item.points.forEach((point, index) => {
      const handle = L.marker([point.lat, point.lng], {
        draggable: true,
        icon: createDetailHandleIcon('vertex'),
        zIndexOffset: 1400,
      }).addTo(detailState.dragLayerGroup);
      handle.on('drag', (event) => {
        item.points[index] = { lat: event.target.getLatLng().lat, lng: event.target.getLatLng().lng };
        renderDetailMap(true);
      });
    });
    return;
  }
  const handle = L.marker([item.lat, item.lng], {
    draggable: true,
    icon: createDetailHandleIcon('drag'),
    zIndexOffset: 1400,
  }).addTo(detailState.dragLayerGroup);
  handle.on('drag', (event) => {
    item.lat = event.target.getLatLng().lat;
    item.lng = event.target.getLatLng().lng;
    renderDetailMap(true);
  });
}

function squarePolygonFromCenter(center, radiusMeters) {
  return generateSquarePoints(center, radiusMeters).map((point) => [point.lat, point.lng]);
}

function detailHeatStroke(item) {
  const heat = Number(item.heat || 50);
  if (heat >= 70) return '#ff6767';
  if (heat >= 40) return '#35d58e';
  return '#5f88ff';
}

function buildSpotDefaults(spotType, latlng) {
  const radiusTypes = new Set(['hotspot', 'hideout', 'startspot', 'meetzone']);
  const pointerTypes = new Set(['shop', 'taskzone']);
  let shape = 'circle';
  if (pointerTypes.has(spotType)) shape = 'point';
  if (spotType === 'custom') shape = 'circle';
  return {
    id: `spot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: 'spot',
    spotType,
    lat: latlng.lat,
    lng: latlng.lng,
    name: `${spotType} ${Date.now().toString().slice(-3)}`,
    tag: spotType,
    details: '',
    heat: 50,
    color: radiusTypes.has(spotType) ? '#ff8c00' : '#35d58e',
    opacity: 0.35,
    radius: radiusTypes.has(spotType) ? 140 : 80,
    shape,
  };
}

const PATH_TYPE_PRESETS = {
  main: {
    color: '#ff8c00',
    width: 6,
    opacity: 0.88,
    marking: 'moving-dots',
    radius: 2,
    zoneEnabled: true,
    tag: 'main-path',
  },
  corridor: {
    color: '#4d8cff',
    width: 7,
    opacity: 0.84,
    marking: 'double-edge',
    radius: 85,
    zoneEnabled: true,
    tag: 'corridor',
  },
  small: {
    color: '#2dd787',
    width: 4,
    opacity: 0.82,
    marking: 'solid-center',
    radius: 35,
    zoneEnabled: false,
    tag: 'small-path',
  },
  shortcut: {
    color: '#ff6f6f',
    width: 3,
    opacity: 0.45,
    marking: 'dashed-center',
    radius: 20,
    zoneEnabled: false,
    tag: 'shortcut',
  },
  custom: {
    color: '#ff8c00',
    width: 4,
    opacity: 0.85,
    marking: 'moving-dots',
    radius: 0,
    zoneEnabled: false,
    tag: 'custom-path',
  },
};

function applyPathTypePreset(item, pathType, preserveIdentity = false) {
  const preset = PATH_TYPE_PRESETS[pathType] || PATH_TYPE_PRESETS.custom;
  item.pathType = pathType;
  item.color = preset.color;
  item.width = preset.width;
  item.opacity = preset.opacity;
  item.marking = preset.marking;
  item.radius = preset.radius;
  item.zoneEnabled = preset.zoneEnabled;
  if (!preserveIdentity) {
    item.tag = preset.tag;
    item.name = item.name || pathType;
  } else if (!item.tag) {
    item.tag = preset.tag;
  }
}

function pathKeyFromPoints(points = []) {
  if (!points.length) return '';
  const first = points[0];
  const last = points[points.length - 1];
  const forward = `${first.lat.toFixed(5)},${first.lng.toFixed(5)}|${last.lat.toFixed(5)},${last.lng.toFixed(5)}|${points.length}`;
  const reverse = `${last.lat.toFixed(5)},${last.lng.toFixed(5)}|${first.lat.toFixed(5)},${first.lng.toFixed(5)}|${points.length}`;
  return [forward, reverse].sort()[0];
}

function buildDetectedPath(chunk, tags = {}, savedMap = null) {
  const fallbackType = classifyDetectedPath(tags);
  const examplePath = findExamplePathForDetectedChunk(chunk, savedMap, fallbackType);
  const pathType = examplePath?.pathType || fallbackType;
  const nextPath = {
    id: `path-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: 'path',
    name: tags.name || nextDetectedPathName(pathType, savedMap, examplePath),
    tag: examplePath?.tag || tags.highway || PATH_TYPE_PRESETS[pathType].tag,
    details: tags.surface ? `surface:${tags.surface}` : '',
    heat: pathType === 'main' ? 70 : pathType === 'corridor' ? 60 : 45,
    pathType,
    color: '#ff8c00',
    opacity: 0.85,
    width: 4,
    marking: 'moving-dots',
    radius: 0,
    zoneEnabled: false,
    sourcePoints: chunk.map((point) => ({ lat: point.lat, lng: point.lng })),
    points: chunk.map((point) => ({ lat: point.lat, lng: point.lng })),
  };
  if (examplePath) {
    nextPath.color = examplePath.color || nextPath.color;
    nextPath.opacity = examplePath.opacity ?? nextPath.opacity;
    nextPath.width = examplePath.width || nextPath.width;
    nextPath.marking = examplePath.marking || nextPath.marking;
    nextPath.radius = Number(examplePath.radius || 0);
    nextPath.zoneEnabled = Boolean(examplePath.zoneEnabled);
    nextPath.heat = Number(examplePath.heat || nextPath.heat);
    if (!nextPath.details && examplePath.details) {
      nextPath.details = examplePath.details;
    }
  } else {
    applyPathTypePreset(nextPath, pathType, true);
  }
  if (!nextPath.tag) nextPath.tag = tags.highway || pathType;
  return nextPath;
}

function buildPathDefaults(points) {
  const nextPath = {
    id: `path-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: 'path',
    name: `Route ${Date.now().toString().slice(-3)}`,
    tag: 'main-path',
    details: '',
    heat: 50,
    pathType: 'main',
    color: '#ff8c00',
    opacity: 0.85,
    width: 4,
    marking: 'moving-dots',
    radius: 0,
    zoneEnabled: false,
    sourcePoints: points.map((point) => ({ lat: point.lat, lng: point.lng })),
    points: points.map((point) => ({ lat: point.lat, lng: point.lng })),
  };
  applyPathTypePreset(nextPath, 'main', true);
  return nextPath;
}

function setDetailStatusChip(savedMap) {
  const label = savedMap.isEdited
    ? `${savedMap.mapDetails.stateName || 'Setted'}`
    : 'Unedited';
  detailStateChip.textContent = label;
  detailStateChip.classList.toggle('isEdited', savedMap.isEdited);
}

function updateDetailToolUi() {
  detailToolButtons.forEach((button) => {
    button.classList.remove('active');
  });
  const hasDraftPath = detailState.draftPath.length >= 2;
  snapPathButton.disabled = detailState.viewerMode || !hasDraftPath;
  resetRouteButton.disabled = detailState.viewerMode || !(
    detailState.draftSourcePath.length >= 2 ||
    (getSelectedDetailItem()?.kind === 'path' && Array.isArray(getSelectedDetailItem()?.sourcePoints) && getSelectedDetailItem().sourcePoints.length >= 2)
  );
  detectZonePathsButton.disabled = detailState.viewerMode;
  traceConnectPathsButton.disabled = detailState.viewerMode;
  finishPathButton.disabled = detailState.viewerMode || detailState.mode !== 'path' || !hasDraftPath;
  cancelToolButton.disabled = detailState.viewerMode || (detailState.mode === 'view' && !detailState.activeSpotType && !detailState.draftPath.length);
  if (detailState.viewerMode) {
    detailToolStatus.textContent = 'Viewer mode is active. Overlays are read-only and the left panel only shows metadata.';
    return;
  }
  if (detailState.mode === 'path') {
    toolDefinePathButton.classList.add('active');
    detailToolStatus.textContent = detailState.draftPath.length >= 2
      ? `Path draft ready with ${detailState.draftPath.length} points. Snap it to roads or finish to save it.`
      : `Path mode active. Tap at least two map points to draft a route.`;
  } else if (detailState.mode === 'spot' && detailState.activeSpotType) {
    const activeButton = detailSpotButtons.find((button) => button.dataset.spotType === detailState.activeSpotType);
    if (activeButton) activeButton.classList.add('active');
    detailToolStatus.textContent = `${detailState.activeSpotType} tool active. Tap the map to place a new marker.`;
  } else {
    detailToolStatus.textContent = 'Choose a path or marker tool to start editing this map.';
  }
}

function getSelectedDetailItem() {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap || !detailState.selectedItem) return null;
  if (detailState.selectedItem.kind === 'path') {
    return savedMap.mapDetails.paths.find((item) => item.id === detailState.selectedItem.id) || null;
  }
  return savedMap.mapDetails.spots.find((item) => item.id === detailState.selectedItem.id) || null;
}

function updateDetailInspector() {
  const item = getSelectedDetailItem();
  if (detailState.viewerMode) {
    detailEmpty.classList.add('hidden');
    detailForm.classList.add('hidden');
    return;
  }
  if (!item) {
    detailEmpty.classList.remove('hidden');
    detailForm.classList.add('hidden');
    return;
  }

  detailEmpty.classList.add('hidden');
  detailForm.classList.remove('hidden');
  detailItemName.value = item.name || '';
  detailItemTag.value = item.tag || '';
  detailItemDetails.value = item.details || '';
  detailItemHeat.value = String(item.heat || 50);
  detailItemHeatValue.textContent = String(item.heat || 50);
  detailItemColor.value = item.color || '#ff8c00';
  detailItemOpacity.value = String(item.opacity ?? 0.35);
  const isPath = item.kind === 'path';
  const isSpot = item.kind === 'spot';
  detailPathFields.classList.toggle('hidden', !isPath);
  detailRadiusFields.classList.toggle('hidden', !isSpot);
  if (isPath) {
    detailPathType.value = item.pathType || 'main';
    detailPathWidth.value = String(item.width || 4);
    detailPathMarking.value = item.marking || 'moving-dots';
    detailPathRadius.value = String(item.radius || 0);
    detailPathZoneEnabled.value = item.zoneEnabled ? 'on' : 'off';
  }
  if (isSpot) {
    detailItemRadius.value = String(item.radius || 80);
    detailItemShape.value = item.shape || 'circle';
  }
}

function renderDetailMap(preserveView = false) {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  detailState.pathLayerGroup.clearLayers();
  detailState.routeOverlayGroup.clearLayers();
  detailState.spotLayerGroup.clearLayers();
  clearDetailDragHandles();
  if (detailState.boundaryLayer) {
    detailMap.removeLayer(detailState.boundaryLayer);
    detailState.boundaryLayer = null;
  }
  if (detailState.pathDraftLayer) {
    detailMap.removeLayer(detailState.pathDraftLayer);
    detailState.pathDraftLayer = null;
  }
  if (!savedMap) return;

  savedMap.points = cleanupBoundaryPoints(savedMap.points);
  const boundaryLatLngs = savedMap.points.map((point) => [point.lat, point.lng]);
  detailState.boundaryLayer = L.polygon(boundaryLatLngs, {
    color: '#77d6ff',
    weight: 2,
    fillColor: '#77d6ff',
    fillOpacity: 0.07,
    dashArray: '8 6',
  }).addTo(detailMap);
  renderDetailMask(savedMap.points);

  const metersPerPixelAtCenter = 156543.03392 * Math.cos((detailMap.getCenter().lat * Math.PI) / 180) / (2 ** detailMap.getZoom());

  savedMap.mapDetails.paths.forEach((path) => {
    const routePoints = path.points.map((point) => [point.lat, point.lng]);
    const routeColor = path.color || '#ff8c00';
    const routeWidth = Math.max(2, Number(path.width || 4));
    const routeMarking = path.marking || 'moving-dots';
    const routeRadiusMeters = Math.max(0, Number(path.radius || 0));
    const zoneWeight = routeRadiusMeters > 0 && metersPerPixelAtCenter > 0
      ? Math.max(routeWidth + 6, (routeRadiusMeters / metersPerPixelAtCenter) * 2)
      : 0;
    if (path.zoneEnabled && zoneWeight > 0) {
      L.polyline(routePoints, {
        color: routeColor,
        weight: zoneWeight,
        opacity: Math.min(0.3, Math.max(0.08, (path.opacity ?? 0.22) * 0.35)),
        bubblingMouseEvents: false,
        lineCap: 'round',
        lineJoin: 'round',
        className: 'pathRangePipe',
      }).addTo(detailState.routeOverlayGroup);
    }
    const pathLayer = L.polyline(routePoints, {
      color: routeColor,
      weight: routeWidth,
      opacity: path.opacity ?? 0.85,
      bubblingMouseEvents: false,
      className: 'roadmapBase',
    }).addTo(detailState.pathLayerGroup);
    if (routeMarking === 'double-edge') {
      L.polyline(routePoints, {
        color: '#ffffff',
        weight: Math.max(1, routeWidth * 0.32),
        opacity: 0.96,
        bubblingMouseEvents: false,
        dashArray: '0',
      }).addTo(detailState.routeOverlayGroup);
    } else {
      const dashArray = routeMarking === 'solid-center' ? '0' : '10 14';
      L.polyline(routePoints, {
        color: '#ffffff',
        weight: Math.max(2, routeWidth - 1),
        opacity: routeMarking === 'solid-center' ? 0.85 : 0.92,
        bubblingMouseEvents: false,
        dashArray,
        className: routeMarking === 'dashed-center' ? '' : 'roadmapDash',
      }).addTo(detailState.routeOverlayGroup);
    }
    pathLayer.on('click', () => {
      detailState.selectedItem = { kind: 'path', id: path.id };
      updateDetailInspector();
      renderDetailDragHandles(savedMap);
      renderDetailMeta(savedMap);
    });
    pathLayer.bindTooltip(`${path.name || 'Route'} | ${path.tag || 'roadmap'} | ${path.pathType || 'main'} | heat ${path.heat || 50} | ${routeWidth}px | ${routeMarking}${path.zoneEnabled ? ` | radius ${routeRadiusMeters}m` : ''}`);
  });

  savedMap.mapDetails.spots.forEach((spot) => {
    const color = spot.color || detailHeatStroke(spot);
    let layer = null;
    if (spot.shape === 'square') {
      layer = L.polygon(squarePolygonFromCenter({ lat: spot.lat, lng: spot.lng }, Number(spot.radius || 80)), {
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: Number(spot.opacity ?? 0.35),
        bubblingMouseEvents: false,
      });
    } else if (spot.shape === 'point') {
      layer = L.circleMarker([spot.lat, spot.lng], {
        radius: 8,
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: Math.max(0.4, Number(spot.opacity ?? 0.8)),
        bubblingMouseEvents: false,
      });
    } else {
      layer = L.circle([spot.lat, spot.lng], {
        radius: Number(spot.radius || 80),
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: Number(spot.opacity ?? 0.35),
        bubblingMouseEvents: false,
      });
    }
    layer.addTo(detailState.spotLayerGroup);
    layer.on('click', () => {
      detailState.selectedItem = { kind: 'spot', id: spot.id };
      updateDetailInspector();
      renderDetailDragHandles(savedMap);
      renderDetailMeta(savedMap);
    });
    layer.bindTooltip(`${spot.name || spot.spotType} | ${spot.tag || spot.spotType} | heat ${spot.heat || 50}`);
  });

  if (detailState.draftPath.length >= 2) {
    detailState.pathDraftLayer = L.polyline(detailState.draftPath.map((point) => [point.lat, point.lng]), {
      color: '#ffffff',
      weight: 3,
      opacity: 0.8,
      dashArray: '6 6',
    }).addTo(detailMap);
  }

  const previewLayers = [detailState.boundaryLayer];
  const firstPath = detailState.pathLayerGroup.getLayers()[0];
  const firstSpot = detailState.spotLayerGroup.getLayers()[0];
  if (firstPath) previewLayers.push(firstPath);
  if (firstSpot) previewLayers.push(firstSpot);
  const group = L.featureGroup(previewLayers);
  if (!preserveView) {
    detailMap.fitBounds(group.getBounds().pad(0.15));
  }
  renderDetailDragHandles(savedMap);
  renderDetailMeta(savedMap);
  startDetailAnimation(savedMap);
}

function mountMiniMap(container, savedMap) {
  const miniMap = L.map(container, {
    zoomControl: false,
    attributionControl: false,
    dragging: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    touchZoom: false,
    tap: false,
  });

  L.tileLayer(TILE_PROVIDERS[0].url, TILE_PROVIDERS[0].options).addTo(miniMap);
  L.polygon(savedMap.points.map((point) => [point.lat, point.lng]), {
    color: '#ff8c00',
    weight: 2,
    fillColor: '#ff8c00',
    fillOpacity: 0.14,
  }).addTo(miniMap);
  (savedMap.mapDetails?.paths || []).forEach((path) => {
    L.polyline(path.points.map((point) => [point.lat, point.lng]), {
      color: path.color || '#ff8c00',
      weight: 2,
      opacity: path.opacity ?? 0.85,
    }).addTo(miniMap);
  });
  (savedMap.mapDetails?.spots || []).forEach((spot) => {
    const color = spot.color || '#35d58e';
    if (spot.shape === 'square') {
      L.polygon(squarePolygonFromCenter({ lat: spot.lat, lng: spot.lng }, Number(spot.radius || 80)), {
        color,
        weight: 1,
        fillColor: color,
        fillOpacity: Number(spot.opacity ?? 0.3),
      }).addTo(miniMap);
    } else if (spot.shape === 'point') {
      L.circleMarker([spot.lat, spot.lng], {
        radius: 5,
        color,
        weight: 1,
        fillColor: color,
        fillOpacity: 0.85,
      }).addTo(miniMap);
    } else {
      L.circle([spot.lat, spot.lng], {
        radius: Number(spot.radius || 80),
        color,
        weight: 1,
        fillColor: color,
        fillOpacity: Number(spot.opacity ?? 0.3),
      }).addTo(miniMap);
    }
  });
  miniMap.fitBounds(L.latLngBounds(savedMap.points.map((point) => [point.lat, point.lng])), { padding: [10, 10] });
  controlState.miniMaps.push(miniMap);
}

function applySavedMap(savedMap) {
  drawState.points = savedMap.points.map((point) => ({ lat: point.lat, lng: point.lng }));
  selectionState.shapeType = null;
  selectionState.radiusMeters = 0;
  selectionButtons.forEach((button) => button.classList.remove('active'));
  selectionCurrentButton.classList.add('active');
  map.fitBounds(L.latLngBounds(drawState.points.map((point) => [point.lat, point.lng])), { padding: [40, 40] });
  renderOverlay();
  updateDrawUi();
  updateEditorSelectionSummary();
  controlState.selectedMapId = savedMap.id;
  renderCreatedMaps();
}

function openDetailScreenForMap(savedMap) {
  window.clearTimeout(detailState.autoEnhanceTimer);
  detailState.activeMapId = savedMap.id;
  controlState.selectedMapId = savedMap.id;
  detailState.mode = 'view';
  detailState.activeSpotType = null;
  detailState.draftPath = [];
  detailState.draftSourcePath = [];
  detailState.selectedItem = null;
  detailMapTitle.textContent = savedMap.title;
  detailMapSummary.textContent = buildDetailSummary(savedMap);
  detailStateNameInput.value = savedMap.mapDetails.stateName || '';
  detailState.viewerMode = false;
  detailState.hideRestMap = false;
  detailState.providerIndex = detailModeProviderIndex('satellite');
  detailState.enhancedReady = false;
  detailState.enhancedJobId = '';
  detailState.enhancedNativeZoom = 0;
  detailState.enhancedSourceKey = '';
  detailState.enhancedAuto = false;
  detailState.autoEnhanceInFlightKey = '';
  removeEnhancedLayer();
  detailAiStatus.textContent = 'Advanced local sharpening tools are available here when you need enhanced map review.';
  savedMap.points = cleanupBoundaryPoints(savedMap.points);
  setDetailStatusChip(savedMap);
  updateDetailBaseButton();
  updateDetailToolUi();
  updateDetailViewerUi(savedMap);
  updateEnhancedButtonUi();
  updateDetailInspector();
  renderDetailMap();
  showDetailScreen();
  queueAutoEnhanceForEsri();
}

function renderCreatedMaps() {
  destroyMiniMaps();
  createdMapsList.innerHTML = '';
  if (!controlState.createdMaps.length) {
    createdMapsList.innerHTML = '<div class="createdMapMeta">No created maps saved yet.</div>';
    return;
  }

  controlState.createdMaps.forEach((savedMap) => {
    const imageTags = Array.isArray(savedMap.imageTags) && savedMap.imageTags.length
      ? savedMap.imageTags
      : buildMapImageTags(savedMap);
    const localSaved = hasLocalNamedSave(savedMap);
    const card = document.createElement('div');
    card.className = `createdMapCard${savedMap.id === controlState.selectedMapId ? ' active' : ''}`;
    card.innerHTML = `
      <div class="miniMapFrame" id="mini-map-${savedMap.id}"></div>
      <button class="createdMapText" type="button" data-open-map="${savedMap.id}">
        <div class="createdMapTitle">${savedMap.title}</div>
        <div class="createdMapMeta">${buildDetailSummary(savedMap)}</div>
        <div class="createdMapTags">
          ${imageTags.map((tag) => `<span class="createdMapTag${tag === 'Imaged Map' ? ' isImaged' : ' isNormal'}">${tag}</span>`).join('')}
        </div>
        <div class="createdMapStateRow">
          <span class="createdMapState${savedMap.isEdited ? ' isEdited' : ''}">
            ${savedMap.isEdited ? '<span class="material-symbols-outlined">task_alt</span>' : '<span class="material-symbols-outlined">edit_note</span>'}
            <span>${savedMap.isEdited ? (savedMap.mapDetails.stateName || 'Setted') : 'Unedited'}</span>
          </span>
        </div>
        <div class="createdMapMeta">${savedMap.summary}</div>
        <div class="createdMapQuickRow">
          <span class="createdMapQuickBtn">${savedMap.isEdited ? 'Open Editor' : 'Edit now'}</span>
          <span class="createdMapQuickBtn isLocal">${localSaved ? 'Local Saved' : 'Local Pending'}</span>
        </div>
      </button>
      <div class="createdMapCardActions">
        <button class="iconBtn iconBtnWide" type="button" data-save-local-map="${savedMap.id}" title="Save local copy">
          <span>Save Local</span>
        </button>
        <button class="iconBtn" type="button" data-edit-map="${savedMap.id}" title="Edit map">
          <span class="material-symbols-outlined">tune</span>
        </button>
        <button class="iconBtn" type="button" data-remove-map="${savedMap.id}" title="Remove map">
          <span class="material-symbols-outlined">delete</span>
        </button>
      </div>
    `;
    createdMapsList.appendChild(card);
    const miniMapNode = card.querySelector(`#mini-map-${savedMap.id}`);
    mountMiniMap(miniMapNode, savedMap);

    card.querySelectorAll('[data-open-map]').forEach((button) => {
      button.addEventListener('click', () => {
        openDetailScreenForMap(savedMap);
      });
    });
    card.querySelector('[data-edit-map]').addEventListener('click', () => {
      openDetailScreenForMap(savedMap);
    });
    card.querySelector('[data-save-local-map]').addEventListener('click', () => {
      saveSingleMapToLocalStorage(savedMap);
      renderCreatedMaps();
    });
    card.querySelector('[data-remove-map]').addEventListener('click', () => {
      controlState.createdMaps = controlState.createdMaps.filter((item) => item.id !== savedMap.id);
      if (controlState.selectedMapId === savedMap.id) {
        controlState.selectedMapId = controlState.createdMaps[0]?.id || null;
      }
      saveCreatedMapsToStorage();
      renderCreatedMaps();
      debug.add('warn', `created map removed -> ${savedMap.title}`);
    });
  });
}

function showHomeScreen() {
  controlState.activeScreen = 'home';
  stopDetailAnimation();
  homeScreen.classList.remove('hidden');
  createdScreen.classList.add('hidden');
  detailScreen.classList.add('hidden');
  editorScreen.classList.add('hidden');
}

function showCreatedScreen() {
  controlState.activeScreen = 'created';
  stopDetailAnimation();
  homeScreen.classList.add('hidden');
  createdScreen.classList.remove('hidden');
  detailScreen.classList.add('hidden');
  editorScreen.classList.add('hidden');
  renderCreatedMaps();
}

function showDetailScreen() {
  controlState.activeScreen = 'detail';
  homeScreen.classList.add('hidden');
  createdScreen.classList.add('hidden');
  detailScreen.classList.remove('hidden');
  editorScreen.classList.add('hidden');
  detailMap.invalidateSize();
  renderDetailMap();
}

function showEditorScreen() {
  controlState.activeScreen = 'editor';
  stopDetailAnimation();
  homeScreen.classList.add('hidden');
  createdScreen.classList.add('hidden');
  detailScreen.classList.add('hidden');
  editorScreen.classList.remove('hidden');
  map.invalidateSize();
  renderOverlay();
}

function translatePolygon(points, deltaLat, deltaLng) {
  return points.map((point) => ({
    lat: point.lat + deltaLat,
    lng: point.lng + deltaLng,
  }));
}

function generateCirclePoints(center, radiusMeters, steps = 48) {
  return Array.from({ length: steps }, (_, index) => destinationPoint(center, (360 / steps) * index, radiusMeters));
}

function generateSquarePoints(center, radiusMeters) {
  const cornerDistance = Math.sqrt(2) * radiusMeters;
  return [45, 135, 225, 315].map((bearing) => destinationPoint(center, bearing, cornerDistance));
}

function currentAnchorLocation() {
  return locationState.lastLatLng || { lat: map.getCenter().lat, lng: map.getCenter().lng };
}

function selectionResizeLatLng() {
  if (!selectionState.center || !selectionState.shapeType || !selectionState.radiusMeters) return null;
  if (selectionState.shapeType === 'circle') {
    return destinationPoint(selectionState.center, 90, selectionState.radiusMeters);
  }
  return destinationPoint(selectionState.center, 45, Math.sqrt(2) * selectionState.radiusMeters);
}

function ensureSelectionHandle() {
  if (!selectionState.handleMarker) {
    selectionState.handleMarker = L.marker(map.getCenter(), {
      draggable: true,
      icon: createSelectionHandleIcon(),
      zIndexOffset: 1200,
    }).addTo(map);

    selectionState.handleMarker.on('dragstart', () => {
      if (!selectionState.shapeType && drawState.points.length >= 3) {
        selectionState.draggingCustom = true;
        selectionState.customReferenceCenter = polygonCenter(drawState.points);
      }
    });

    selectionState.handleMarker.on('drag', (event) => {
      const nextCenter = event.target.getLatLng();
      if (selectionState.shapeType === 'circle') {
        selectionState.center = { lat: nextCenter.lat, lng: nextCenter.lng };
        drawState.points = generateCirclePoints(selectionState.center, selectionState.radiusMeters);
      } else if (selectionState.shapeType === 'square') {
        selectionState.center = { lat: nextCenter.lat, lng: nextCenter.lng };
        drawState.points = generateSquarePoints(selectionState.center, selectionState.radiusMeters);
      } else if (selectionState.draggingCustom && selectionState.customReferenceCenter) {
        const deltaLat = nextCenter.lat - selectionState.customReferenceCenter.lat;
        const deltaLng = nextCenter.lng - selectionState.customReferenceCenter.lng;
        drawState.points = translatePolygon(drawState.points, deltaLat, deltaLng);
        selectionState.customReferenceCenter = { lat: nextCenter.lat, lng: nextCenter.lng };
      }
      renderOverlay();
      updateDrawUi();
    });

    selectionState.handleMarker.on('dragend', () => {
      selectionState.center = selectionState.handleMarker.getLatLng();
      selectionState.customReferenceCenter = polygonCenter(drawState.points);
      selectionState.draggingCustom = false;
      selectionStatus.textContent = selectionState.shapeType ? `${selectionState.shapeType} selection moved` : 'Custom shape moved';
      debug.add('ok', `selection moved -> ${selectionState.center.lat.toFixed(5)},${selectionState.center.lng.toFixed(5)}`);
    });
  }
}

function ensureSelectionResizeHandle() {
  if (!selectionState.resizeMarker) {
    selectionState.resizeMarker = L.marker(map.getCenter(), {
      draggable: true,
      icon: createSelectionResizeIcon(),
      zIndexOffset: 1201,
    }).addTo(map);

    selectionState.resizeMarker.on('drag', (event) => {
      if (!selectionState.center || !selectionState.shapeType) return;
      const nextLatLng = event.target.getLatLng();
      const distance = map.distance(selectionState.center, nextLatLng);
      const nextRadius = selectionState.shapeType === 'square'
        ? Math.max(40, Math.round(distance / Math.sqrt(2)))
        : Math.max(40, Math.round(distance));
      selectionState.radiusMeters = nextRadius;
      drawState.points = selectionState.shapeType === 'circle'
        ? generateCirclePoints(selectionState.center, nextRadius)
        : generateSquarePoints(selectionState.center, nextRadius);
      renderOverlay();
      updateDrawUi();
    });

    selectionState.resizeMarker.on('dragend', () => {
      selectionStatus.textContent = `${selectionState.radiusMeters}m ${selectionState.shapeType} resized`;
      debug.add('ok', `selection resized -> ${selectionState.radiusMeters}m ${selectionState.shapeType}`);
    });
  }
}

function refreshSelectionHandle() {
  const center = polygonCenter(drawState.points);
  if (!center) {
    if (selectionState.handleMarker) {
      map.removeLayer(selectionState.handleMarker);
      selectionState.handleMarker = null;
    }
    if (selectionState.resizeMarker) {
      map.removeLayer(selectionState.resizeMarker);
      selectionState.resizeMarker = null;
    }
    return;
  }
  ensureSelectionHandle();
  selectionState.handleMarker.setLatLng(center);
  selectionState.center = center;
  if (selectionState.shapeType === 'circle' || selectionState.shapeType === 'square') {
    ensureSelectionResizeHandle();
    const resizeLatLng = selectionResizeLatLng();
    if (resizeLatLng) {
      selectionState.resizeMarker.setLatLng(resizeLatLng);
    }
  } else if (selectionState.resizeMarker) {
    map.removeLayer(selectionState.resizeMarker);
    selectionState.resizeMarker = null;
  }
}

function setSelectionPreset(shapeType, radiusMeters) {
  const anchor = currentAnchorLocation();
  selectionState.shapeType = shapeType;
  selectionState.radiusMeters = radiusMeters;
  selectionState.center = { lat: anchor.lat, lng: anchor.lng };
  selectionState.draggingCustom = false;
  selectionState.customReferenceCenter = null;
  drawState.addPointMode = false;
  lassoState.active = false;

  drawState.points = shapeType === 'circle'
    ? generateCirclePoints(selectionState.center, radiusMeters)
    : generateSquarePoints(selectionState.center, radiusMeters);

  selectionButtons.forEach((button) => {
    const active = button.dataset.shape === shapeType && Number(button.dataset.radius) === radiusMeters;
    button.classList.toggle('active', active);
  });
  selectionCurrentButton.classList.remove('active');
  refreshSelectionHandle();
  renderOverlay();
  updateDrawUi();
  selectionStatus.textContent = `${radiusMeters}m ${shapeType} placed at ${locationState.lastLatLng ? 'your location' : 'map center'}`;
  debug.add('ok', `selection preset -> ${radiusMeters}m ${shapeType}`);
}

function enableCurrentShapeMove() {
  if (drawState.points.length < 3) {
    selectionStatus.textContent = 'Need an existing lasso or point shape first';
    debug.add('warn', 'make current shape movable ignored: not enough points');
    return;
  }
  selectionState.shapeType = null;
  selectionState.radiusMeters = 0;
  selectionState.draggingCustom = false;
  selectionState.customReferenceCenter = polygonCenter(drawState.points);
  selectionButtons.forEach((button) => button.classList.remove('active'));
  selectionCurrentButton.classList.add('active');
  refreshSelectionHandle();
  renderOverlay();
  updateDrawUi();
  selectionStatus.textContent = 'Current shape is now movable by dragging the orange handle';
  debug.add('ok', 'current custom shape is movable');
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
    return items;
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
        return seededItems;
      }
    }

    discoverStatus.textContent = 'Discovery failed';
    discoverSummary.textContent = `Discovery failed: ${error.message}`;
    return [];
  } finally {
    discoverState.loading = false;
  }
}

async function startTrimFlow() {
  if (drawState.points.length < 3) {
    discoverStatus.textContent = 'Need a selected area first';
    debug.add('warn', 'trim ignored: no selected area');
    return;
  }

  trimModal.classList.remove('hidden');
  trimTitleInput.value = '';
  trimResearch.textContent = 'Researching selected area...';
  controlState.pendingTrim = null;

  const items = await fetchAreaDetails('area');
  const tags = inferAreaTags(items);
  const summary = items.length
    ? `${items.length} mapped details found.\nTags: ${tags.join(', ') || 'none'}\nPoints: ${drawState.points.length}\nCenter: ${polygonCenter(drawState.points).lat.toFixed(5)}, ${polygonCenter(drawState.points).lng.toFixed(5)}`
    : `No mapped details found yet.\nPoints: ${drawState.points.length}\nCenter: ${polygonCenter(drawState.points).lat.toFixed(5)}, ${polygonCenter(drawState.points).lng.toFixed(5)}\nConfirm anyway if this is the portion you want.`;

  controlState.pendingTrim = {
    id: `map-${Date.now()}`,
    title: '',
    mode: selectionState.shapeType || 'custom',
    points: drawState.points.map((point) => ({ lat: point.lat, lng: point.lng })),
    tags,
    summary,
    discoveredCount: items.length,
    createdAt: new Date().toISOString(),
  };

  trimResearch.textContent = `${summary}\n\nConfirm this portion and give it a title.`;
  debug.add('ok', 'trim research ready for confirmation');
}

function closeTrimModal() {
  trimModal.classList.add('hidden');
  controlState.pendingTrim = null;
}

function savePendingTrim() {
  if (!controlState.pendingTrim) return;
  const title = trimTitleInput.value.trim();
  if (!title) {
    trimResearch.textContent = 'Please give this trimmed map a title before saving.';
    return;
  }

  const savedMap = {
    ...controlState.pendingTrim,
    title,
    isImaged: false,
    imageTags: ['Non-Imaged Map'],
    isEdited: false,
    mapDetails: buildDefaultMapDetails(),
  };
  controlState.createdMaps.unshift(normalizeCreatedMap(savedMap));
  controlState.selectedMapId = savedMap.id;
  saveCreatedMapsToStorage();
  renderCreatedMaps();
  closeTrimModal();
  showCreatedScreen();
  debug.add('ok', `created map saved -> ${title}`);
}

function setDetailMode(mode, spotType = null) {
  if (detailState.viewerMode && mode !== 'view') return;
  detailState.mode = mode;
  detailState.activeSpotType = spotType;
  if (mode !== 'path') {
    detailState.draftPath = [];
  }
  updateDetailToolUi();
  renderDetailMap(true);
}

function cancelDetailTool() {
  detailState.mode = 'view';
  detailState.activeSpotType = null;
  detailState.draftPath = [];
  detailState.draftSourcePath = [];
  updateDetailToolUi();
  renderDetailMap(true);
}

function finishDetailPath() {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap) return;
  if (detailState.draftPath.length < 2) {
    detailToolStatus.textContent = 'Need at least 2 path points to save a route.';
    return;
  }
  const nextPath = buildPathDefaults(detailState.draftPath);
  savedMap.mapDetails.paths.push(nextPath);
  detailState.selectedItem = { kind: 'path', id: nextPath.id };
  detailState.draftPath = [];
  detailState.mode = 'view';
  detailState.activeSpotType = null;
  detailMapSummary.textContent = buildDetailSummary(savedMap);
  updateDetailToolUi();
  updateDetailInspector();
  renderDetailMap(true);
  debug.add('ok', `detail path added -> ${nextPath.name}`);
}

function addSpotToDetailMap(latlng) {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap || !detailState.activeSpotType || detailState.viewerMode) return;
  const nextSpot = buildSpotDefaults(detailState.activeSpotType, latlng);
  savedMap.mapDetails.spots.push(nextSpot);
  detailState.selectedItem = { kind: 'spot', id: nextSpot.id };
  detailMapSummary.textContent = buildDetailSummary(savedMap);
  updateDetailInspector();
  renderDetailMap(true);
  debug.add('ok', `detail spot added -> ${nextSpot.spotType}`);
}

function updateSelectedDetailItemFromForm() {
  const item = getSelectedDetailItem();
  if (!item) return;
  const previousPathType = item.kind === 'path' ? (item.pathType || 'main') : null;
  item.name = detailItemName.value.trim();
  item.tag = detailItemTag.value.trim();
  item.details = detailItemDetails.value.trim();
  item.heat = Math.max(1, Math.min(100, Number(detailItemHeat.value) || 50));
  item.color = detailItemColor.value || '#ff8c00';
  item.opacity = Math.max(0.1, Math.min(1, Number(detailItemOpacity.value) || 0.35));
  if (item.kind === 'path') {
    const nextPathType = detailPathType.value || 'main';
    if (nextPathType !== previousPathType) {
      applyPathTypePreset(item, nextPathType, true);
      detailItemColor.value = item.color || '#ff8c00';
      detailItemOpacity.value = String(item.opacity ?? 0.35);
      detailPathWidth.value = String(item.width || 4);
      detailPathMarking.value = item.marking || 'moving-dots';
      detailPathRadius.value = String(item.radius || 0);
      detailPathZoneEnabled.value = item.zoneEnabled ? 'on' : 'off';
      if (!detailItemTag.value.trim()) {
        detailItemTag.value = item.tag || '';
      }
    } else {
      item.pathType = nextPathType;
    }
    item.width = Math.max(2, Math.min(24, Number(detailPathWidth.value) || 4));
    item.marking = detailPathMarking.value || 'moving-dots';
    item.radius = Math.max(0, Number(detailPathRadius.value) || 0);
    item.zoneEnabled = detailPathZoneEnabled.value === 'on';
  }
  if (item.kind === 'spot') {
    item.radius = Math.max(10, Number(detailItemRadius.value) || 80);
    item.shape = detailItemShape.value || 'circle';
  }
  detailItemHeatValue.textContent = String(item.heat);
  renderDetailMap(true);
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (savedMap) {
    renderDetailMeta(savedMap);
  }
}

function deleteSelectedDetailItem() {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap || !detailState.selectedItem) return;
  if (detailState.selectedItem.kind === 'path') {
    savedMap.mapDetails.paths = savedMap.mapDetails.paths.filter((item) => item.id !== detailState.selectedItem.id);
  } else {
    savedMap.mapDetails.spots = savedMap.mapDetails.spots.filter((item) => item.id !== detailState.selectedItem.id);
  }
  detailState.selectedItem = null;
  detailMapSummary.textContent = buildDetailSummary(savedMap);
  updateDetailInspector();
  renderDetailMap(true);
  debug.add('warn', 'detail item deleted');
}

function saveDetailMapEdits() {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap) return;
  const nextStateName = detailStateNameInput.value.trim() || 'Setted';
  savedMap.mapDetails.stateName = nextStateName;
  savedMap.isEdited = true;
  savedMap.points = cleanupBoundaryPoints(savedMap.points);
  setDetailStatusChip(savedMap);
  detailMapSummary.textContent = buildDetailSummary(savedMap);
  saveCreatedMapsToStorage();
  renderCreatedMaps();
  debug.add('ok', `detail map saved -> ${savedMap.title}`);
}

function currentDetailZoomForEnhance(provider) {
  const zoom = detailMap.getZoom();
  const providerMax = detailEnhanceTargetZoom(provider);
  return Math.max(0, Math.min(zoom, providerMax));
}

async function detectZonePaths() {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap || savedMap.points.length < 3) {
    detailToolStatus.textContent = 'Need a trimmed blue area before detecting zone paths.';
    return;
  }
  if (detailState.viewerMode) return;
  const bbox = polygonBoundingBox(savedMap.points);
  const query = `
[out:json][timeout:25];
(
  way["highway"]${bbox};
);
out geom tags;
`;
  detailToolStatus.textContent = 'Detecting routed and fallback path lines inside the blue area...';
  detectZonePathsButton.disabled = true;
  try {
    const payload = await fetchOverpassPayload(query);
    const existingKeys = new Set(savedMap.mapDetails.paths.map((path) => pathKeyFromPoints(path.points)));
    let added = 0;
    const imported = [];
    (payload.elements || [])
      .filter((element) => element.type === 'way' && Array.isArray(element.geometry) && element.geometry.length >= 2)
      .forEach((element) => {
        const geometry = element.geometry.map((point) => ({ lat: Number(point.lat), lng: Number(point.lon) }))
          .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng));
        clipPolylineToPolygon(geometry, savedMap.points).forEach((chunk) => {
          const cleanedChunk = cleanupBoundaryPoints(chunk);
          if (cleanedChunk.length < 2) return;
          const key = pathKeyFromPoints(cleanedChunk);
          if (!key || existingKeys.has(key)) return;
          const nextPath = buildDetectedPath(cleanedChunk, element.tags || {}, savedMap);
          imported.push(nextPath);
          existingKeys.add(key);
          added += 1;
        });
      });
    const collapsedImported = collapseDetectedMainPaths(imported);
    let shortcutImports = [];
    let shortcutConfidenceSummary = '';
    try {
      const lineDetection = await detectShortcutSegmentsFromTiles(savedMap);
      shortcutImports = buildShortcutImports(savedMap, lineDetection);
      const confidenceCounts = { strong: 0, medium: 0, weak: 0 };
      shortcutImports.forEach((path) => {
        const confidence = path.detectConfidence || 'weak';
        confidenceCounts[confidence] = (confidenceCounts[confidence] || 0) + 1;
      });
      if (shortcutImports.length) {
        shortcutConfidenceSummary = ` Shortcuts: ${confidenceCounts.strong || 0} strong, ${confidenceCounts.medium || 0} medium, ${confidenceCounts.weak || 0} weak.`;
      }
    } catch (shortcutError) {
      debug.add('warn', `shortcut cv detect skipped: ${shortcutError.message}`);
    }
    collapsedImported.forEach((path) => {
      if (!path.name || path.name.startsWith('Main Path')) {
        path.name = path.pathType === 'main'
          ? `Main Path ${savedMap.mapDetails.paths.filter((item) => (item.pathType || 'main') === 'main').length + 1}`
          : path.name;
      }
      savedMap.mapDetails.paths.push(path);
    });
    shortcutImports.forEach((path) => {
      savedMap.mapDetails.paths.push(path);
    });
    detailMapSummary.textContent = buildDetailSummary(savedMap);
    renderDetailMap(true);
    detailToolStatus.textContent = added
      ? `Detected ${added} raw path(s), imported ${collapsedImported.length} classified path(s), and ${shortcutImports.length} shortcut candidate(s) inside the blue area.${shortcutConfidenceSummary}`
      : 'No new paths were detected inside the blue area.';
    debug.add('ok', `zone path detector -> ${added} imported`);
  } catch (error) {
    detailToolStatus.textContent = `Zone path detector failed: ${error.message}`;
    debug.add('error', `zone path detector failed: ${error.message}`);
  } finally {
    detectZonePathsButton.disabled = false;
  }
}

function traceConnectPaths() {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap || !savedMap.mapDetails.paths.length || detailState.viewerMode) return;
  const connectThresholdMeters = 24;
  const originLat = savedMap.points.length ? polygonCenter(savedMap.points).lat : detailMap.getCenter().lat;
  let connections = 0;

  savedMap.mapDetails.paths.forEach((path, pathIndex) => {
    ['start', 'end'].forEach((endpointKind) => {
      const currentPoint = endpointKind === 'start' ? path.points[0] : path.points[path.points.length - 1];
      if (!currentPoint) return;
      const currentMeters = latLngToLocalMeters(currentPoint, originLat);
      let best = null;

      savedMap.mapDetails.paths.forEach((otherPath, otherIndex) => {
        if (pathIndex === otherIndex || otherPath.points.length < 2) return;

        const endpoints = [
          { point: otherPath.points[0], mode: 'endpoint' },
          { point: otherPath.points[otherPath.points.length - 1], mode: 'endpoint' },
        ];
        endpoints.forEach((candidate) => {
          const distance = Math.hypot(
            currentMeters.x - latLngToLocalMeters(candidate.point, originLat).x,
            currentMeters.y - latLngToLocalMeters(candidate.point, originLat).y,
          );
          if (distance <= connectThresholdMeters && (!best || distance < best.distance)) {
            best = { point: candidate.point, distance, mode: 'endpoint' };
          }
        });

        for (let index = 0; index < otherPath.points.length - 1; index += 1) {
          const start = latLngToLocalMeters(otherPath.points[index], originLat);
          const end = latLngToLocalMeters(otherPath.points[index + 1], originLat);
          const projected = projectPointOnSegmentMeters(currentMeters, start, end);
          if (projected.distance <= connectThresholdMeters && (!best || projected.distance < best.distance)) {
            best = {
              point: localMetersToLatLng(projected, originLat),
              distance: projected.distance,
              mode: 'segment',
            };
          }
        }
      });

      if (!best) return;
      if (!Array.isArray(path.sourcePoints) || path.sourcePoints.length < 2) {
        path.sourcePoints = clonePathPoints(path.points);
      }
      const newPoint = { lat: best.point.lat, lng: best.point.lng };
      if (endpointKind === 'start') {
        path.points[0] = newPoint;
      } else {
        path.points[path.points.length - 1] = newPoint;
      }
      connections += 1;
    });
  });

  detailMapSummary.textContent = buildDetailSummary(savedMap);
  renderDetailMap(true);
  detailToolStatus.textContent = connections
    ? `Trace connect joined ${connections} loose path end(s) onto nearby paths.`
    : 'Trace connect found no loose path ends close enough to join.';
  debug.add('ok', `trace connect -> ${connections} end(s) joined`);
}

async function buildEnhancedView(options = {}) {
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (!savedMap) return;
  const { provider } = activeDetailProvider();
  if (!provider) {
    detailAiStatus.textContent = 'No active provider found for sharpening.';
    return;
  }
  const bounds = detailMap.getBounds();
  const sourceKey = detailEnhancedSourceKey(provider, bounds);
  const payload = {
    mapId: savedMap.id,
    model: detailAiModel.value,
    zoom: currentDetailZoomForEnhance(provider),
    provider: {
      name: provider.name,
      label: provider.label || provider.name,
      url: provider.url,
      options: provider.options || {},
    },
    bounds: {
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    },
  };
  detailAiStatus.textContent = options.auto
    ? `Preparing sharpened Esri cache from z${payload.zoom}...`
    : `Building sharpened cache with ${detailAiModel.value}...`;
  detailBuildEnhancedButton.disabled = true;
  try {
    const response = await fetch('/api/ai/enhance-view', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(result.error || `enhance failed with ${response.status}`);
    }
    detailState.enhancedReady = true;
    detailState.enhancedJobId = result.jobId;
    detailState.enhancedNativeZoom = payload.zoom;
    detailState.enhancedSourceKey = sourceKey;
    detailState.enhancedAuto = Boolean(options.auto);
    detailAiStatus.textContent = options.auto
      ? `Sharpened Esri cache ready from z${payload.zoom}; it will auto-show above that zoom.`
      : `Sharpened cache ready: ${result.tileCount} tile(s) via ${result.model}.`;
    if (options.auto) {
      syncAutoEnhancedVisibility();
    } else {
      applyEnhancedLayer();
    }
  } catch (error) {
    detailState.enhancedReady = false;
    detailState.enhancedJobId = '';
    detailState.enhancedNativeZoom = 0;
    detailState.enhancedSourceKey = '';
    detailState.enhancedAuto = false;
    removeEnhancedLayer();
    detailAiStatus.textContent = `Sharpened build failed: ${error.message}`;
    debug.add('error', `enhanced view failed: ${error.message}`);
  } finally {
    detailBuildEnhancedButton.disabled = false;
    updateEnhancedButtonUi();
    detailState.autoEnhanceInFlightKey = '';
  }
}

function queueAutoEnhanceForEsri() {
  window.clearTimeout(detailState.autoEnhanceTimer);
  const savedMap = getCreatedMapById(detailState.activeMapId);
  const { provider } = activeDetailProvider();
  if (!savedMap || detailState.baseMode !== 'satellite' || !isEsriProvider(provider)) {
    if (detailState.enhancedAuto && detailState.enhancedVisible) {
      removeEnhancedLayer();
      detailAiStatus.textContent = 'Esri auto-enhanced overlay hidden because the base map changed.';
    }
    syncAutoEnhancedVisibility();
    return;
  }

  const zoom = detailMap.getZoom();
  const nativeZoom = detailEnhanceTargetZoom(provider);
  if (zoom < nativeZoom) {
    syncAutoEnhancedVisibility();
    return;
  }

  const bounds = detailMap.getBounds();
  const sourceKey = detailEnhancedSourceKey(provider, bounds);
  detailState.autoEnhanceTimer = window.setTimeout(async () => {
    if (detailState.enhancedSourceKey === sourceKey && detailState.enhancedReady) {
      syncAutoEnhancedVisibility();
      return;
    }
    if (detailState.autoEnhanceInFlightKey === sourceKey) return;
    detailState.autoEnhanceInFlightKey = sourceKey;
    debug.add('warn', `auto-enhancing Esri tiles from z${nativeZoom} for deeper zoom use`);
    await buildEnhancedView({ auto: true });
  }, 300);
}

async function snapPathToRoads() {
  if (detailState.viewerMode) return;
  const points = detailState.draftPath.length >= 2
    ? detailState.draftPath
    : (getSelectedDetailItem()?.kind === 'path' ? getSelectedDetailItem().points : null);
  if (!points || points.length < 2) {
    detailToolStatus.textContent = 'Need a draft path or selected path with at least 2 points.';
    return;
  }
  const coords = points.map((point) => `${point.lng},${point.lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=false`;
  detailToolStatus.textContent = 'Snapping route to nearby roads...';
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error(`routing failed with ${response.status}`);
    }
    const payload = await response.json();
    const geometry = payload.routes?.[0]?.geometry?.coordinates;
    if (!Array.isArray(geometry) || geometry.length < 2) {
      throw new Error('no snapped route returned');
    }
    const snapped = geometry.map(([lng, lat]) => ({ lat, lng }));
    if (detailState.draftPath.length >= 2) {
      if (detailState.draftSourcePath.length < 2) {
        detailState.draftSourcePath = clonePathPoints(detailState.draftPath);
      }
      detailState.draftPath = snapped;
      detailToolStatus.textContent = `Snapped draft route with ${snapped.length} points`;
    } else {
      const path = getSelectedDetailItem();
      if (path?.kind === 'path') {
        if (!Array.isArray(path.sourcePoints) || path.sourcePoints.length < 2) {
          path.sourcePoints = clonePathPoints(path.points);
        }
        path.points = snapped;
        detailToolStatus.textContent = `Snapped saved route with ${snapped.length} points`;
      }
    }
    renderDetailMap();
  } catch (error) {
    detailToolStatus.textContent = `Snap route failed: ${error.message}`;
    debug.add('error', `snap route failed: ${error.message}`);
  }
}

function resetRouteGeometry() {
  if (detailState.viewerMode) return;
  if (detailState.draftSourcePath.length >= 2) {
    detailState.draftPath = clonePathPoints(detailState.draftSourcePath);
    detailState.draftSourcePath = [];
    updateDetailToolUi();
    renderDetailMap(true);
    detailToolStatus.textContent = 'Draft route reset to its original unsnapped shape.';
    return;
  }
  const path = getSelectedDetailItem();
  if (path?.kind === 'path' && Array.isArray(path.sourcePoints) && path.sourcePoints.length >= 2) {
    path.points = clonePathPoints(path.sourcePoints);
    renderDetailMap(true);
    detailToolStatus.textContent = 'Saved route reset to its original shape.';
    return;
  }
  detailToolStatus.textContent = 'No route reset source is available for the current selection.';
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
  updateZoomBadges();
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

map.on('zoomend zoomlevelschange', () => {
  updateZoomBadges();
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
  selectionState.shapeType = null;
  selectionState.radiusMeters = 0;
  selectionButtons.forEach((button) => button.classList.remove('active'));
  selectionCurrentButton.classList.remove('active');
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

toggleViewButton.addEventListener('click', () => {
  setViewMode(currentViewMode === 'satellite' ? 'street' : 'satellite');
});

switchSatelliteProviderButton.addEventListener('click', () => {
  cycleSatelliteProvider();
});

openEditorButton.addEventListener('click', () => {
  showEditorScreen();
});

openCreatedButton.addEventListener('click', () => {
  showCreatedScreen();
});

backHomeButton.addEventListener('click', () => {
  showHomeScreen();
});

backHomeFromCreatedButton.addEventListener('click', () => {
  showHomeScreen();
});

addMapFromCreatedButton.addEventListener('click', () => {
  showEditorScreen();
});

backToCreatedButton.addEventListener('click', () => {
  showCreatedScreen();
});

scanViewButton.addEventListener('click', () => {
  fetchAreaDetails('view');
});

scanAreaButton.addEventListener('click', () => {
  fetchAreaDetails('area');
});

scanLassoButton.addEventListener('click', () => {
  selectionState.shapeType = null;
  selectionState.radiusMeters = 0;
  selectionButtons.forEach((button) => button.classList.remove('active'));
  selectionCurrentButton.classList.remove('active');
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

trimSelectionButton.addEventListener('click', async () => {
  await startTrimFlow();
});

showSelectButton.addEventListener('click', () => {
  selectionState.presetVisible = !selectionState.presetVisible;
  selectionPanel.classList.toggle('hidden', !selectionState.presetVisible);
  updateDrawUi();
});

selectionToggle.addEventListener('click', () => {
  const collapsed = selectionPanel.classList.toggle('collapsed');
  selectionToggle.textContent = collapsed ? 'Show' : 'Hide';
});

selectionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setSelectionPreset(button.dataset.shape, Number(button.dataset.radius));
  });
});

selectionCurrentButton.addEventListener('click', () => {
  enableCurrentShapeMove();
});

trimCancelButton.addEventListener('click', () => {
  closeTrimModal();
});

trimSaveButton.addEventListener('click', () => {
  savePendingTrim();
});

toolDefinePathButton.addEventListener('click', () => {
  detailState.selectedItem = null;
  updateDetailInspector();
  setDetailMode(detailState.mode === 'path' ? 'view' : 'path');
});

detailSpotButtons.forEach((button) => {
  button.addEventListener('click', () => {
    detailState.selectedItem = null;
    updateDetailInspector();
    if (detailState.mode === 'spot' && detailState.activeSpotType === button.dataset.spotType) {
      setDetailMode('view');
      return;
    }
    setDetailMode('spot', button.dataset.spotType);
  });
});

finishPathButton.addEventListener('click', () => {
  finishDetailPath();
});

cancelToolButton.addEventListener('click', () => {
  cancelDetailTool();
});

saveDetailMapButton.addEventListener('click', () => {
  saveDetailMapEdits();
});

detailBuildEnhancedButton.addEventListener('click', async () => {
  await buildEnhancedView();
});

detailToggleEnhancedButton.addEventListener('click', () => {
  if (!detailState.enhancedReady) return;
  if (detailState.enhancedVisible) {
    removeEnhancedLayer();
      detailAiStatus.textContent = 'Sharpened overlay hidden. Open Advanced to show it again.';
    return;
  }
  applyEnhancedLayer();
  detailAiStatus.textContent = 'Sharpened overlay enabled.';
});

detailToggleViewerButton.addEventListener('click', () => {
  detailState.viewerMode = !detailState.viewerMode;
  if (detailState.viewerMode) {
    cancelDetailTool();
  }
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (savedMap) {
    updateDetailViewerUi(savedMap);
    updateDetailInspector();
    renderDetailMap(true);
  }
});

detailToggleBaseButton.addEventListener('click', () => {
  setDetailBaseMode(detailState.baseMode === 'satellite' ? 'street' : 'satellite');
});

detailSwitchProviderButton.addEventListener('click', () => {
  cycleDetailSatelliteProvider();
});

detailHideRestButton.addEventListener('click', () => {
  detailState.hideRestMap = !detailState.hideRestMap;
  const savedMap = getCreatedMapById(detailState.activeMapId);
  if (savedMap) {
    updateDetailViewerUi(savedMap);
    renderDetailMap(true);
  }
});

[detailItemName, detailItemTag, detailItemDetails, detailItemHeat, detailItemColor, detailItemOpacity, detailPathType, detailPathWidth, detailPathMarking, detailPathRadius, detailPathZoneEnabled, detailItemRadius, detailItemShape].forEach((field) => {
  field.addEventListener('input', () => {
    updateSelectedDetailItemFromForm();
  });
  field.addEventListener('change', () => {
    updateSelectedDetailItemFromForm();
  });
});

deleteDetailItemButton.addEventListener('click', () => {
  deleteSelectedDetailItem();
});

snapPathButton.addEventListener('click', async () => {
  await snapPathToRoads();
});

resetRouteButton.addEventListener('click', () => {
  resetRouteGeometry();
});

detectZonePathsButton.addEventListener('click', async () => {
  await detectZonePaths();
});

traceConnectPathsButton.addEventListener('click', () => {
  traceConnectPaths();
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

detailMap.on('click', (event) => {
  if (detailState.viewerMode) return;
  if (detailState.mode === 'path') {
    detailState.draftPath.push(event.latlng);
    updateDetailToolUi();
    renderDetailMap(true);
    return;
  }
  if (detailState.mode === 'spot') {
    addSpotToDetailMap(event.latlng);
  }
});

detailMap.whenReady(() => {
  debug.add('ok', `detail map ready at ${detailMap.getCenter().lat.toFixed(5)}, ${detailMap.getCenter().lng.toFixed(5)}`);
  updateZoomBadges();
  queueAutoEnhanceForEsri();
});

detailMap.on('zoomend zoomlevelschange', () => {
  updateZoomBadges();
  queueAutoEnhanceForEsri();
});

detailMap.on('moveend', () => {
  queueAutoEnhanceForEsri();
});

window.addEventListener('keydown', (event) => {
  if (controlState.activeScreen === 'detail' && event.key === 'Escape') {
    cancelDetailTool();
  }
});

window.addEventListener('keydown', (event) => {
  const isUndo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z';
  if (!isUndo) return;
  event.preventDefault();
  if (controlState.activeScreen === 'detail' && detailState.mode === 'path' && detailState.draftPath.length) {
    detailState.draftPath.pop();
    updateDetailToolUi();
    renderDetailMap(true);
    return;
  }
  removePoint();
});

window.addEventListener('resize', () => {
  syncViewportHeight();
  map.invalidateSize();
  detailMap.invalidateSize();
  renderOverlay();
  updateZoomBadges();
  debug.add('warn', `resize -> ${window.innerWidth}x${window.innerHeight}`);
  logSnapshot('resize');
});

exportMapsButton.addEventListener('click', () => {
  exportMapsToJson();
});

importMapsButton.addEventListener('click', () => {
  importMapsInput.click();
});

importMapsInput.addEventListener('change', async (event) => {
  const [file] = event.target.files || [];
  await importMapsFromFile(file);
});

window.addEventListener('beforeunload', () => {
  try {
    localStorage.setItem(CREATED_MAPS_STORAGE_KEY, JSON.stringify(controlState.createdMaps));
  } catch (error) {
    debug.add('error', `local save before unload failed: ${error.message}`);
  }
  if (navigator.sendBeacon) {
    const payload = JSON.stringify(buildServerStoragePayload());
    autosaveState.lastSavedHash = payload;
    navigator.sendBeacon(SERVER_MAP_STORAGE_ENDPOINT, new Blob([payload], { type: 'application/json' }));
  }
});

loadCreatedMapsFromStorage();
renderCreatedMaps();
showHomeScreen();
updateDrawUi();
updateZoomBadges();
loadCreatedMapsFromServer();

window.setInterval(() => {
  logSnapshot('poll');
}, 2500);
