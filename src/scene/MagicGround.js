import * as THREE from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

const PARTICLE_COUNT = 8000;
const GROUND_Y = -1.6;

// Defaults (exposed for tuning)
const DEFAULTS = {
  gravity: 4.0,
  spring: 2.2,
  damping: 0.94,
  mouseRadius: 2.0,
  mouseStrength: 14.0,
  groundBounce: 0.35,
  groundFriction: 0.85,
  sizeMultiplier: 1.0,
  reformDelay: 1.5,       // seconds before knocked particles start returning (lower = faster reform)
};

export class MagicGround {
  constructor(scene, camera, domElement) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.visible = false;
    this.font = null;
    this.currentText = '';

    // Mouse interaction
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(9999, 9999);
    this.mouseWorld = new THREE.Vector3(0, 0, 0);
    this.prevMouseWorld = new THREE.Vector3(0, 0, 0);
    this.mouseVelocity = new THREE.Vector3(0, 0, 0);
    this.mouseActive = false;

    // Tunable parameters
    this.gravity = DEFAULTS.gravity;
    this.spring = DEFAULTS.spring;
    this.damping = DEFAULTS.damping;
    this.mouseRadius = DEFAULTS.mouseRadius;
    this.mouseStrength = DEFAULTS.mouseStrength;
    this.groundBounce = DEFAULTS.groundBounce;
    this.groundFriction = DEFAULTS.groundFriction;
    this.sizeMultiplier = DEFAULTS.sizeMultiplier;
    this.reformDelay = DEFAULTS.reformDelay;

    // Per-particle CPU state
    this.origins = new Float32Array(PARTICLE_COUNT * 3);
    this.positions = new Float32Array(PARTICLE_COUNT * 3);
    this.velocities = new Float32Array(PARTICLE_COUNT * 3);
    // Per-particle life state: 1.0 = alive at origin, decreases when knocked to ground
    this.life = new Float32Array(PARTICLE_COUNT);
    // Whether particle was hit by mouse (for drop behavior)
    // 0 = normal, 1 = knocked/falling, 2 = reforming (flying back to origin)
    this.knocked = new Uint8Array(PARTICLE_COUNT);
    // Bounce count per particle
    this.bounces = new Uint8Array(PARTICLE_COUNT);
    // Time since knocked (seconds) - drives reform timer
    this.knockedAge = new Float32Array(PARTICLE_COUNT);

