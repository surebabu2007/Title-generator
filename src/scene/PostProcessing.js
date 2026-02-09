import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

export class PostProcessing {
  constructor(renderer, scene, camera) {
    this.composer = new EffectComposer(renderer);

    const renderPass = new RenderPass(scene, camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.2, 0.4, 0.5
    );
    this.composer.addPass(this.bloomPass);

    this.fxaaPass = new ShaderPass(FXAAShader);
    this.composer.addPass(this.fxaaPass);

    this._updateFXAA(window.innerWidth, window.innerHeight);
  }

  _updateFXAA(w, h) {
    this.fxaaPass.material.uniforms['resolution'].value.set(1 / w, 1 / h);
  }

  setPreset(cfg) {
    this.bloomPass.strength = cfg.strength;
    this.bloomPass.threshold = cfg.threshold;
  }

  setSize(w, h) {
    this.composer.setSize(w, h);
    this.bloomPass.resolution.set(w, h);
    this._updateFXAA(w, h);
  }

  render() {
    this.composer.render();
  }
}
