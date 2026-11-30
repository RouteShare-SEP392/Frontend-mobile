const { readFile, appendFile } = require('node:fs/promises');
const { join } = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

// Room creates this database by name through its no-argument constructor.
const rule = '-keep class androidx.work.impl.WorkDatabase_Impl { public <init>(); }';

module.exports = function withWorkManagerProguard(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const rulesPath = join(config.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const rules = await readFile(rulesPath, 'utf8');
      if (!rules.split(/\r?\n/).includes(rule)) {
        await appendFile(rulesPath, `\n${rule}\n`);
      }
      return config;
    },
  ]);
};