    this._initParticles();
    this._initInteractionPlane();
    this._bindEvents();
  }

  _initParticles() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      this.origins[i3] = 0;
      this.origins[i3 + 1] = 0;
      this.origins[i3 + 2] = 0;
      this.positions[i3] = (Math.random() - 0.5) * 6;
      this.positions[i3 + 1] = Math.random() * 3;
      this.positions[i3 + 2] = (Math.random() - 0.5) * 2;
      this.velocities[i3] = 0;
      this.velocities[i3 + 1] = 0;
      this.velocities[i3 + 2] = 0;
      this.life[i] = 1.0;
      this.knocked[i] = 0;
      this.bounces[i] = 0;
      this.knockedAge[i] = 0;
    }

    const phases = new Float32Array(PARTICLE_COUNT);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const seeds = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      phases[i] = Math.random() * Math.PI * 2;
      sizes[i] = 0.035 + Math.random() * 0.06;
      seeds[i] = Math.random();
    }

    // Upload life as a dynamic attribute
    this.lifeAttr = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) this.lifeAttr[i] = 1.0;

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    this.geometry.setAttribute('aLife', new THREE.BufferAttribute(this.lifeAttr, 1));

    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(0x88aaff) },
        uColor2: { value: new THREE.Color(0xffaa44) },
        uColor3: { value: new THREE.Color(0xffffff) },
        uGroundY: { value: GROUND_Y },
        uSizeMul: { value: 1.0 },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        attribute float aSize;
        attribute float aSeed;
        attribute float aLife;

        uniform float uTime;
        uniform float uGroundY;
        uniform float uSizeMul;

        varying float vAlpha;
        varying float vMix;
        varying float vHeight;
        varying float vLife;

        void main() {
          vec3 pos = position;

          // Sparkle wobble - more visible
          float wobble = sin(uTime * 4.0 + aPhase * 6.2831) * 0.015;
          pos.x += wobble;
          pos.y += cos(uTime * 3.0 + aPhase * 5.0) * 0.012;

          vHeight = clamp((pos.y - uGroundY) / 2.5, 0.0, 1.0);
          vLife = aLife;
          vMix = aSeed;

          // Base alpha - MUCH brighter
          vAlpha = 0.7 + 0.3 * vHeight;

          // Twinkle - keep minimum brightness higher
          float twinkle = sin(uTime * (5.0 + aSeed * 8.0) + aPhase * 25.0);
          vAlpha *= 0.65 + 0.35 * twinkle;

          // Dying particles glow hot then fade
          if (aLife < 1.0) {
            // Flash bright orange/white on first bounce, then dim
            float deathFlash = smoothstep(0.8, 0.95, aLife) * 1.5;
            vAlpha = aLife * (0.8 + deathFlash);
          }

          // Ground proximity glow - particles pooling on ground glow brighter
          float groundProx = smoothstep(0.4, 0.0, pos.y - uGroundY);
          vAlpha += groundProx * 0.5 * aLife;

          // Life fadeout
          vAlpha *= smoothstep(0.0, 0.15, aLife);

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          // Bigger particles overall, even bigger on ground
          float sizeBoost = 1.2 + groundProx * 0.8;
          gl_PointSize = aSize * sizeBoost * uSizeMul * 600.0 / -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        varying float vMix;
        varying float vHeight;
        varying float vLife;

        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;

        void main() {
          vec2 p = gl_PointCoord - vec2(0.5);
          float d = length(p);
          if (d > 0.5) discard;

          // Multi-layer sparkle shape
          float ax = abs(p.x);
          float ay = abs(p.y);

          // 4-point star rays - more pronounced
          float cross4 = exp(-min(ax, ay) * 8.0);
          // 45-degree rotated rays for 8-point star
          float diag = abs(p.x - p.y) * 0.707;
          float diag2 = abs(p.x + p.y) * 0.707;
          float cross8 = exp(-min(diag, diag2) * 10.0);

          // Soft glow circle
          float glow = exp(-d * 3.0);
          // Hot core
          float core = exp(-d * 12.0);

          // Combine: bright star shape with soft halo
          float shape = max(max(cross4, cross8 * 0.6), glow * 0.8) + core * 1.5;

          // Color layers
          vec3 baseColor = mix(uColor1, uColor2, vMix);
          // White-hot core
          vec3 color = mix(baseColor * 1.3, uColor3, core * 0.95);
          // Outer glow halo tinted
          color += baseColor * glow * 0.4;

          // Dying particles go warm orange → dim
          if (vLife < 0.9) {
            float dying = 1.0 - vLife;
            color = mix(color, uColor2 * 2.0, dying * 0.6);
          }

          // Ground accumulation - warm pooling glow
          float groundWarm = smoothstep(0.3, 0.0, vHeight);
          color = mix(color, uColor2 * 1.8, groundWarm * 0.5);

          float alpha = shape * vAlpha;
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.visible = false;
    this.scene.add(this.points);
  }

  _initInteractionPlane() {
    const planeGeo = new THREE.PlaneGeometry(24, 14);
    this.interactionPlane = new THREE.Mesh(
      planeGeo,
      new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    this.interactionPlane.position.y = 0;
    this.scene.add(this.interactionPlane);
  }

  _bindEvents() {
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this.domElement.addEventListener('pointermove', this._onPointerMove);
    this.domElement.addEventListener('pointerleave', this._onPointerLeave);
  }

  _onPointerMove(event) {
    if (!this.visible) return;
    const rect = this.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.mouseActive = true;
  }

  _onPointerLeave() {
    this.mouseActive = false;
  }

  sampleTextShape(font, text) {
    if (!font || !text.trim()) return;
    this.font = font;
    this.currentText = text;

    let fontSize = 1.2;
    if (text.length > 12) fontSize = 0.85;
    if (text.length > 20) fontSize = 0.6;
    if (text.length > 30) fontSize = 0.4;

    const textGeo = new TextGeometry(text, {
      font: font,
      size: fontSize,
      depth: 0.05,
      curveSegments: 8,
      bevelEnabled: false,
    });

    textGeo.computeBoundingBox();
    const bbox = textGeo.boundingBox;
    const centerX = -(bbox.max.x - bbox.min.x) / 2;
    const centerY = -(bbox.max.y - bbox.min.y) / 2;
    textGeo.translate(centerX, centerY, 0);

    const tempMesh = new THREE.Mesh(textGeo, new THREE.MeshBasicMaterial());
    const sampler = new MeshSurfaceSampler(tempMesh).build();
    const tempPos = new THREE.Vector3();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      sampler.sample(tempPos);
      this.origins[i3] = tempPos.x;
      this.origins[i3 + 1] = tempPos.y + 0.3;
      this.origins[i3 + 2] = 0;
      // Place particles directly at origin for instant formation
      this.positions[i3] = this.origins[i3] + (Math.random() - 0.5) * 0.08;
      this.positions[i3 + 1] = this.origins[i3 + 1] + (Math.random() - 0.5) * 0.08;
      this.positions[i3 + 2] = 0;
      this.velocities[i3] = 0;
      this.velocities[i3 + 1] = 0;
      this.velocities[i3 + 2] = 0;
      // Reset state
      this.life[i] = 1.0;
      this.knocked[i] = 0;
      this.bounces[i] = 0;
      this.knockedAge[i] = 0;
      this.lifeAttr[i] = 1.0;
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aLife.needsUpdate = true;
    textGeo.dispose();
  }

  setPreset(cfg) {
    if (!cfg) {
      this.visible = false;
      this.points.visible = false;
      return;
    }

    this.visible = cfg.visible;
    this.points.visible = cfg.visible;

    if (!cfg.visible) return;

    this.material.uniforms.uColor1.value.set(cfg.color1);
    this.material.uniforms.uColor2.value.set(cfg.color2);
    this.material.uniforms.uColor3.value.set(cfg.color3);
  }

  setParam(key, value) {
    switch (key) {
      case 'gravity': this.gravity = value; break;
      case 'spring': this.spring = value; break;
      case 'damping': this.damping = value; break;
      case 'mouseRadius': this.mouseRadius = value; break;
      case 'mouseStrength': this.mouseStrength = value; break;
      case 'groundBounce': this.groundBounce = value; break;
      case 'reformDelay': this.reformDelay = value; break;
      case 'sizeMultiplier':
        this.sizeMultiplier = value;
        this.material.uniforms.uSizeMul.value = value;
        break;
      case 'color1': this.material.uniforms.uColor1.value.set(value); break;
      case 'color2': this.material.uniforms.uColor2.value.set(value); break;
      case 'color3': this.material.uniforms.uColor3.value.set(value); break;
    }
  }

  resetDefaults() {
    this.gravity = DEFAULTS.gravity;
    this.spring = DEFAULTS.spring;
    this.damping = DEFAULTS.damping;
    this.mouseRadius = DEFAULTS.mouseRadius;
    this.mouseStrength = DEFAULTS.mouseStrength;
    this.groundBounce = DEFAULTS.groundBounce;
    this.groundFriction = DEFAULTS.groundFriction;
    this.sizeMultiplier = DEFAULTS.sizeMultiplier;
    this.reformDelay = DEFAULTS.reformDelay;
    this.material.uniforms.uSizeMul.value = DEFAULTS.sizeMultiplier;
  }

  /** Instantly reform all particles back to their origin positions */
  reformAll() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      this.positions[i3] = this.origins[i3] + (Math.random() - 0.5) * 0.05;
      this.positions[i3 + 1] = this.origins[i3 + 1] + (Math.random() - 0.5) * 0.05;
      this.positions[i3 + 2] = this.origins[i3 + 2];
      this.velocities[i3] = 0;
      this.velocities[i3 + 1] = 0;
      this.velocities[i3 + 2] = 0;
      this.life[i] = 1.0;
      this.knocked[i] = 0;
      this.bounces[i] = 0;
      this.knockedAge[i] = 0;
      this.lifeAttr[i] = 1.0;
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aLife.needsUpdate = true;
  }

  getDefaults() {
    return { ...DEFAULTS };
  }

  update(delta, elapsed) {
    if (!this.visible) return;

    this.material.uniforms.uTime.value = elapsed;

    // Raycast mouse
    if (this.mouseActive) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObject(this.interactionPlane);
      if (hits.length > 0) {
        this.prevMouseWorld.copy(this.mouseWorld);
        this.mouseWorld.copy(hits[0].point);
        // Mouse velocity for directional push
        this.mouseVelocity.subVectors(this.mouseWorld, this.prevMouseWorld).divideScalar(Math.max(delta, 0.001));
      }
    }

    const dt = Math.min(delta, 0.05);
    const mouseSpeed = this.mouseVelocity.length();

    // Reform spring strength - strong enough to override gravity and pull back fast
    const REFORM_SPRING = 12.0;
    const REFORM_DAMP = 0.88;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      const ox = this.origins[i3];
      const oy = this.origins[i3 + 1];
      const oz = this.origins[i3 + 2];

      let px = this.positions[i3];
      let py = this.positions[i3 + 1];
      let pz = this.positions[i3 + 2];

      let vx = this.velocities[i3];
      let vy = this.velocities[i3 + 1];
      let vz = this.velocities[i3 + 2];

      let life = this.life[i];
      let knocked = this.knocked[i];
      let bounceCount = this.bounces[i];
      let age = this.knockedAge[i];

      // === STATE 2: REFORMING - flying back to origin (ignores gravity/bounce) ===
      if (knocked === 2) {
        const dx = ox - px;
        const dy = oy - py;
        const dz = oz - pz;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        // Strong spring pull directly to origin
        vx += dx * REFORM_SPRING * dt;
        vy += dy * REFORM_SPRING * dt;
        vz += dz * REFORM_SPRING * dt;

        // Heavy damping for smooth arrival
        vx *= REFORM_DAMP;
        vy *= REFORM_DAMP;
        vz *= REFORM_DAMP;

        // Restore life as particle approaches origin
        life = Math.min(1.0, life + dt * 3.0);

        // Close enough → fully reformed
        if (dist < 0.08 && Math.abs(vx) + Math.abs(vy) + Math.abs(vz) < 0.3) {
          knocked = 0;
          bounceCount = 0;
          age = 0;
          life = 1.0;
          vx = 0;
          vy = 0;
          vz = 0;
        }
      }
      // === STATE 1: KNOCKED - falling with gravity, bouncing ===
      else if (knocked === 1) {
        age += dt;

        // Check if reform delay has passed → switch to reforming state
        if (age >= this.reformDelay) {
          knocked = 2; // transition to reforming
        } else {
          // Full gravity - they DROP
          vy += -this.gravity * dt;

          // Damping in air
          vx *= 0.99;
          vz *= 0.99;

          // Ground collision
          if (py <= GROUND_Y + 0.03) {
            py = GROUND_Y + 0.03;

            if (vy < -0.3) {
              bounceCount++;
              vy = -vy * (this.groundBounce * Math.max(0, 1.0 - bounceCount * 0.25));
              vx += (Math.random() - 0.5) * 1.0;
              vz += (Math.random() - 0.5) * 0.6;
              vx *= this.groundFriction;
              vz *= this.groundFriction;
              life -= 0.15 + bounceCount * 0.1;
            } else {
              vy = 0;
              vx *= 0.9;
              vz *= 0.9;
              life -= dt * 0.8;
            }
          }

          if (bounceCount >= 4) {
            life -= dt * 2.0;
          }

          // If life runs out before reform delay, respawn directly
          if (life <= 0) {
            knocked = 2;
            life = 0.1;
          }
        }
      }
      // === STATE 0: NORMAL - spring to origin ===
      else {
        const dx = ox - px;
        const dy = oy - py;
        const dz = oz - pz;
        vx += dx * this.spring * dt;
        vy += dy * this.spring * dt;
        vz += dz * this.spring * dt;

        // Gentle gravity - slight droop
        vy += -this.gravity * dt * 0.08;

        // Ground collision for normal particles too
        if (py <= GROUND_Y + 0.03) {
          py = GROUND_Y + 0.03;
          if (vy < 0) vy = -vy * 0.2;
        }
      }

      // === MOUSE INTERACTION - only affects normal (0) and knocked (1) ===
      if (this.mouseActive && knocked !== 2) {
        const mx = px - this.mouseWorld.x;
        const my = py - this.mouseWorld.y;
        const mz = pz - this.mouseWorld.z;
        const mDist = Math.sqrt(mx * mx + my * my + mz * mz);

        if (mDist < this.mouseRadius && mDist > 0.01) {
          const falloff = 1.0 - mDist / this.mouseRadius;
          const wave = falloff * falloff * this.mouseStrength;
          const invDist = 1.0 / mDist;

          // Radial push away from cursor
          vx += mx * invDist * wave * dt;
          vy += my * invDist * wave * dt;
          vz += mz * invDist * wave * dt;

          // Add mouse movement direction (swipe force)
          if (mouseSpeed > 1.0) {
            const swipe = Math.min(mouseSpeed * 0.15, 3.0) * falloff;
            vx += this.mouseVelocity.x * swipe * dt;
            vy += this.mouseVelocity.y * swipe * dt;
          }

          // KNOCK particles that get hit hard enough
          if (knocked === 0 && falloff > 0.3 && mouseSpeed > 2.0) {
            knocked = 1;
            age = 0;
            vy -= 1.5 + Math.random() * 2.0;
            vx += (Math.random() - 0.5) * 2.0;
          }
          // Even slow hover knocks nearby particles
          if (knocked === 0 && falloff > 0.6) {
            knocked = 1;
            age = 0;
            vy -= 0.5 + Math.random() * 1.5;
            vx += (Math.random() - 0.5) * 1.5;
          }
        }
      }

      // Damping (reforming uses its own damping above, but still apply global)
      if (knocked !== 2) {
        vx *= this.damping;
        vy *= this.damping;
        vz *= this.damping;
      }

      // Integrate
      px += vx * dt;
      py += vy * dt;
      pz += vz * dt;

      // Store
      this.positions[i3] = px;
      this.positions[i3 + 1] = py;
      this.positions[i3 + 2] = pz;
      this.velocities[i3] = vx;
      this.velocities[i3 + 1] = vy;
      this.velocities[i3 + 2] = vz;
      this.life[i] = life;
      this.knocked[i] = knocked;
      this.bounces[i] = bounceCount;
      this.knockedAge[i] = age;
      this.lifeAttr[i] = life;
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aLife.needsUpdate = true;
  }

  dispose() {
    this.domElement.removeEventListener('pointermove', this._onPointerMove);
    this.domElement.removeEventListener('pointerleave', this._onPointerLeave);
    this.material.dispose();
    this.geometry.dispose();
    this.interactionPlane.geometry.dispose();
    this.interactionPlane.material.dispose();
    this.scene.remove(this.points);
    this.scene.remove(this.interactionPlane);
  }
}
