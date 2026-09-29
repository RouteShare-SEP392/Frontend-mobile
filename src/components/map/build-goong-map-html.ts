import { GoongMapMarker } from '@/components/map/goong-map.types';

export function buildGoongMapHtml(props: {
  apiKey: string;
  styleUrl: string;
  center: { latitude: number; longitude: number };
  zoom: number;
  markers: GoongMapMarker[];
  polyline: { latitude: number; longitude: number }[];
  interactive: boolean;
  inlineJs?: string;
  inlineCss?: string;
  inlineWorkerJs?: string;
}): string {
  const inlineCss = props.inlineCss?.replace(/<\/style/gi, '<\\/style') ?? '';
  const inlineJs = props.inlineJs?.replace(/<\/script/gi, '<\\/script') ?? '';
  const inlineWorkerJs = props.inlineWorkerJs ?? '';
  const payload = JSON.stringify({
    center: [props.center.longitude, props.center.latitude],
    zoom: props.zoom,
    markers: props.markers.map((m) => ({
      lng: m.longitude,
      lat: m.latitude,
      color: m.color,
      label: m.label ?? '',
    })),
    polyline: props.polyline.map((p) => [p.longitude, p.latitude]),
    interactive: props.interactive,
  });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  ${inlineCss ? `<style>${inlineCss}</style>` : '<link href="goong-js.css" rel="stylesheet" />'}
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e5e7eb; }
  </style>
</head>
<body>
  <div id="map"></div>
  ${inlineJs ? `<script>${inlineJs}</script>` : ''}
  <script>
    const config = ${payload};

    function post(type, extra) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type, ...(extra || {}) }));
    }

    function initMap() {
      try {
        const workerCode = ${JSON.stringify(inlineWorkerJs)};
        if (workerCode) {
          const workerBlob = new Blob([workerCode], { type: 'application/javascript' });
          goongjs.workerUrl = URL.createObjectURL(workerBlob);
        }

        goongjs.accessToken = ${JSON.stringify(props.apiKey)};
        const map = new goongjs.Map({
          container: 'map',
          style: ${JSON.stringify(props.styleUrl)},
          center: config.center,
          zoom: config.zoom,
          interactive: config.interactive,
          attributionControl: true,
        });

        map.on('load', () => {
          if (config.polyline.length > 1) {
            map.addSource('route', {
              type: 'geojson',
              data: {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: config.polyline },
              },
            });
            map.addLayer({
              id: 'route-line',
              type: 'line',
              source: 'route',
              paint: { 'line-color': '#059669', 'line-width': 5, 'line-opacity': 0.9 },
              layout: { 'line-cap': 'round', 'line-join': 'round' },
            });

            const lngs = config.polyline.map((c) => c[0]);
            const lats = config.polyline.map((c) => c[1]);
            map.fitBounds(
              [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
              { padding: 48, duration: 0, maxZoom: 15 },
            );
          }

          config.markers.forEach((m) => {
            const el = document.createElement('div');
            el.style.width = '16px';
            el.style.height = '16px';
            el.style.borderRadius = m.label ? '3px' : '8px';
            el.style.background = m.color;
            el.style.border = '2px solid #fff';
            el.style.boxShadow = '0 1px 4px rgba(0,0,0,0.3)';
            new goongjs.Marker({ element: el, anchor: 'center' })
              .setLngLat([m.lng, m.lat])
              .addTo(map);
          });

          post('ready');
        });

        map.on('error', (e) => post('error', { message: e.error?.message || 'map error' }));

        if (config.interactive) {
          map.on('click', (e) => {
            post('press', { latitude: e.lngLat.lat, longitude: e.lngLat.lng });
          });
        }
      } catch (err) {
        post('error', { message: String(err) });
      }
    }

    ${
      inlineJs
        ? 'initMap();'
        : `(function loadGoong() {
      const script = document.createElement('script');
      script.src = 'goong-js.js';
      script.onload = initMap;
      script.onerror = () => post('error', { message: 'goong-js failed to load' });
      document.head.appendChild(script);
    })();`
    }
  </script>
</body>
</html>`;
}
