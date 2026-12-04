import { defineConfig } from '@playwright/test';
// Port propre à la recette : ne jamais tester par erreur un autre aperçu actif.
const port=Number(process.env.KAMI_E2E_PORT||5195);
export default defineConfig({
  testDir:'./tests',workers:1,fullyParallel:false,reporter:'list',
  use:{baseURL:`http://127.0.0.1:${port}`,browserName:'chromium',launchOptions:{channel:'chrome'}},
  projects:[{name:'ordinateur',use:{viewport:{width:1440,height:900}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
  webServer:{command:`npm run dev -- --host 127.0.0.1 --port ${port} --strictPort`,url:`http://127.0.0.1:${port}`,reuseExistingServer:false},
});
