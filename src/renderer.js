import { SceneManager } from './scene/SceneManager.js';
import { Exporter } from './export/Exporter.js';
import { debounce } from './utils/debounce.js';

// --- Init ---
const viewport = document.getElementById('viewport');
const sceneManager = new SceneManager(viewport);
const exporter = new Exporter(sceneManager);

// Load default font and start
const defaultFontPath = new URL('../assets/fonts/helvetiker_bold.typeface.json', import.meta.url).href;

sceneManager.loadFont(defaultFontPath).then(() => {
  sceneManager.animate();
});

// --- UI Controls ---
const titleInput = document.getElementById('title-input');
const fontSelect = document.getElementById('font-select');
const resolutionSelect = document.getElementById('resolution');
const exportBtn = document.getElementById('export-btn');
const clipboardBtn = document.getElementById('clipboard-btn');
const resetCameraBtn = document.getElementById('reset-camera-btn');
const fpsCounter = document.getElementById('fps-counter');
const exportOverlay = document.getElementById('export-overlay');
const formatBtns = document.querySelectorAll('.toggle-btn[data-format]');

let selectedFormat = 'png';

// --- Populate font selector ---
(async () => {
  const fonts = await window.api.getFonts();
  for (const font of fonts) {
    const option = document.createElement('option');
    option.value = font.file;
    option.textContent = font.name;
    fontSelect.appendChild(option);
  }
})();

// Font change handler
fontSelect.addEventListener('change', async () => {
  const val = fontSelect.value;
  let fontUrl;

  if (val === '__default__') {
    fontUrl = defaultFontPath;
  } else {
    fontUrl = new URL(`../fonts/${val}`, import.meta.url).href;
  }

  fontSelect.disabled = true;
  try {
    const currentText = titleInput.value.trim() || 'TITLE';
    await sceneManager.loadFont(fontUrl);
    sceneManager.updateTitle(currentText);
  } catch (err) {
    console.error('Font load failed:', err);
  }
  fontSelect.disabled = false;
});

// Text input with debounce
const onTextChange = debounce((text) => {
  if (text.trim()) {
    sceneManager.updateTitle(text.trim());
  }
}, 300);

titleInput.addEventListener('input', (e) => {
  onTextChange(e.target.value);
});

// Format toggle
formatBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    formatBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedFormat = btn.dataset.format;
  });
});

// Export
async function doExport() {
  exportOverlay.classList.remove('hidden');
  try {
    await new Promise((r) => setTimeout(r, 50));
    const resolution = resolutionSelect.value;
    await exporter.exportImage(resolution, selectedFormat);
  } catch (err) {
    console.error('Export failed:', err);
  }
  exportOverlay.classList.add('hidden');
}

exportBtn.addEventListener('click', doExport);

// Clipboard
clipboardBtn.addEventListener('click', async () => {
  exportOverlay.classList.remove('hidden');
  try {
    await new Promise((r) => setTimeout(r, 50));
    await exporter.copyToClipboard();
  } catch (err) {
    console.error('Clipboard copy failed:', err);
  }
  exportOverlay.classList.add('hidden');
});

// Reset camera
resetCameraBtn.addEventListener('click', () => {
  sceneManager.resetCamera();
});

// FPS counter update
setInterval(() => {
  fpsCounter.textContent = `${sceneManager.getFps()} FPS`;
}, 500);

// Keyboard shortcuts from main process
window.api.onShortcut((action) => {
  if (action === 'export') doExport();
  if (action === 'reset-camera') sceneManager.resetCamera();
});

// ========================================
// Magic Preset Controls
// ========================================

