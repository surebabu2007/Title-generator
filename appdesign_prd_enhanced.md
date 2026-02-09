# 📄 Product Requirements Document (PRD – Enhanced)

## Project: **Premium 3D Title Preset – macOS Local App**

---

## 1. Purpose

Build a **local macOS desktop application** that renders a **single, high-quality premium 3D title preset**.

The user:

* Enters text
* Sees a **bold, cinematic 3D title**
* With **controlled glow, particles, and smoke**
* Some effects subtly **emanate from the title itself**
* Can adjust **camera angle easily**
* Can export **high-resolution PNG / JPEG**

The app must remain:

* Simple to use
* Impossible to "break visually"
* Focused on **short, premium shots**, not looping spectacle

---

## 2. Design Philosophy (Updated, Non-Negotiable)

* One preset, deeply polished
* Effects are **accent strokes**, not noise
* Motion exists to enhance form, not distract
* Title is always the hero
* Effects must look good in a **single still frame**

If paused at any moment, the image should still feel intentional.

---

## 3. Target Platform

* macOS (local desktop app)
* Apple Silicon primary target (M1/M2/M3)
* Intel Mac support (2017+ with dedicated GPU)
* macOS 12.0 (Monterey) or later
* Offline operation only

---

## 4. Core Technology

* Rendering: Three.js (WebGL) + Post-processing (EffectComposer)
* Desktop shell: Electron
* Language: JavaScript (ES6+) or TypeScript
* 3D Text: THREE.TextGeometry or Troika-three-text
* Particle System: THREE.Points or custom shader
* Smoke/Fog: Volumetric shader or sprite-based particles
* No backend
* No cloud dependencies
* No internet required after installation

---

## 5. Core Functional Requirements

### 5.1 Text Input

* Single text field
* Live update on change (debounced 300ms to prevent lag)
* Character limit: 1–32
* Default text: "TITLE" (on first launch)
* Bold, heavy visual weight by default
* Text auto-centered in scene
* Input validation: alphanumeric + basic punctuation only
* Empty input shows placeholder text in preview

---

## 6. Title Design (Single Preset Only)

### 6.1 Typography

* Thick, bold 3D geometry
* Strong extrusion depth (0.3–0.5 units)
* Clean bevel for light catching (thickness 0.02, size 0.05)
* High edge contrast

### 6.2 Visual Style

* Premium, cinematic, modern
* No cartoon glow
* No neon gradients
* Neutral metallic or dark-lux look surface
* Material: MeshStandardMaterial with metalness/roughness

All material parameters are **locked**.

---

## 7. Lighting & Glow (Fixed, Tuned)

### Lighting Setup

* Key light: strong, directional
* Fill light: soft, minimal
* Rim light: crisp edge separation

### Glow

* Cinematic bloom (UnrealBloomPass)
* Threshold: 0.8, Strength: 0.5, Radius: 0.4
* Subtle but present
* Glow reacts to highlights only
* No flat emission glow

No user controls for lighting or glow.

---

## 8. Particles & Smoke (Updated Behavior)

### 8.1 Background Particles

* Slow-moving, floating particles
* Positioned behind the title
* Count: 200–500 points
* Low density, high elegance
* Used for depth and atmosphere
* Size: 0.01–0.03 units

---

### 8.2 Title-Origin Particles (NEW)

A **small subset of particles** may originate from the title itself.

Rules:

* Count: 50–100 points per burst
* Emission is **brief and sparse**
* Occurs:
  * On text change
  * Or subtle idle pulses
* Emission points:
  * Edges
  * Bevel highlights
  * Corners of letters

Particles must:

* Fade quickly (lifetime: 2–4 seconds)
* Drift away gently (velocity: 0.01–0.05 units/sec)
* Never swarm or explode
* Never obscure text readability

Think: *gold dust catching light*, not sparks.

---

### 8.3 Fire Smoke / Energy Smoke (NEW, Controlled)

* Smoke may **lightly emanate from behind or within the title**
* Count: 20–50 smoke sprites
* Motion is slow and elegant
* Opacity: 0.1–0.3
* Smoke color:
  * Neutral gray
  * Warm charcoal
  * Slight amber tint (optional)

Strict constraints:

* No flames
* No fire tongues
* No fast turbulence
* No looping "jet" behavior
* Slow upward drift + slight turbulence
* Scale: gradual increase as they rise

Effect intent:

> A hint of energy, not combustion.

---

## 9. Camera Controls (Primary User Interaction)

