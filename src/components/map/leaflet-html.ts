import { VIETNAM_TERRITORY_ISLANDS } from '@/constants/map-locations';

interface RoutePoint {
  latitude: number;
  longitude: number;
  label?: string;
}

interface RouteMapHtmlOptions {
  origin?: RoutePoint;
  destination?: RoutePoint;
  polyline: { latitude: number; longitude: number }[];
  token: string;
  interactive?: boolean;
  padTop?: number;
  padBottom?: number;
}

interface PickerMapHtmlOptions {
  initialLocation: { latitude: number; longitude: number };
  token: string;
}

export function generateRouteMapHtml({
  origin,
  destination,
  polyline,
  token,
  interactive = true,
  padTop = 48,
  padBottom = 48,
}: RouteMapHtmlOptions): string {
  const points: [number, number][] = [];
  if (origin) points.push([origin.latitude, origin.longitude]);
  polyline.forEach((p) => points.push([p.latitude, p.longitude]));
  if (destination) points.push([destination.latitude, destination.longitude]);

  const pointsJson = JSON.stringify(points);
  const originJson = origin ? JSON.stringify([origin.latitude, origin.longitude]) : 'null';
  const destJson = destination
    ? JSON.stringify([destination.latitude, destination.longitude])
    : 'null';
  const islandsJson = JSON.stringify(
    VIETNAM_TERRITORY_ISLANDS.map((i) => ({
      label: i.shortLabel,
      lat: i.latitude,
      lng: i.longitude,
    })),
  );

  const tileUrl = token
    ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}@2x?access_token=${token}`
    : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #f3f4f6; overflow: hidden; }
    .origin-marker {
      width: 16px; height: 16px; border-radius: 50%;
      background: #1F5C45; border: 3px solid #ffffff;
      box-shadow: 0 2px 5px rgba(0,0,0,0.35);
    }
    .dest-marker {
      width: 18px; height: 18px; border-radius: 50%;
      background: #111827; border: 3px solid #ffffff;
      box-shadow: 0 2px 5px rgba(0,0,0,0.35);
    }
    .island-badge {
      background: rgba(255,255,255,0.92);
      border: 1px solid #dc2626;
      border-radius: 5px;
      padding: 2px 5px;
      font-size: 8px;
      font-weight: 700;
      color: #b91c1c;
      white-space: nowrap;
      box-shadow: 0 1px 3px rgba(0,0,0,0.18);
    }
    .leaflet-control-zoom { border: none !important; box-shadow: 0 2px 6px rgba(0,0,0,0.15) !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    (function() {
      const map = L.map('map', {
        zoomControl: false,
        attributionControl: false,
        dragging: ${interactive ? 'true' : 'false'},
        touchZoom: ${interactive ? 'true' : 'false'},
        scrollWheelZoom: ${interactive ? 'true' : 'false'},
        doubleClickZoom: ${interactive ? 'true' : 'false'},
        boxZoom: false
      });

      L.tileLayer('${tileUrl}', {
        maxZoom: 19,
        tileSize: 256,
        zoomOffset: 0
      }).addTo(map);

      const points = ${pointsJson};
      const origin = ${originJson};
      const dest = ${destJson};
      const islands = ${islandsJson};

      // Add territory markers
      islands.forEach(function(isl) {
        const icon = L.divIcon({
          className: '',
          html: '<div class="island-badge">' + isl.label + '</div>',
          iconAnchor: [35, 10]
        });
        L.marker([isl.lat, isl.lng], { icon: icon, interactive: false }).addTo(map);
      });

      // Add polyline
      if (points.length > 1) {
        const poly = L.polyline(points, {
          color: '#1F5C45',
          weight: 5,
          opacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);

        map.fitBounds(poly.getBounds(), {
          paddingTopLeft: [24, ${padTop}],
          paddingBottomRight: [24, ${padBottom}],
          maxZoom: 16
        });
      } else if (origin) {
        map.setView(origin, 14);
      } else {
        map.setView([10.823, 106.63], 12);
      }

      // Add origin marker
      if (origin) {
        const originIcon = L.divIcon({
          className: '',
          html: '<div class="origin-marker"></div>',
          iconAnchor: [8, 8]
        });
        L.marker(origin, { icon: originIcon }).addTo(map);
      }

      // Add dest marker
      if (dest) {
        const destIcon = L.divIcon({
          className: '',
          html: '<div class="dest-marker"></div>',
          iconAnchor: [9, 9]
        });
        L.marker(dest, { icon: destIcon }).addTo(map);
      }

      window.zoomIn = function() { map.zoomIn(); };
      window.zoomOut = function() { map.zoomOut(); };
    })();
  </script>
</body>
</html>`;
}

export function generatePickerMapHtml({ initialLocation, token }: PickerMapHtmlOptions): string {
  const islandsJson = JSON.stringify(
    VIETNAM_TERRITORY_ISLANDS.map((i) => ({
      label: i.shortLabel,
      lat: i.latitude,
      lng: i.longitude,
    })),
  );

  const tileUrl = token
    ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}@2x?access_token=${token}`
    : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #f3f4f6; overflow: hidden; }
    .pin-marker {
      width: 28px; height: 28px;
      display: flex; align-items: center; justify-content: center;
    }
    .pin-marker svg {
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
    }
    .island-badge {
      background: rgba(255,255,255,0.92);
      border: 1px solid #dc2626;
      border-radius: 5px;
      padding: 2px 5px;
      font-size: 8px;
      font-weight: 700;
      color: #b91c1c;
      white-space: nowrap;
      box-shadow: 0 1px 3px rgba(0,0,0,0.18);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    (function() {
      const map = L.map('map', {
        zoomControl: false,
        attributionControl: false
      }).setView([${initialLocation.latitude}, ${initialLocation.longitude}], 15);

      L.tileLayer('${tileUrl}', {
        maxZoom: 19,
        tileSize: 256,
        zoomOffset: 0
      }).addTo(map);

      const islands = ${islandsJson};
      islands.forEach(function(isl) {
        const icon = L.divIcon({
          className: '',
          html: '<div class="island-badge">' + isl.label + '</div>',
          iconAnchor: [35, 10]
        });
        L.marker([isl.lat, isl.lng], { icon: icon, interactive: false }).addTo(map);
      });

      function postMsg(data) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(data));
        }
      }

      map.on('movestart', function() {
        postMsg({ type: 'movestart' });
      });

      map.on('moveend', function() {
        var c = map.getCenter();
        postMsg({
          type: 'moveend',
          latitude: c.lat,
          longitude: c.lng
        });
      });

      map.on('click', function(e) {
        map.panTo(e.latlng);
      });

      window.panTo = function(lat, lng) {
        map.panTo([lat, lng]);
      };

      window.setView = function(lat, lng, zoom) {
        map.setView([lat, lng], zoom || 15);
      };

      window.zoomIn = function() { map.zoomIn(); };
      window.zoomOut = function() { map.zoomOut(); };
    })();
  </script>
</body>
</html>`;
}
