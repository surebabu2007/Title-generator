import * as THREE from 'three';
import { Font, FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

export class TitleMesh {
  constructor(scene) {
    this.scene = scene;
    this.font = null;
    this.mesh = null;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Animation state
    this.animating = false;
    this.animProgress = 0;
    this.animDuration = 0.6;

    this.material = new THREE.MeshPhysicalMaterial({
      color: 0xcc7722,
      metalness: 0.95,
      roughness: 0.15,
      emissive: 0xff4400,
      emissiveIntensity: 0.2,
      clearcoat: 0,
      transmission: 0,
      iridescence: 0,
      transparent: true,
      opacity: 1,
    });
  }

  async loadFont(url) {
    const isTTF = /\.(ttf|otf)$/i.test(url);

    if (isTTF) {
      return new Promise((resolve, reject) => {
        const loader = new TTFLoader();
        loader.load(url, (json) => {
          this.font = new Font(json);
          resolve(this.font);
        }, undefined, reject);
      });
    }

    return new Promise((resolve, reject) => {
      const loader = new FontLoader();
      loader.load(url, (font) => {
        this.font = font;
        resolve(font);
      }, undefined, reject);
    });
  }

  createText(text) {
    if (!this.font || !text.trim()) return;

    // Remove old mesh
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.group.remove(this.mesh);
    }

    // Scale font size based on text length
    let fontSize = 1.0;
    if (text.length > 12) fontSize = 0.7;
    if (text.length > 20) fontSize = 0.5;
    if (text.length > 30) fontSize = 0.35;

    const geometry = new TextGeometry(text, {
      font: this.font,
      size: fontSize,
      depth: 0.6,
      curveSegments: 12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.08,
      bevelOffset: 0,
      bevelSegments: 5,
    });

    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox;
    const centerX = -(bbox.max.x - bbox.min.x) / 2;
    const centerY = -(bbox.max.y - bbox.min.y) / 2;
    geometry.translate(centerX, centerY, 0);

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.group.add(this.mesh);

    // Start entry animation
    this.animating = true;
    this.animProgress = 0;
    this.group.scale.set(0.8, 0.8, 0.8);
    this.material.opacity = 0;
  }

  getBoundingBox() {
    if (!this.mesh) return null;
    const box = new THREE.Box3().setFromObject(this.mesh);
    return box;
  }

  setPreset(cfg) {
    this.material.color.set(cfg.color);
    this.material.metalness = cfg.metalness;
    this.material.roughness = cfg.roughness;
    this.material.emissive.set(cfg.emissive);
    this.material.emissiveIntensity = cfg.emissiveIntensity;
    this.material.clearcoat = cfg.clearcoat || 0;
    this.material.transmission = cfg.transmission || 0;
    this.material.iridescence = cfg.iridescence || 0;
    // If transmission is used, disable transparency to let transmission work
    if (cfg.transmission > 0 && !this.animating) {
      this.material.transparent = true;
    }
  }

  update(delta) {
    if (!this.animating) return;

    this.animProgress += delta / this.animDuration;
    if (this.animProgress >= 1) {
      this.animProgress = 1;
      this.animating = false;
    }

    // Ease out cubic
    const t = 1 - Math.pow(1 - this.animProgress, 3);
    const scale = 0.8 + 0.2 * t;
    this.group.scale.set(scale, scale, scale);
    this.material.opacity = t;
  }
}
