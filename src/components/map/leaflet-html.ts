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
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #f3f4f6; }
    #map { position: absolute; top: 0; left: 0; right: 0; bottom: 0; width: 100%; height: 100%; }
    .grab-marker-wrap {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      width: 60px;
      height: 52px;
      pointer-events: none;
    }
    .grab-pin-badge {
      padding: 2px 6px;
      border-radius: 8px;
      font-size: 9px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 2px;
      white-space: nowrap;
      box-shadow: 0 2px 4px rgba(0,0,0,0.25);
    }
    .origin-badge {
      background: #059669;
    }
    .dest-badge {
      background: #EA580C;
    }
    .grab-pin-svg {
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
      var poly = null;
      if (points.length > 1) {
        poly = L.polyline(points, {
          color: '#1F5C45',
          weight: 5,
          opacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);
      }

      // Add origin marker (Điểm đón)
      if (origin) {
        var originHtml = '<div class="grab-marker-wrap">' +
          '<div class="grab-pin-badge origin-badge">Điểm đón</div>' +
          '<svg class="grab-pin-svg" width="24" height="32" viewBox="0 0 24 32" fill="none">' +
          '<path d="M12 0C5.373 0 0 5.373 0 12C0 21 12 32 12 32C12 32 24 21 24 12C24 5.373 18.627 0 12 0Z" fill="#059669"/>' +
          '<circle cx="12" cy="11" r="5" fill="#ffffff"/>' +
          '<circle cx="12" cy="11" r="2.5" fill="#059669"/>' +
          '</svg>' +
          '</div>';
        var originIcon = L.divIcon({
          className: '',
          html: originHtml,
          iconSize: [60, 52],
          iconAnchor: [30, 52]
        });
        L.marker(origin, { icon: originIcon }).addTo(map);
      }

      // Add dest marker (Điểm trả)
      if (dest) {
        var destHtml = '<div class="grab-marker-wrap">' +
          '<div class="grab-pin-badge dest-badge">Điểm trả</div>' +
          '<svg class="grab-pin-svg" width="24" height="32" viewBox="0 0 24 32" fill="none">' +
          '<path d="M12 0C5.373 0 0 5.373 0 12C0 21 12 32 12 32C12 32 24 21 24 12C24 5.373 18.627 0 12 0Z" fill="#EA580C"/>' +
          '<rect x="8" y="7" width="8" height="8" rx="1.5" fill="#ffffff"/>' +
          '<rect x="10" y="9" width="4" height="4" rx="0.5" fill="#EA580C"/>' +
          '</svg>' +
          '</div>';
        var destIcon = L.divIcon({
          className: '',
          html: destHtml,
          iconSize: [60, 52],
          iconAnchor: [30, 52]
        });
        L.marker(dest, { icon: destIcon }).addTo(map);
      }

      function updateBounds() {
        if (!map) return;
        map.invalidateSize();
        if (poly) {
          try {
            map.fitBounds(poly.getBounds(), {
              padding: [24, 24],
              maxZoom: 15,
              animate: false
            });
          } catch(e) {}
        } else if (origin) {
          map.setView(origin, 14);
        } else {
          map.setView([10.823, 106.63], 12);
        }
      }

      updateBounds();
      window.addEventListener('resize', updateBounds);
      window.addEventListener('load', updateBounds);
      setTimeout(updateBounds, 100);
      setTimeout(updateBounds, 300);
      setTimeout(updateBounds, 700);

      if (window.ResizeObserver) {
        new ResizeObserver(function() {
          updateBounds();
        }).observe(document.getElementById('map'));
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
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #f3f4f6; }
    #map { position: absolute; top: 0; left: 0; right: 0; bottom: 0; width: 100%; height: 100%; }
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

      function updatePickerSize() {
        if (map) {
          map.invalidateSize();
        }
      }
      window.addEventListener('resize', updatePickerSize);
      window.addEventListener('load', updatePickerSize);
      setTimeout(updatePickerSize, 100);
      setTimeout(updatePickerSize, 300);
      setTimeout(updatePickerSize, 600);

      if (window.ResizeObserver) {
        new ResizeObserver(updatePickerSize).observe(document.getElementById('map'));
      }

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
