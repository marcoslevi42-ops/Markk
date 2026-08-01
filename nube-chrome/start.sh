#!/bin/bash
# Arranca la "nube de Chrome": Xvfb (pantalla virtual) + x11vnc + noVNC
# en $PORT + Chromium con perfil persistente en el volumen.
set -u

PORT="${PORT:-8080}"
SCREEN_RES="${SCREEN_RES:-1280x800x24}"
PROFILE_DIR="${PROFILE_DIR:-/data/chrome-profile}"

mkdir -p "$PROFILE_DIR"

Xvfb :99 -screen 0 "$SCREEN_RES" -nolisten tcp &
export DISPLAY=:99

# Esperar a que el display virtual esté listo (máx ~10 s)
for _ in $(seq 1 50); do
  xdpyinfo >/dev/null 2>&1 && break
  sleep 0.2
done

# VNC solo local: al exterior únicamente se expone noVNC vía websockify.
VNC_ARGS=(-display :99 -rfbport 5900 -forever -shared -localhost -quiet)
if [ -n "${VNC_PASSWORD:-}" ]; then
  VNC_ARGS+=(-passwd "$VNC_PASSWORD")
else
  echo "AVISO: sin VNC_PASSWORD cualquiera con la URL puede ver y usar el navegador." >&2
  VNC_ARGS+=(-nopw)
fi
x11vnc "${VNC_ARGS[@]}" &

websockify --web=/usr/share/novnc "0.0.0.0:$PORT" localhost:5900 &

# Chromium visible. Las extensiones las instala sola la política
# ExtensionInstallForcelist (necesita salida a clients2.google.com).
# Si el navegador se cierra o crashea, se relanza.
while true; do
  chromium \
    --no-sandbox \
    --disable-dev-shm-usage \
    --user-data-dir="$PROFILE_DIR" \
    --no-first-run \
    --start-maximized || true
  sleep 2
done
