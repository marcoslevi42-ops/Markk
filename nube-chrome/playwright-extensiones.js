// Ejemplo: conducir el navegador con Playwright cargando las extensiones
// desde los CRX descomprimidos en /extensions (el binario de Playwright no
// lee la política del sistema, por eso acá se usa --load-extension).
//
// Requisitos: `npm install playwright` y un Chromium de Playwright instalado
// (o apuntar executablePath al Chromium del sistema).
//
// Consejo: para automatización crítica usá un perfil aparte con las mínimas
// extensiones — AdBlock y los content scripts pueden romper selectores.

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const EXT_IDS = [
  'ejcfepkfckglbgocfkanmcdngdijcgld', // ChatGPT search
  'bfbmjmiodbnnpllbbbfblcplfjjepjdn', // Turn Off the Lights
  'bkcghongfpfngpdobomhdehbffibkjlh', // Windowed Fullscreen
  'ijcfokfhjlemllaigbajlcmhkpclbnap', // RTL Text Fixer
  'idjbljfkdcokcilnfknjejbbhnbclfmb', // Font Changer
  'ppkbgpllhklbjlmmncjjgogcdphkaaho', // Auto Scroll
  'cofdbpoegempjloogbagkncekinflcnj', // DeepL
  'cnkdjjdmfiffagllbiiilooaoofcoeff', // Tab Manager Plus
  'gighmmpiobklfepjocnamgkkbiglidom', // AdBlock
  'ocpcmghnefmdhljkoiapafejjohldoga', // Context Menu Search
  'nffaoalbilbmmfgbnbgppjihopabppdk', // Video Speed Controller
];

(async () => {
  // Solo las carpetas que realmente tienen manifest.json
  const extDirs = EXT_IDS
    .map((id) => path.join('/extensions', id))
    .filter((dir) => fs.existsSync(path.join(dir, 'manifest.json')));
  const loadArg = extDirs.join(',');

  const userDataDir = process.env.PW_PROFILE_DIR || '/data/playwright-profile';

  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'chromium',
    headless: false,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--disable-extensions-except=${loadArg}`,
      `--load-extension=${loadArg}`,
    ],
  });

  const page = context.pages()[0] || (await context.newPage());
  await page.goto('https://example.com');

  // Verificar carga de una extensión MV3 leyendo su service worker
  let [sw] = context.serviceWorkers();
  if (!sw) sw = await context.waitForEvent('serviceworker');
  console.log('Extensión MV3 activa, ID:', sw.url().split('/')[2]);
})();
