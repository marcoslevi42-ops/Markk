/**
 * Conector a siHosp — autocompletado de formularios web mediante Playwright.
 *
 * Toma los campos extraídos por Markk ({ label, value }) y los carga en el
 * formulario web de siHosp: hace login, navega al formulario y rellena cada
 * campo emparejándolo por selector configurado o, si no hay override, de forma
 * automática por label / name / id / placeholder / aria-label.
 *
 * La configuración vive en sihosp.config.json. Las credenciales se leen de
 * variables de entorno (nunca del archivo de config ni del request).
 */

const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, 'sihosp.config.json');

function loadConfig(overrides = {}) {
  let base = {};
  try {
    base = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch (e) {
    throw new Error('No se pudo leer sihosp.config.json: ' + e.message);
  }
  // Merge superficial + merge de sub-objetos conocidos.
  const cfg = { ...base, ...overrides };
  cfg.login = { ...(base.login || {}), ...(overrides.login || {}) };
  cfg.form = { ...(base.form || {}), ...(overrides.form || {}) };
  cfg.fieldMap = { ...(base.fieldMap || {}), ...(overrides.fieldMap || {}) };
  return cfg;
}

/** Carga playwright de forma perezosa para no romper el arranque si falta. */
function requirePlaywright() {
  try {
    return require('playwright');
  } catch (e) {
    throw new Error(
      'Playwright no está instalado. Ejecutá "npm install playwright" ' +
      'para habilitar el conector a siHosp.'
    );
  }
}

/** Normaliza texto para comparar labels: minúsculas, sin acentos ni símbolos. */
function norm(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Lanza Chromium usando el binario preinstalado si está disponible. */
async function launchBrowser(playwright, cfg) {
  const opts = {
    headless: cfg.headless !== false,
    // --no-sandbox es necesario para correr Chromium dentro de contenedores
    // (Railway, Docker) donde suele ejecutarse como root.
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  };
  // En entornos con Chromium preinstalado (PLAYWRIGHT_BROWSERS_PATH) Playwright
  // lo encuentra solo; si se define SIHOSP_CHROMIUM se usa ese ejecutable.
  if (process.env.SIHOSP_CHROMIUM) opts.executablePath = process.env.SIHOSP_CHROMIUM;
  try {
    return await playwright.chromium.launch(opts);
  } catch (e) {
    throw new Error('No se pudo iniciar el navegador: ' + e.message);
  }
}

/** Devuelve el primer locator visible de una lista de selectores candidatos. */
async function firstVisible(page, selectors) {
  for (const sel of selectors) {
    if (!sel) continue;
    const loc = page.locator(sel).first();
    try {
      if (await loc.count() && await loc.isVisible()) return loc;
    } catch (_) { /* selector inválido: seguir */ }
  }
  return null;
}

/** Identifica un control de "lugar" (lugar de trabajo / establecimiento / efector). */
const LUGAR_RX = /(lugar|centro|establecimiento|efector|sede)/i;

/**
 * Selecciona el "lugar de trabajo" si la pantalla lo ofrece (en el propio login
 * o en el paso posterior a las credenciales). Busca un <select> nativo o un
 * combobox de Angular Material identificado como "lugar" y elige la opción
 * indicada; si no se indicó ninguna y hay una sola opción, usa esa.
 * @returns {Promise<boolean>} true si seleccionó una opción.
 */
async function seleccionarLugar(page, cfg, lugar, log, etapa) {
  const l = cfg.login || {};
  const objetivo = norm(lugar);
  const elegir = (opciones) => {
    const utiles = opciones.map((t, ix) => ({ t: String(t).trim(), ix })).filter(o => norm(o.t));
    if (objetivo) {
      return utiles.find(o => norm(o.t) === objetivo) ||
             utiles.find(o => norm(o.t).includes(objetivo) || objetivo.includes(norm(o.t))) || null;
    }
    return utiles.length === 1 ? utiles[0] : null;
  };
  const avisar = (opciones) => {
    const lista = opciones.map(t => `"${String(t).trim()}"`).filter(t => t !== '""').join(', ');
    log.push(
      `Lugar (${etapa}): no se pudo elegir. Opciones: ${lista || '(ninguna)'}` +
      (objetivo ? ` — ninguna coincide con "${lugar}".`
                : ' — indicá cuál usar (parámetro lugar o variable SIHOSP_LUGAR).')
    );
  };

  // 1. <select> nativo: por selector configurado o identificado como "lugar".
  const selects = page.locator(l.lugarSelector || 'select');
  const nSel = await selects.count().catch(() => 0);
  for (let i = 0; i < nSel; i++) {
    const sel = selects.nth(i);
    if (!await sel.isVisible().catch(() => false)) continue;
    if (!l.lugarSelector) {
      const attrs = [
        await sel.getAttribute('name'), await sel.getAttribute('id'),
        await sel.getAttribute('aria-label'), await sel.getAttribute('formcontrolname')
      ].filter(Boolean).join(' ');
      const labelTxt = await sel.evaluate(
        el => (el.labels && el.labels[0] && el.labels[0].textContent) || ''
      ).catch(() => '');
      if (!LUGAR_RX.test(attrs + ' ' + labelTxt)) continue;
    }
    const opciones = await sel.locator('option').allTextContents();
    const elegida = elegir(opciones);
    if (!elegida) { avisar(opciones); continue; }
    await sel.selectOption({ index: elegida.ix }).catch(() => {});
    log.push(`Lugar (${etapa}): seleccionado "${elegida.t}".`);
    return true;
  }

  // 2. mat-select / combobox (Angular Material): abrir y clickear la opción.
  const combos = page.locator('mat-select, [role=combobox]');
  const nCom = await combos.count().catch(() => 0);
  for (let i = 0; i < nCom; i++) {
    const combo = combos.nth(i);
    if (!await combo.isVisible().catch(() => false)) continue;
    const attrs = [
      await combo.getAttribute('aria-label'), await combo.getAttribute('formcontrolname'),
      await combo.getAttribute('name'), await combo.getAttribute('id')
    ].filter(Boolean).join(' ');
    // El mat-label vive en el mat-form-field contenedor, no en el control.
    const labelTxt = await combo.evaluate(el => {
      const field = el.closest('mat-form-field');
      const lab = field && field.querySelector('mat-label, label');
      return (lab && lab.textContent) || '';
    }).catch(() => '');
    if (!LUGAR_RX.test(attrs + ' ' + labelTxt)) continue;
    await combo.click().catch(() => {});
    await page.waitForTimeout(500);
    const opts = page.locator('mat-option, [role=option]');
    const textos = await opts.allTextContents();
    const elegida = elegir(textos);
    if (!elegida) {
      avisar(textos);
      await page.keyboard.press('Escape').catch(() => {});
      continue;
    }
    await opts.nth(elegida.ix).click().catch(() => {});
    await page.waitForTimeout(400);
    log.push(`Lugar (${etapa}): seleccionado "${elegida.t}".`);
    return true;
  }

  return false;
}

async function doLogin(page, cfg, log, creds = {}) {
  const l = cfg.login || {};
  if (!l.enabled) { log.push('Login deshabilitado, se omite.'); return; }

  // Prioridad: credenciales pasadas en el pedido > variables de entorno.
  const user = creds.user || process.env[l.userEnv || 'SIHOSP_USER'];
  const pass = creds.pass || process.env[l.passEnv || 'SIHOSP_PASS'];
  if (!user || !pass) {
    throw new Error(
      'Faltan las credenciales de siHosp. Cargá tu usuario y contraseña ' +
      'en la app (botón siHosp) o definí las variables de entorno ' +
      `${l.userEnv || 'SIHOSP_USER'} y ${l.passEnv || 'SIHOSP_PASS'}.`
    );
  }

  const loginUrl = new URL(l.url || '/login', cfg.baseUrl).toString();
  log.push('Navegando al login: ' + loginUrl);
  await page.goto(loginUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  // Campo de usuario: selector configurado o heurística (primer input de texto visible).
  const userLoc = await firstVisible(page, [
    l.userSelector,
    "input[name*='usuario' i]", "input[name*='user' i]", "input[id*='usuario' i]", "input[id*='user' i]",
    "input[type='email']", "input[type='text']", "input:not([type])"
  ]);
  if (!userLoc) throw new Error('No se encontró el campo de usuario en el login de siHosp.');
  await userLoc.fill(user);

  // Campo de contraseña: siempre es el input de tipo password.
  const passLoc = await firstVisible(page, [l.passSelector, "input[type='password']"]);
  if (!passLoc) throw new Error('No se encontró el campo de contraseña en el login de siHosp.');
  await passLoc.fill(pass);

  // Lugar de trabajo: algunas instalaciones lo piden como tercer campo del login.
  const lugar = creds.lugar || l.lugar || process.env[l.lugarEnv || 'SIHOSP_LUGAR'] || '';
  await seleccionarLugar(page, cfg, lugar, log, 'login');

  // Enviar. Prioridad: botón por texto ("Ingresar"/"Entrar"...) para no confundir
  // con el toggle de "mostrar contraseña". Luego submit genérico, y por último Enter.
  const submitByText = page.locator(
    "button:has-text('Ingresar'), button:has-text('Entrar'), button:has-text('Iniciar'), " +
    "button:has-text('Acceder'), button:has-text('Login'), button:has-text('Ingres')"
  ).first();
  let submitLoc = null;
  if (await submitByText.count() && await submitByText.isVisible().catch(() => false)) {
    submitLoc = submitByText;
  } else {
    submitLoc = await firstVisible(page, [
      l.submitSelector, "button[type='submit']", "input[type='submit']"
    ]);
  }

  const beforeUrl = page.url();
  if (submitLoc) await submitLoc.click().catch(() => {});
  else await passLoc.press('Enter');

  // siHosp es una SPA (Angular): esperar a que la URL deje de ser la de login,
  // en vez de confiar en un evento de carga tradicional.
  await Promise.race([
    page.waitForFunction(
      u => location.href !== u && !/\/login/i.test(location.href),
      beforeUrl,
      { timeout: cfg.timeoutMs || 30000 }
    ).catch(() => {}),
    page.waitForLoadState('networkidle').catch(() => {})
  ]);
  await page.waitForTimeout(1200);

  // Si seguimos en el login, el ingreso falló (credenciales o selector).
  if (/\/login/i.test(page.url())) {
    log.push('⚠️ Sigue en la página de login tras enviar: revisar credenciales o el botón de ingreso.');
  }

  // Paso "lugar de trabajo" posterior a las credenciales: otras instalaciones
  // piden elegir el lugar/establecimiento recién después de validar el usuario.
  const textoPagina = await page.evaluate(
    () => (document.body.innerText || '').slice(0, 3000)
  ).catch(() => '');
  const pideLugar =
    /(seleccion\w*|elegi\w*|elij\w*)[^]{0,60}?(lugar|centro|establecimiento|efector|sede)/i.test(textoPagina);
  if (pideLugar || LUGAR_RX.test(textoPagina)) {
    let eligio = await seleccionarLugar(page, cfg, lugar, log, 'post-login');
    if (!eligio && pideLugar && lugar) {
      // Opciones presentadas como tarjetas/botones/lista: click por texto.
      // Primero elementos interactivos; recién después contenedores (tarjeta/fila).
      const t = String(lugar).replace(/"/g, '\\"');
      let card = page.locator(
        `a:has-text("${t}"), button:has-text("${t}"), [role=button]:has-text("${t}")`
      ).first();
      if (!await card.count()) {
        card = page.locator(`mat-card:has-text("${t}"), li:has-text("${t}"), tr:has-text("${t}")`).first();
      }
      if (await card.count()) {
        await card.click().catch(() => {});
        eligio = true;
        log.push(`Lugar (post-login): click en "${lugar}".`);
      }
    }
    if (eligio) {
      const confirmar = page.locator(
        "button:has-text('Continuar'), button:has-text('Aceptar'), button:has-text('Confirmar'), " +
        "button:has-text('Seleccionar'), button:has-text('Ingresar')"
      ).first();
      if (await confirmar.count() && await confirmar.isVisible().catch(() => false)) {
        await confirmar.click().catch(() => {});
      }
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(1200);
      log.push('Lugar confirmado. Página actual: ' + page.url());
    }
  }

  if (l.successSelector) {
    await page.waitForSelector(l.successSelector, { timeout: cfg.timeoutMs || 30000 });
  }
  log.push('Login enviado. Página actual: ' + page.url());
}

/**
 * Busca un paciente por DNI en la pantalla de Historia Clínica de siHosp y
 * abre su ficha. Flujo: /clinicHistory -> escribir DNI -> BUSCAR -> abrir la
 * primera fila de resultados.
 * @returns {Promise<boolean>} true si abrió una ficha.
 */
async function buscarPaciente(page, cfg, dni, log) {
  if (!/\/clinicHistory/i.test(page.url())) {
    const url = new URL('/clinicHistory', cfg.baseUrl).toString();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(900);
  }

  const search = await firstVisible(page, [
    "input[placeholder*='DNI' i]", "input[placeholder*='Buscar' i]", "input[type='text']"
  ]);
  if (!search) { log.push('No se encontró el buscador de pacientes.'); return false; }
  await search.fill(String(dni));

  const btn = page.locator("button:has-text('BUSCAR'), button:has-text('Buscar')").first();
  if (await btn.count()) await btn.click().catch(() => {});
  else await search.press('Enter');
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1800);

  const rows = page.locator('table tbody tr');
  const n = await rows.count().catch(() => 0);
  // Filas "No hay datos" tienen una sola celda; una fila de paciente tiene varias.
  const firstCells = n ? await rows.first().locator('td').count().catch(() => 0) : 0;
  if (!n || firstCells <= 1) {
    log.push(`La búsqueda no devolvió pacientes para DNI ${dni}.`);
    return false;
  }

  const row = rows.first();
  // Botón/enlace de acción: preferir ver/editar/abrir por aria-label o title.
  const pref = row.locator(
    "button[aria-label*='ver' i], button[aria-label*='editar' i], button[aria-label*='abrir' i], " +
    "a[aria-label*='ver' i], button[title*='ver' i], button[title*='editar' i], a[title*='ver' i]"
  ).first();
  let clicked = false;
  if (await pref.count()) { await pref.click().catch(() => {}); clicked = true; }
  else {
    const anyAction = row.locator('button, a').last();
    if (await anyAction.count()) { await anyAction.click().catch(() => {}); clicked = true; }
  }
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1800);
  log.push(`Paciente DNI ${dni}: ${clicked ? 'ficha abierta' : 'sin acción'} -> ${page.url()}`);
  return clicked;
}

/**
 * Intenta localizar el control asociado a un campo lógico.
 * Prioridad: override en fieldMap -> <label> con texto -> atributos.
 * Devuelve un Locator de Playwright o null.
 */
async function findControl(page, label, cfg) {
  // 1. Override explícito por selector.
  const override = cfg.fieldMap && cfg.fieldMap[label];
  if (override) {
    const loc = page.locator(override).first();
    if (await loc.count()) return loc;
  }

  const target = norm(label);
  if (!target) return null;

  // 2. Buscar un <label> cuyo texto coincida y resolver su control.
  const labels = page.locator('label');
  const n = await labels.count();
  for (let i = 0; i < n; i++) {
    const el = labels.nth(i);
    const txt = norm(await el.textContent());
    if (!txt) continue;
    if (txt === target || txt.includes(target) || target.includes(txt)) {
      const forAttr = await el.getAttribute('for');
      if (forAttr) {
        const byId = page.locator(`[id="${forAttr.replace(/"/g, '\\"')}"]`).first();
        if (await byId.count()) return byId;
      }
      // Control anidado dentro del label.
      const nested = el.locator('input, textarea, select').first();
      if (await nested.count()) return nested;
    }
  }

  // 3. Emparejar por atributos name / id / placeholder / aria-label.
  const controls = page.locator('input:not([type=hidden]), textarea, select');
  const m = await controls.count();
  for (let i = 0; i < m; i++) {
    const el = controls.nth(i);
    const attrs = norm(
      [
        await el.getAttribute('name'),
        await el.getAttribute('id'),
        await el.getAttribute('placeholder'),
        await el.getAttribute('aria-label')
      ].filter(Boolean).join(' ')
    );
    if (attrs && (attrs.includes(target) || target.includes(attrs))) return el;
  }

  return null;
}

async function fillControl(loc, value) {
  const tag = (await loc.evaluate(el => el.tagName)).toLowerCase();
  if (tag === 'select') {
    try {
      await loc.selectOption({ label: String(value) });
      return true;
    } catch (_) {
      try { await loc.selectOption(String(value)); return true; } catch (_) { return false; }
    }
  }
  await loc.fill(String(value));
  return true;
}

/**
 * Carga los campos en el formulario de siHosp.
 *
 * @param {Array<{label:string,value:string}>} fields
 * @param {object} overrides  Config puntual (mismo shape que sihosp.config.json).
 * @returns {Promise<{ok:boolean, filled:Array, missing:Array, submitted:boolean, screenshot:?string, log:Array}>}
 */
async function fillForm(fields, overrides = {}) {
  // Las credenciales no forman parte de la config: se extraen aparte.
  const creds = { user: overrides.user, pass: overrides.pass, lugar: overrides.lugar };
  const cfg = loadConfig(overrides);
  const playwright = requirePlaywright();
  const log = [];
  const filled = [];
  const missing = [];

  if (!Array.isArray(fields) || !fields.length) {
    throw new Error('No hay campos para cargar.');
  }

  const browser = await launchBrowser(playwright, cfg);
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(cfg.timeoutMs || 30000);

    await doLogin(page, cfg, log, creds);

    // Buscar paciente por DNI si se indicó (o si viene un campo etiquetado DNI):
    // siHosp exige seleccionar el paciente antes de cargar en su HCE.
    let dni = cfg.dni;
    if (!dni) {
      const campoDni = fields.find(f => ['dni', 'documento', 'hc'].includes(norm(f.label || f.campo)));
      if (campoDni) dni = campoDni.value != null ? campoDni.value : campoDni.valor;
    }
    if (dni) {
      await buscarPaciente(page, cfg, String(dni).replace(/\D/g, '') || String(dni), log);
    }

    // Si hay una URL de formulario configurada, navegamos; si no, completamos
    // la página a la que llegó el login (modo "hacelo andar" sin config extra).
    const formPath = cfg.form && cfg.form.url;
    if (formPath && formPath !== '/' && formPath.trim() !== '') {
      const formUrl = new URL(formPath, cfg.baseUrl).toString();
      log.push('Navegando al formulario: ' + formUrl);
      await page.goto(formUrl, { waitUntil: 'domcontentloaded' });
    } else {
      log.push('Sin form.url configurada: se completa la página actual tras el login.');
    }
    // Modo navegación: clickear una secuencia de links/botones por su texto,
    // para llegar al formulario a través del menú (sin URL directa).
    const pasos = Array.isArray(cfg.navegar) ? cfg.navegar : [];
    for (const paso of pasos) {
      const texto = String(paso).replace(/"/g, '\\"');
      const loc = page.locator(
        `a:has-text("${texto}"), button:has-text("${texto}"), ` +
        `[role=button]:has-text("${texto}"), mat-card:has-text("${texto}")`
      ).first();
      if (await loc.count()) {
        await loc.scrollIntoViewIfNeeded().catch(() => {});
        await loc.click().catch(() => {});
        await page.waitForLoadState('networkidle').catch(() => {});
        await page.waitForTimeout(1400);
        log.push(`Click "${paso}" -> ${page.url()}`);
      } else {
        log.push(`No se encontró para clickear: "${paso}"`);
      }
    }

    if (cfg.form && cfg.form.readySelector) {
      await page.waitForSelector(cfg.form.readySelector, { timeout: 5000 }).catch(() => {});
    }
    await page.waitForTimeout(400);

    for (const field of fields) {
      const label = field.label || field.campo || '';
      const value = field.value != null ? field.value : field.valor;
      if (!label || value === '' || value == null) {
        missing.push({ label, reason: 'sin valor' });
        continue;
      }
      const loc = await findControl(page, label, cfg);
      if (!loc) { missing.push({ label, reason: 'campo no encontrado' }); continue; }
      const ok = await fillControl(loc, value);
      if (ok) { filled.push({ label, value: String(value) }); log.push(`✔ ${label}`); }
      else { missing.push({ label, reason: 'no se pudo completar' }); }
    }

    let submitted = false;
    if (cfg.submit && cfg.form && cfg.form.submitSelector) {
      await page.click(cfg.form.submitSelector);
      await page.waitForLoadState('networkidle').catch(() => {});
      submitted = true;
      log.push('Formulario enviado.');
    } else {
      log.push('Modo revisión: formulario completado pero NO enviado (submit=false).');
    }

    // Inventario de la página: qué campos y links ve el navegador. Permite
    // diagnosticar a distancia cuándo el conector cae en la página equivocada.
    let pagina = null;
    try {
      pagina = await page.evaluate(() => {
        const controls = Array.from(
          document.querySelectorAll('input:not([type=hidden]), textarea, select')
        ).slice(0, 40).map(el => ({
          tag: el.tagName.toLowerCase(),
          type: el.getAttribute('type') || null,
          name: el.getAttribute('name') || null,
          id: el.id || null,
          placeholder: el.getAttribute('placeholder') || null,
          label: (el.labels && el.labels[0] && el.labels[0].textContent.trim().slice(0, 60)) || null
        }));
        const links = Array.from(document.querySelectorAll('a[href]'))
          .map(a => ({ text: (a.textContent || '').trim().slice(0, 60), href: a.getAttribute('href') }))
          .filter(l => l.text)
          .slice(0, 40);
        const botones = Array.from(document.querySelectorAll('button, [role=button]'))
          .map(b => ({
            text: (b.textContent || '').trim().slice(0, 40),
            title: b.getAttribute('title') || null,
            aria: b.getAttribute('aria-label') || null
          }))
          .filter(b => b.text || b.title || b.aria)
          .slice(0, 40);
        return { title: document.title, controls, links, botones };
      });
      pagina.url = page.url();
    } catch (_) { /* diagnóstico best-effort */ }

    let screenshot = null;
    if (cfg.screenshot !== false) {
      const buf = await page.screenshot({ fullPage: false });
      screenshot = buf.toString('base64');
    }

    return { ok: true, filled, missing, submitted, screenshot, log, pagina };
  } finally {
    await browser.close();
  }
}

module.exports = { fillForm, loadConfig, norm, CONFIG_PATH };
