# Nube de Chrome — Chromium remoto con tus extensiones (Railway + noVNC)

Un Chromium completo corriendo en la nube, visible desde cualquier navegador
(incluido el iPhone) vía noVNC, con las extensiones instaladas
automáticamente por política de empresa y el perfil (logins, ajustes)
persistente en un volumen.

## Desplegar en Railway (paso a paso)

1. En [railway.com/new](https://railway.com/new) elegí **Deploy from GitHub repo**
   y seleccioná este repo (`marcoslevi42-ops/Markk`).
2. En el servicio: **Settings → Source → Root Directory** = `nube-chrome`.
   (Con esto Railway usa el Dockerfile de esta carpeta y no el de Markk.)
3. **Settings → Volumes → Add Volume**, Mount Path = `/data`.
   Ahí vive el perfil de Chromium: logins y configuración sobreviven a los
   redeploys. Sin volumen, cada deploy arranca de cero.
4. **Variables**:
   - `VNC_PASSWORD` = una clave tuya. **Muy recomendado**: sin esto,
     cualquiera que tenga la URL puede ver y usar tu navegador.
   - `RAILWAY_RUN_UID` = `0` (solo si aparecen errores de permisos al
     escribir en `/data`; los volúmenes de Railway se montan como root).
5. **Settings → Networking → Generate Domain** (puerto `8080`).
6. Abrí `https://<tu-dominio>/vnc.html?autoconnect=true` → esa es tu nube
   de Chrome. Ingresá la clave VNC si la configuraste.

## Primera vez adentro

- Esperá ~1 minuto: la política `ExtensionInstallForcelist` descarga las
  extensiones sola desde el Web Store. En `chrome://extensions` deberían
  aparecer marcadas como "instalada por el administrador".
- En `chrome://policy` verificá que `ExtensionInstallForcelist` figure con
  Status = OK. Si algo falla, revisá `chrome_debug.log` en el perfil.
- Pineá las extensiones que uses seguido (ícono de pieza de rompecabezas):
  en iPhone el menú contextual es incómodo, mejor tener todo en la barra.
- **Clic derecho desde iPhone**: gesto de dos dedos, o el botón de clic
  derecho de la barra lateral de noVNC.
- Logueate una vez en ChatGPT y DeepL si las usás: al estar el perfil en el
  volumen, el login persiste. Usá cuentas dedicadas, no tus cuentas
  principales — las credenciales quedan guardadas en el contenedor.

## Las extensiones incluidas (11)

ChatGPT search · Turn Off the Lights · Windowed Fullscreen · RTL Text Fixer ·
Font Changer · Auto Scroll · DeepL · Tab Manager Plus · AdBlock ·
Context Menu Search · Video Speed Controller

**CastBuddy (Chromecast) quedó afuera a propósito**: el contenedor de la
nube no está en tu red de casa, así que nunca va a encontrar tu Chromecast
(el descubrimiento es por mDNS en la LAN). Para castear, hacelo directo
desde el iPhone.

## Playwright (opcional)

El binario de Playwright no lee la política del sistema, así que para
automatizar con extensiones se usan los CRX ya descomprimidos en
`/extensions/<ID>/` con `--load-extension`. Ejemplo completo en
[`playwright-extensiones.js`](playwright-extensiones.js). Para automatización
crítica conviene un perfil aparte con las mínimas extensiones (AdBlock y los
content scripts pueden romper selectores).

## Cómo funciona

- `Dockerfile`: Debian + Chromium del sistema + Xvfb + x11vnc + noVNC.
  En build descarga los CRX (respaldo para Playwright) y escribe la política
  en `/etc/chromium/policies/managed/forcelist.json`.
- `start.sh`: pantalla virtual (`1280x800`, ajustable con `SCREEN_RES`) →
  VNC solo local → noVNC público en `$PORT` → Chromium con
  `--user-data-dir=/data/chrome-profile`. Si Chromium se cierra, se relanza.
- La instalación de extensiones necesita salida a `clients2.google.com`
  (en Railway el egress está abierto, no hay que tocar nada).
