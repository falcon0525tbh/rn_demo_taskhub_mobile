module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'inline-dotenv',
      {
        path: '.env',
      },
    ],
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@components': './src/components',
          '@screens': './src/screens',
          '@api': './src/api',
          '@hooks': './src/hooks',
          '@store': './src/store',
          '@theme': './src/theme',
          '@types': './src/types',
          '@navigation': './src/navigation',
        },
      },
    ],
    'react-native-reanimated/plugin',
  ],
};
