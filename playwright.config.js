const {defineConfig} = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 1,
  use: {baseURL: 'http://127.0.0.1:8779', browserName: 'chromium'},
  webServer: {
    command: 'python3 -m http.server 8779 --bind 127.0.0.1',
    url: 'http://127.0.0.1:8779',
    reuseExistingServer: false
  }
});
