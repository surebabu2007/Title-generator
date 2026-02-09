import * as THREE from 'three';
import { Lighting } from './Lighting.js';
import { TitleMesh } from './TitleMesh.js';
import { PostProcessing } from './PostProcessing.js';
import { MagicGround } from './MagicGround.js';
import { CameraControls } from '../controls/CameraControls.js';
import { PRESETS, DEFAULT_PRESET } from './EffectPresets.js';

export class SceneManager {
  constructor(container) {
    this.container = container;
    this.clock = new THREE.Clock();
    this.fpsFrames = 0;
    this.fpsTime = 0;
    this.currentFps = 60;
    this.currentPreset = DEFAULT_PRESET;

    this._initScene();
    this._initRenderer();
    this._initCamera();
    this._initModules();
    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
    this._onResize();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(PRESETS[DEFAULT_PRESET].bg);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);
  }

  _initCamera() {
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(0, 1, 5);
    this.camera.lookAt(0, 0, 0);
  }

  _initModules() {
    this.lighting = new Lighting(this.scene);
    this.titleMesh = new TitleMesh(this.scene);
    this.magicGround = new MagicGround(this.scene, this.camera, this.renderer.domElement);
    this.postProcessing = new PostProcessing(this.renderer, this.scene, this.camera);
    this.cameraControls = new CameraControls(this.camera, this.renderer.domElement);

    this.setPreset(DEFAULT_PRESET);
  }

  _onResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postProcessing.setSize(w, h);
  }

  setPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;
    this.currentPreset = name;

    this.scene.background.set(preset.bg);
    this.lighting.setPreset(preset.lighting);
    this.titleMesh.setPreset(preset.material);
    this.magicGround.setPreset(preset.magicGround);
    this.postProcessing.setPreset(preset.bloom);

    // Hide solid text mesh in magic mode (text is all particles)
    if (preset.magicGround && preset.magicGround.visible) {
      this.titleMesh.group.visible = false;
      if (this.titleMesh.font) {
        this.magicGround.sampleTextShape(this.titleMesh.font, this.currentText || 'TITLE');
      }
    } else {
      this.titleMesh.group.visible = true;
    }
  }

  async loadFont(url) {
    await this.titleMesh.loadFont(url);
    this.titleMesh.createText('TITLE');
    this.currentText = 'TITLE';
    if (this.magicGround.visible) {
      this.magicGround.sampleTextShape(this.titleMesh.font, 'TITLE');
    }
  }

  updateTitle(text) {
    this.currentText = text;
    this.titleMesh.createText(text);
    if (this.magicGround.visible && this.titleMesh.font) {
      this.magicGround.sampleTextShape(this.titleMesh.font, text);
    }
  }

  resetCamera() {
    this.cameraControls.reset();
  }

  getFps() {
    return this.currentFps;
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    this.fpsFrames++;
    this.fpsTime += delta;
    if (this.fpsTime >= 0.5) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsTime);
      this.fpsFrames = 0;
      this.fpsTime = 0;
    }

    this.titleMesh.update(delta);
    this.magicGround.update(delta, elapsed);
    this.cameraControls.update();

    this.postProcessing.render();
  }

  renderToBuffer(width, height, format) {
    const prevW = this.renderer.domElement.width;
    const prevH = this.renderer.domElement.height;
    const prevPixelRatio = this.renderer.getPixelRatio();

    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.postProcessing.setSize(width, height);
    this.postProcessing.render();

    const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const quality = format === 'jpeg' ? 0.95 : undefined;
    const dataUrl = this.renderer.domElement.toDataURL(mimeType, quality);

    this.renderer.setPixelRatio(prevPixelRatio);
    this.renderer.setSize(prevW / prevPixelRatio, prevH / prevPixelRatio);
    this.camera.aspect = (prevW / prevPixelRatio) / (prevH / prevPixelRatio);
    this.camera.updateProjectionMatrix();
    this.postProcessing.setSize(prevW / prevPixelRatio, prevH / prevPixelRatio);

    return dataUrl;
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.cameraControls.dispose();
    this.magicGround.dispose();
    this.renderer.dispose();
  }
}
