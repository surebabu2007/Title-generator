export class Exporter {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
  }

  async exportImage(resolution, format) {
    const [width, height] = resolution.split('x').map(Number);
    const dataUrl = this.sceneManager.renderToBuffer(width, height, format);

    // Convert data URL to ArrayBuffer
    const base64 = dataUrl.split(',')[1];
    const binary = atob(base64);
    const buffer = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      buffer[i] = binary.charCodeAt(i);
    }

    const ext = format === 'jpeg' ? 'jpg' : 'png';
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const defaultName = `title-export-${timestamp}.${ext}`;

    const result = await window.api.saveFile({
      buffer: Array.from(buffer),
      defaultName,
      format: ext,
    });

    return result;
  }

  async copyToClipboard() {
    const dataUrl = this.sceneManager.renderToBuffer(1920, 1080, 'png');
    const base64 = dataUrl.split(',')[1];
    const binary = atob(base64);
    const buffer = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      buffer[i] = binary.charCodeAt(i);
    }

    return window.api.copyToClipboard({ buffer: Array.from(buffer) });
  }
}