const magicSliders = {
  size:      { el: document.getElementById('magic-size'),      val: document.getElementById('val-size'),      param: 'sizeMultiplier', decimals: 2 },
  bloom:     { el: document.getElementById('magic-bloom'),     val: document.getElementById('val-bloom'),     param: '_bloom_strength', decimals: 1 },
  threshold: { el: document.getElementById('magic-threshold'), val: document.getElementById('val-threshold'), param: '_bloom_threshold', decimals: 2 },
  gravity:   { el: document.getElementById('magic-gravity'),   val: document.getElementById('val-gravity'),   param: 'gravity', decimals: 1 },
  spring:    { el: document.getElementById('magic-spring'),    val: document.getElementById('val-spring'),    param: 'spring', decimals: 1 },
  radius:    { el: document.getElementById('magic-radius'),    val: document.getElementById('val-radius'),    param: 'mouseRadius', decimals: 1 },
  strength:  { el: document.getElementById('magic-strength'),  val: document.getElementById('val-strength'),  param: 'mouseStrength', decimals: 1 },
  bounce:    { el: document.getElementById('magic-bounce'),    val: document.getElementById('val-bounce'),    param: 'groundBounce', decimals: 2 },
  damping:   { el: document.getElementById('magic-damping'),   val: document.getElementById('val-damping'),   param: 'damping', decimals: 3 },
  reform:    { el: document.getElementById('magic-reform'),    val: document.getElementById('val-reform'),    param: 'reformDelay', decimals: 1 },
};

const magicColors = {
  color1:  { el: document.getElementById('magic-color1'),  param: 'color1' },
  color2:  { el: document.getElementById('magic-color2'),  param: 'color2' },
  color3:  { el: document.getElementById('magic-color3'),  param: 'color3' },
};

// Wire sliders
for (const [key, cfg] of Object.entries(magicSliders)) {
  cfg.el.addEventListener('input', () => {
    const v = parseFloat(cfg.el.value);
    cfg.val.textContent = v.toFixed(cfg.decimals);

    if (cfg.param === '_bloom_strength') {
      sceneManager.postProcessing.bloomPass.strength = v;
    } else if (cfg.param === '_bloom_threshold') {
      sceneManager.postProcessing.bloomPass.threshold = v;
    } else {
      sceneManager.magicGround.setParam(cfg.param, v);
    }
  });
}

// Wire color pickers
for (const [key, cfg] of Object.entries(magicColors)) {
  cfg.el.addEventListener('input', () => {
    sceneManager.magicGround.setParam(cfg.param, cfg.el.value);
  });
}

// Reform All button
const magicReformBtn = document.getElementById('magic-reform-btn');
magicReformBtn.addEventListener('click', () => {
  sceneManager.magicGround.reformAll();
});

// Reset button
const magicResetBtn = document.getElementById('magic-reset-btn');
magicResetBtn.addEventListener('click', () => {
  // Reset physics
  sceneManager.magicGround.resetDefaults();
  const defaults = sceneManager.magicGround.getDefaults();

  // Reset bloom
  sceneManager.postProcessing.bloomPass.strength = 2.2;
  sceneManager.postProcessing.bloomPass.threshold = 0.15;

  // Reset slider values
  magicSliders.size.el.value = defaults.sizeMultiplier;
  magicSliders.size.val.textContent = defaults.sizeMultiplier.toFixed(2);
  magicSliders.bloom.el.value = 2.2;
  magicSliders.bloom.val.textContent = '2.2';
  magicSliders.threshold.el.value = 0.15;
  magicSliders.threshold.val.textContent = '0.15';
  magicSliders.gravity.el.value = defaults.gravity;
  magicSliders.gravity.val.textContent = defaults.gravity.toFixed(1);
  magicSliders.spring.el.value = defaults.spring;
  magicSliders.spring.val.textContent = defaults.spring.toFixed(1);
  magicSliders.radius.el.value = defaults.mouseRadius;
  magicSliders.radius.val.textContent = defaults.mouseRadius.toFixed(1);
  magicSliders.strength.el.value = defaults.mouseStrength;
  magicSliders.strength.val.textContent = defaults.mouseStrength.toFixed(1);
  magicSliders.bounce.el.value = defaults.groundBounce;
  magicSliders.bounce.val.textContent = defaults.groundBounce.toFixed(2);
  magicSliders.damping.el.value = defaults.damping;
  magicSliders.damping.val.textContent = defaults.damping.toFixed(3);
  magicSliders.reform.el.value = defaults.reformDelay;
  magicSliders.reform.val.textContent = defaults.reformDelay.toFixed(1);

  // Reset colors
  magicColors.color1.el.value = '#99bbff';
  magicColors.color2.el.value = '#ffbb33';
  magicColors.color3.el.value = '#ffffff';

  // Re-apply preset colors
  sceneManager.magicGround.setParam('color1', '#99bbff');
  sceneManager.magicGround.setParam('color2', '#ffbb33');
  sceneManager.magicGround.setParam('color3', '#ffffff');
});
