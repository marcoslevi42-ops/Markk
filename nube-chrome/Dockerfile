# Chromium "en la nube": navegador visible por noVNC con extensiones
# force-instaladas por política de empresa (ExtensionInstallForcelist).
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium unzip curl ca-certificates \
    xvfb x11vnc novnc websockify x11-utils \
    fonts-liberation fonts-noto-color-emoji \
    && rm -rf /var/lib/apt/lists/*

# 11 extensiones. CastBuddy (Chromecast) queda fuera: el contenedor no está
# en la LAN doméstica y el descubrimiento mDNS es imposible desde la nube.
ENV EXT_IDS="ejcfepkfckglbgocfkanmcdngdijcgld bfbmjmiodbnnpllbbbfblcplfjjepjdn bkcghongfpfngpdobomhdehbffibkjlh ijcfokfhjlemllaigbajlcmhkpclbnap idjbljfkdcokcilnfknjejbbhnbclfmb ppkbgpllhklbjlmmncjjgogcdphkaaho cofdbpoegempjloogbagkncekinflcnj cnkdjjdmfiffagllbiiilooaoofcoeff gighmmpiobklfepjocnamgkkbiglidom ocpcmghnefmdhljkoiapafejjohldoga nffaoalbilbmmfgbnbgppjihopabppdk"

# CRX descomprimidos en /extensions/<ID>/: son el respaldo para conducir el
# navegador con Playwright (--load-extension), que no lee la política del
# sistema. El Chromium visible por noVNC no los usa: instala desde el Web
# Store vía la política y se actualiza solo.
RUN mkdir -p /extensions && \
    for id in $EXT_IDS; do \
      if curl -fsSL -o /tmp/$id.crx \
        "https://clients2.google.com/service/update2/crx?response=redirect&acceptformat=crx2,crx3&prodversion=120&x=id=$id&uc"; then \
        mkdir -p /extensions/$id && \
        { unzip -oq /tmp/$id.crx -d /extensions/$id >/dev/null 2>&1 || true; } && \
        rm -f /tmp/$id.crx; \
      else \
        echo "AVISO: no se pudo descargar el CRX de $id" >&2; \
      fi; \
      if [ -f /extensions/$id/manifest.json ]; then \
        echo "OK  $id"; \
      else \
        echo "AVISO: /extensions/$id sin manifest.json (solo afecta a Playwright)" >&2; \
      fi; \
    done; true

# Política de force-install para el Chromium del sistema (el de noVNC).
# Ruta del paquete `chromium` de Debian; /etc/opt/chrome/... es solo para
# Chrome branded y aquí no aplica.
RUN mkdir -p /etc/chromium/policies/managed
COPY forcelist.json /etc/chromium/policies/managed/forcelist.json

# El paquete novnc sirve vnc.html; index.html para que la raíz también responda.
RUN [ -e /usr/share/novnc/index.html ] || ln -s vnc.html /usr/share/novnc/index.html

COPY start.sh /start.sh
RUN chmod +x /start.sh

ENV PROFILE_DIR=/data/chrome-profile
EXPOSE 8080
CMD ["/start.sh"]
