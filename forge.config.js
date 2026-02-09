module.exports = {
  packagerConfig: {
    name: 'Title Gen',
    executableName: 'title-gen',
    asar: true,
    icon: undefined, // Add an .icns file path here for custom icon
    appBundleId: 'com.titlegen.app',
    darwinDarkModeSupport: true,
  },
  makers: [
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
    },
  ],
};
