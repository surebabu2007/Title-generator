import * as THREE from 'three';

export class Lighting {
  constructor(scene) {
    this.scene = scene;

    this.key = new THREE.DirectionalLight(0xffffff, 2);
    this.key.position.set(5, 5, 5);
    scene.add(this.key);

    this.fill = new THREE.DirectionalLight(0x8899cc, 0.3);
    this.fill.position.set(-3, 2, -2);
    scene.add(this.fill);

    this.rim = new THREE.DirectionalLight(0xaabbff, 1.5);
    this.rim.position.set(0, 0, -5);
    scene.add(this.rim);

    this.ambient = new THREE.AmbientLight(0xffffff, 0.1);
    scene.add(this.ambient);

    this.center = new THREE.PointLight(0xff8833, 1.5, 10);
    this.center.position.set(0, 0, 1);
    scene.add(this.center);
  }

  setPreset(cfg) {
    this.key.color.set(cfg.key.color);
    this.key.intensity = cfg.key.intensity;
    this.fill.color.set(cfg.fill.color);
    this.fill.intensity = cfg.fill.intensity;
    this.rim.color.set(cfg.rim.color);
    this.rim.intensity = cfg.rim.intensity;
    this.ambient.color.set(cfg.ambient.color);
    this.ambient.intensity = cfg.ambient.intensity;
    this.center.color.set(cfg.center.color);
    this.center.intensity = cfg.center.intensity;
  }
}
