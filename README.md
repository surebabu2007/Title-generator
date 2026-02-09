# surAIverse Title Generator

A cinematic 3D title generator application built with Electron and Three.js. Create stunning animated text titles with particle effects, glow, and interactive physics.

**Author:** Suresh Pydikondala  
**Version:** 1.0.0-beta

## Features

- 🎨 **3D Text Rendering** - Create beautiful 3D text titles with customizable fonts
- ✨ **Particle Effects** - Interactive particle system that forms text shapes with physics simulation
- 🌟 **Post-Processing** - Bloom and glow effects for cinematic visuals
- 🎭 **Magic Tuning** - Fine-tune particle physics, glow strength, colors, and more
- 📤 **Export Options** - Export images in PNG or JPEG format at 1080p, 4K, or 8K resolution
- 📋 **Clipboard Support** - Copy rendered images directly to clipboard
- 🎮 **Interactive Controls** - Mouse interaction with particles, camera controls, and real-time adjustments
- 🔤 **Custom Fonts** - Support for TTF and OTF fonts, plus built-in typeface formats

## Screenshots

*Add screenshots of your application here*

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd "Title generator"
```

2. Install dependencies:
```bash
npm install
```

3. Start the application:
```bash
npm start
```

## Usage

### Creating Titles

1. **Enter Text**: Type your title in the text input field at the top of the window
2. **Select Font**: Choose from available fonts in the sidebar dropdown
3. **Adjust Settings**: Use the Magic Tuning controls to customize particle behavior, glow effects, and colors
4. **Interact**: Click and drag in the viewport to interact with particles
5. **Export**: Click "Export Image" to save your creation, or "Copy to Clipboard" for quick sharing

### Keyboard Shortcuts

- `Cmd+E` (Mac) / `Ctrl+E` (Windows/Linux) - Export image
- `Cmd+R` (Mac) / `Ctrl+R` (Windows/Linux) - Reset camera position

### Magic Tuning Controls

Fine-tune the particle system with these controls:

- **Particle Size** - Adjust the size of individual particles
- **Glow Strength** - Control the intensity of the bloom effect
- **Glow Threshold** - Set the brightness threshold for glow
- **Gravity** - Adjust how fast particles fall
- **Spring (Reform)** - Control how quickly particles return to their original positions
- **Hover Radius** - Set the interaction radius for mouse hover
- **Hover Strength** - Control the force applied by mouse interaction
- **Bounce** - Adjust ground bounce behavior
- **Damping** - Control particle velocity damping
- **Reform Delay** - Set delay before particles start reforming
- **Color Controls** - Customize sparkle, warm, and core colors

## Project Structure

```
Title generator/
├── src/
│   ├── index.html          # Main HTML file
│   ├── renderer.js         # Main renderer process logic
│   ├── styles.css          # Application styles
│   ├── controls/
│   │   └── CameraControls.js
│   ├── export/
│   │   └── Exporter.js     # Image export functionality
│   ├── scene/
│   │   ├── SceneManager.js    # Main scene management
│   │   ├── TitleMesh.js       # 3D text mesh creation
│   │   ├── MagicGround.js     # Particle system
│   │   ├── Lighting.js        # Scene lighting setup
│   │   ├── PostProcessing.js  # Bloom and post-processing
│   │   └── EffectPresets.js   # Visual presets
│   └── utils/
│       └── debounce.js
├── fonts/                  # Custom font files (TTF/OTF)
├── assets/                 # Asset files
├── main.js                 # Electron main process
├── preload.js              # Preload script for IPC
├── package.json
└── README.md
```

## Technologies Used

- **Electron** - Cross-platform desktop application framework
- **Three.js** - 3D graphics library
- **Electron Forge** - Build and packaging tool

## Building

### Package for Development
```bash
npm run package
```

### Create Distributables
```bash
npm run make
```

This will create platform-specific distributables in the `out/` directory.

## Export Formats

- **PNG** - Lossless format, supports transparency
- **JPEG** - Compressed format, smaller file size

### Resolution Options

- **1080p** - 1920×1080 (Full HD)
- **4K** - 3840×2160 (Ultra HD)
- **8K** - 7680×4320 (Super Ultra HD)

## Custom Fonts

Add your own fonts by placing TTF or OTF files in the `fonts/` directory. The application will automatically detect and list them in the font selector.

## Development

### Key Components

- **SceneManager** - Orchestrates the 3D scene, camera, and rendering
- **TitleMesh** - Handles 3D text geometry creation and animation
- **MagicGround** - Manages the particle system with physics simulation
- **PostProcessing** - Applies bloom and glow effects
- **Exporter** - Handles image export and clipboard operations

## Performance

The application includes:
- FPS counter for monitoring performance
- Optimized rendering with requestAnimationFrame
- Efficient particle system using instanced rendering
- Adaptive font sizing based on text length

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- Built with Three.js community examples and addons
- Font loading powered by Three.js FontLoader and TTFLoader

## Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Author:** Suresh Pydikondala
