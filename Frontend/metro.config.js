const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/** Metro configuration - foundation defaults. */
const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