### 9.1 Orbit Control

* Rotate left/right and up/down
* Smooth damping
* No roll

### 9.2 Zoom

* Limited zoom range (3 to 8 units)
* Prevents extreme distortion
* Maintains cinematic framing

### 9.3 Camera Defaults

* Position: (0, 1, 5)
* LookAt: (0, 0, 0)
* FOV: 45°
* Orbit limits:
  * Azimuth: -90° to +90°
  * Polar: 30° to 150°
  * Distance: 3 to 8 units

### 9.4 Reset

* Single "Reset Camera" button
* Returns to default premium angle
* Keyboard shortcut: Cmd/Ctrl + R

Camera controls must feel like adjusting a **studio camera**, not a game camera.

---

## 10. Animation Behavior

### 10.1 Entry Animation

* On text change:
  * Soft scale-in
  * Slight opacity fade
  * Ease-out timing

### 10.2 Effect Accent Timing

* Title-origin particles trigger briefly on entry
* Smoke subtly reacts, then stabilizes
* No continuous heavy emission

### 10.3 Idle Motion

* Very subtle breathing or float
* Must not change composition
* Must look good when paused

---

## 11. Export Requirements

### Formats

* PNG (supports transparency, alpha channel)
* JPEG (high quality, 95% compression)

### Resolutions

* 1920 × 1080 (Full HD)
* 3840 × 2160 (4K)
* 7680 × 4320 (8K)

### Export Rules

* Uses current camera angle
* Uses preset lighting and effects
* No UI elements in output
* Final frame must look intentional
* Export progress indicator (for 8K renders)
* Auto-save to ~/Documents/TitleExports/ (or user-selected folder)
* Filename format: Title_YYYYMMDD_HHMMSS.png
* Option to copy to clipboard (PNG only)
* Success notification with "Open Folder" button
* Keyboard shortcut: Cmd/Ctrl + E

---

## 12. User Interface Requirements

### Layout

* Minimal UI
* Dark theme only (charcoal/black background)
* 3D viewport takes 80% of screen
* Control panel: fixed sidebar or bottom bar

### Controls

* Text input field (top or sidebar)
* Camera interaction (mouse drag on viewport)
* Reset camera button (icon button)
* Export button (prominent, primary action)
* Resolution selector (dropdown)
* Format selector (PNG/JPEG toggle)

### UI Polish

* Smooth transitions between states
* Hover states on all interactive elements
* Keyboard shortcuts:
  * Cmd/Ctrl + E: Export
  * Cmd/Ctrl + R: Reset camera
  * Cmd/Ctrl + Q: Quit
* Tooltips on hover (subtle, 500ms delay)
* Loading states for export
* Error messages (if export fails)

No sliders for particles, smoke, glow, or lighting.

---

## 13. Performance Requirements

### Runtime Performance

* Preview: smooth interaction (≥ 60 FPS on Apple Silicon)
* Graceful degradation on older Macs (≥ 30 FPS minimum)
* Camera controls: no lag, immediate response
* Text update: smooth transition, no frame drops

### Export Performance

* Export: stable at 8K (may take 5-10 seconds)
* Progress indicator for renders > 2 seconds
* GPU memory cleaned after export
* No memory leaks on repeated exports

### Visual Quality

* No visual popping during camera movement
* Anti-aliasing enabled (MSAA or FXAA)
* Smooth particle motion (no jitter)
* Consistent lighting across all angles

---

## 14. Explicitly Out of Scope (v1)

To keep this elegant:

* Multiple presets
* Effect intensity sliders
* Fire simulations
* Font selection
* Video export (.mp4, .mov)
* Preset saving/loading
* Background images or custom backgrounds
* Color customization
* Material editor
* Animation timeline
* Audio integration
* Cloud sync
* User accounts
* Analytics/telemetry

---

## 15. Success Criteria (Updated)

The app is successful if:

* A still frame looks premium at any moment
* Title-origin effects feel intentional, not noisy
* The first export looks "final," not "preview"
* User never needs to tweak effects to make it look good

If the user thinks:

> "This already looks finished."

You've won.

---

## 16. Error Handling & Edge Cases

### Input Validation

* Empty text: show placeholder "TITLE"
* Special characters: sanitize or block
* Very long words: auto-scale text to fit viewport
* Rapid text changes: debounce to prevent lag

### Export Errors

* Disk full: show error, suggest lower resolution
* Permission denied: prompt for folder selection
* GPU crash: fallback to lower quality, notify user
* Export during render: queue or block duplicate exports

