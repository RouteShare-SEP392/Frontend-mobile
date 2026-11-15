// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');
const routeshare = require('./eslint-rules/routeshare');

// ── RouteShare conventions (AGENTS.md "Frontend implementation" / "Design system") ──
// Existing violations are warnings so legacy files keep committing; fix them when touched.
// Only `active:` on View/Text is an error: it silently swallows taps (see service-tile.tsx).

const TOUCHABLE_OPACITY = {
  name: 'react-native',
  importNames: ['TouchableOpacity'],
  message:
    'Dùng <Button>/<IconButton> cho nút, hoặc <Pressable> cho vùng bấm (AGENTS.md: Design system).',
};

const APOLLO_IN_SCREENS = ['@apollo/client', '@apollo/client/react'].map((name) => ({
  name,
  message:
    'Màn hình trong app/ chỉ ghép UI. Đưa query/mutation vào hook src/hooks/use-<màn hình>.ts.',
}));

const SOURCE = ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'];
const NOT_PRODUCT_UI = ['src/prototype/**', 'src/theme/**', 'src/__tests__/**', 'app/+html.tsx'];

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/*', '.codex/**', '.review-fixes/**'],
  },
  {
    files: SOURCE,
    plugins: { routeshare },
    rules: {
      // A tap that silently does nothing is a bug, not style — error everywhere, prototype included.
      'routeshare/no-active-on-view': 'error',
    },
  },
  {
    files: SOURCE,
    ignores: NOT_PRODUCT_UI,
    rules: {
      'routeshare/design-tokens': 'error',
      'no-restricted-imports': ['error', { paths: [TOUCHABLE_OPACITY] }],
    },
  },
  // Brand artwork (Google, RouteShare logo) must keep its exact source colours.
  {
    files: ['src/components/icons/**'],
    rules: { 'routeshare/design-tokens': 'off' },
  },
  // Screens compose UI only; this block repeats TouchableOpacity because it replaces the options above.
  {
    files: ['app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { paths: [TOUCHABLE_OPACITY, ...APOLLO_IN_SCREENS] }],
    },
  },
]);
