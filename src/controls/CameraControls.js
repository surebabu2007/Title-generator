import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as THREE from 'three';

const DEFAULT_POSITION = new THREE.Vector3(0, 1, 5);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

export class CameraControls {
  constructor(camera, domElement) {
    this.camera = camera;
    this.controls = new OrbitControls(camera, domElement);

    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;

    // Limits
    this.controls.minAzimuthAngle = -Math.PI / 2; // -90°
    this.controls.maxAzimuthAngle = Math.PI / 2;   // +90°
    this.controls.minPolarAngle = THREE.MathUtils.degToRad(30);
    this.controls.maxPolarAngle = THREE.MathUtils.degToRad(150);
    this.controls.minDistance = 3;
    this.controls.maxDistance = 8;

    this.controls.target.copy(DEFAULT_TARGET);
  }

  reset() {
    this.camera.position.copy(DEFAULT_POSITION);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.update();
  }

  update() {
    this.controls.update();
  }

  dispose() {
    this.controls.dispose();
  }
}