### Performance Degradation

* If FPS < 30: reduce particle count automatically
* If export fails at 8K: suggest 4K, offer retry
* Memory warning: clear cache, reduce quality temporarily

### macOS Compatibility

* Test on macOS 12+ (Monterey and later)
* Apple Silicon optimized (M1/M2/M3)
* Intel Mac support (minimum: 2017 models with dedicated GPU)
* Handle GPU switching on dual-GPU Macs

---

## 17. Installation & Distribution

### App Bundle

* Signed and notarized for macOS Gatekeeper
* DMG installer with drag-to-Applications
* App size target: < 150MB
* First launch: quick tutorial overlay (dismissible)
* Auto-update mechanism (optional for v1)

### System Requirements

* macOS 12.0 or later
* 4GB RAM minimum (8GB recommended)
* GPU with Metal support
* 200MB free disk space

### Fonts & Assets

* Embed font files (e.g., Bebas Neue, Montserrat Bold)
* Include particle textures
* Include smoke sprite textures
* All assets bundled in app (no external downloads)

---

## 18. Testing Checklist

### Functional Tests

- [ ] Text input updates preview in real-time
- [ ] Camera controls respond smoothly
- [ ] Reset camera returns to default position
- [ ] Export generates file at correct resolution
- [ ] PNG exports with transparency
- [ ] JPEG exports without transparency
- [ ] Particles emit on text change
- [ ] Smoke effect visible but subtle
- [ ] Keyboard shortcuts work
- [ ] File save dialog opens correctly

### Visual Quality Tests

- [ ] Pause at random moment: still looks premium
- [ ] Title always readable (never obscured)
- [ ] Glow enhances, doesn't overpower
- [ ] Lighting consistent across camera angles
- [ ] No visual artifacts or glitches
- [ ] Particles don't clip through title
- [ ] Smoke opacity appropriate

### Performance Tests

- [ ] 60 FPS on Apple Silicon (M1/M2)
- [ ] 30+ FPS on Intel Mac (2017+)
- [ ] 8K export completes without crash
- [ ] No memory leaks after 10 exports
- [ ] Camera movement has no lag
- [ ] Text change doesn't drop frames
- [ ] App launches in < 3 seconds

### Edge Case Tests

- [ ] Empty text input handled gracefully
- [ ] 32-character limit enforced
- [ ] Export with no write permissions handled
- [ ] App works offline (no internet)
- [ ] Quit during export doesn't corrupt file
- [ ] Multiple rapid text changes handled
- [ ] Window resize maintains aspect ratio
- [ ] Dark mode compatibility

### Cross-Platform Tests (macOS)

- [ ] Works on macOS 12 (Monterey)
- [ ] Works on macOS 13 (Ventura)
- [ ] Works on macOS 14 (Sonoma)
- [ ] Apple Silicon (M1/M2/M3)
- [ ] Intel Mac (2017+)

---

## 19. Accessibility Considerations

* Keyboard navigation for all controls
* Screen reader support for UI elements
* High contrast mode compatibility
* Text input accessible via VoiceOver
* Export success announced to screen readers

---

## 20. Security & Privacy

* No network requests (fully offline)
* No telemetry or analytics
* No user data collection
* Exported files saved locally only
* No cloud storage integration

---

## 21. Future Considerations (Post-v1)

If v1 succeeds, consider:

* 2-3 additional presets (same quality bar)
* Font selection (3-5 curated fonts)
* Video export (3-5 second loops)
* Subtle color themes (gold, silver, blue)
* Preset marketplace (community presets)
* iOS/iPadOS version
* Batch export (multiple text variations)
* Custom background colors

---

## Final Guidance (quiet but important)

You're now designing **accent-driven VFX**, not continuous effects.
Short bursts. Low density. Strong restraint.

The moment particles draw attention to themselves instead of the title, they've failed.

---

## Next Steps

1. **Technical Specification**: Define exact Three.js scene structure
2. **Asset Creation**: Source fonts, particle textures, smoke sprites
3. **Prototype**: Build minimal viable scene with text + camera
4. **Iteration**: Add particles, smoke, glow incrementally
5. **Polish**: Fine-tune timing, opacity, emission rates
6. **Testing**: Run through checklist above
7. **Distribution**: Sign, notarize, package DMG

---

**Document Version**: 2.0 Enhanced  
**Last Updated**: 2024  
**Status**: Ready for Implementation
