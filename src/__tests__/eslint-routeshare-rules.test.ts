/* eslint-disable @typescript-eslint/no-require-imports -- the rules module is plain CommonJS. */
import { RuleTester } from 'eslint';

const { rules } = require('../../eslint-rules/routeshare');

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run('no-active-on-view', rules['no-active-on-view'], {
  valid: [
    '<Pressable className="active:bg-neutral-200" />',
    '<View className={`rounded-xl ${pressed ? "bg-neutral-200" : "bg-surface"}`} />',
    '<View className="interactive-card" />',
  ],
  invalid: [
    { code: '<View className="p-2 active:bg-neutral-200" />', errors: [{ messageId: 'active' }] },
    {
      code: '<Text className={`text-ink ${on ? "active:opacity-70" : ""}`} />',
      errors: [{ messageId: 'active' }],
    },
  ],
});

tester.run('design-tokens', rules['design-tokens'], {
  valid: [
    '<View className="bg-surface text-on-primary" />',
    'const href = "#section";',
    '<Text className="text-white-ish" />',
  ],
  invalid: [
    { code: '<View className="bg-white" />', errors: [{ messageId: 'whiteBlack' }] },
    {
      code: '<Text className={ok ? "text-ink" : "dark:text-black"} />',
      errors: [{ messageId: 'whiteBlack' }],
    },
    { code: 'const c = "#1E5631";', errors: [{ messageId: 'hex' }] },
  ],
});
