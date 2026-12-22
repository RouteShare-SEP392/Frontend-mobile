import { restMapOverlay } from '@/lib/rest-map-overlay';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import goongjs, {
  type Map,
  type GeoJSONSource,
  type Marker,
  type MapMouseEvent,
} from '@goongmaps/goong-js';
import '@goongmaps/goong-js/dist/goong-js.css';
import type { GoongMapProps } from './goong-map.types';
import { getGoongMaptilesKey, getGoongStyleUrl } from '@/constants/map-tiles';
import { getVisibleMapAnchor } from '@/lib/map-viewport';
import {
  DRIVER_PIN_PATH,
  DROPOFF_HEAD_PATH,
  DROPOFF_NEEDLE_PATH,
  ORIGIN_DOT,
  driverPinStyle,
  restDotSize,
  STOP_LABEL_ZOOM,
  STOP_FOCUS_ZOOM,
  stopMapName,
  routeWidth,
} from '@/lib/route-marker-presentation';
import { motorbikeMarkerSvg } from './motorbike-marker-shape';
import { MOTORBIKE_MARKER_PALETTE } from './top-down-motorbike';
import { colors, mapColors } from '@/theme/colors';

const EMPTY_POINTS: NonNullable<GoongMapProps['polyline']> = [];
function paintStop(el: HTMLElement, zoom: number, selected: boolean) {
  const size = selected ? 20 : restDotSize(zoom);
  el.style.display = zoom <= 11 ? 'none' : 'flex';
  const name = el.querySelector('small');
  if (name) name.style.display = zoom >= STOP_LABEL_ZOOM && !selected ? 'block' : 'none';
  const dot = el.firstElementChild as HTMLElement;
  Object.assign(dot.style, {
    display: 'grid',
    placeItems: 'center',
    width: size + 'px',
    height: size + 'px',
    borderRadius: '50%',
    border: '1px solid ' + colors.white,
    background: colors.warning,
    fontSize: selected ? '12px' : '0px',
  });
}
const EMPTY_MARKERS: NonNullable<GoongMapProps['markers']> = [];
export function GoongInteractiveMap(props: GoongMapProps) {
  const {
    height,
    center,
    zoom = 12,
    markers: sourceMarkers = EMPTY_MARKERS,
    polyline = EMPTY_POINTS,
    contextPolyline = EMPTY_POINTS,
    accessLines: sourceLines,
    routeColor = colors.primary,
    fitPoints,
    fitPadding,
    maxZoom = 19,
    cameraRequest,
    cameraMode = 'route',
    style,
  } = props;
  const { markers, accessLines } = React.useMemo(
    () =>
      restMapOverlay(
        sourceMarkers,
        contextPolyline.length > 1 ? contextPolyline : polyline,
        sourceLines,
      ),
    [sourceMarkers, polyline, contextPolyline, sourceLines],
  );
  const nodeRef = useRef<React.ComponentRef<typeof View>>(null);
  const mapRef = useRef<Map | null>(null);
  const latest = useRef(props);
  const markerRefs = useRef<Marker[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revision, retry] = useState(0);
  const apiKey = getGoongMaptilesKey();
  useEffect(() => {
    latest.current = props;
  }, [props]);

  // Construct once per key/retry. Data, gestures and camera have separate effects.
  useEffect(() => {
    const node = nodeRef.current as unknown as HTMLDivElement | null;
    if (!apiKey || !node) return;
    goongjs.accessToken = apiKey;
    const initial = latest.current;
    let map: Map;
    try {
      map = new goongjs.Map({
        container: node,
        style: getGoongStyleUrl(),
        center: [initial.center.longitude, initial.center.latitude],
        zoom: initial.zoom ?? 12,
        interactive: initial.interactive !== false,
      });
    } catch {
      let active = true;
      queueMicrotask(() => {
        if (active)
          setError('Không khởi tạo được bản đồ. Vui lòng kiểm tra trình duyệt và thử lại.');
      });
      return () => {
        active = false;
      };
    }
    mapRef.current = map;
    const onLoad = () => {
      setReady(true);
      setError(null);
      if (initial.cameraMode === 'picker') {
        const h = node.clientHeight || initial.height || 400;
        const anchor = getVisibleMapAnchor(node.clientWidth || 400, h, initial.fitPadding ?? {});
        map.easeTo({
          center: [initial.center.longitude, initial.center.latitude],
          zoom: initial.zoom ?? 12,
          offset: [0, anchor.y - h / 2],
          duration: 0,
        });
      }
    };
    const onError = () => setError('Không tải được bản đồ. Vui lòng kiểm tra kết nối và thử lại.');
    const clearStop = () => {
      node.querySelectorAll<HTMLElement>('[data-selected]').forEach((el) => {
        delete el.dataset.selected;
        el.querySelector('aside')?.remove();
        paintStop(el, map.getZoom(), false);
      });
    };
    const onPress = (event: MapMouseEvent) => {
      clearStop();
      latest.current.onMapPress?.(event.lngLat.lat, event.lngLat.lng);
    };
    const onMove = (event: { originalEvent?: unknown }) => {
      if (event.originalEvent) latest.current.onCameraMove?.();
    };
    const onZoomStart = (event: { originalEvent?: Event }) => {
      if (event.originalEvent) latest.current.onUserZoom?.();
    };
    const onIdle = () => {
      const current = latest.current;
      const canvas = map.getCanvas?.();
      const width = canvas?.clientWidth || node.clientWidth || 400;
      const mapHeight = canvas?.clientHeight || node.clientHeight || current.height || 400;
      const anchor = getVisibleMapAnchor(width, mapHeight, current.fitPadding ?? {});
      const point = map.unproject([anchor.x, anchor.y]);
      current.onCameraIdle?.({
        center: { latitude: point.lat, longitude: point.lng },
        zoom: map.getZoom(),
      });
    };
    map.on('load', onLoad);
    map.on('error', onError);
    map.on('click', onPress);
    map.on('movestart', onMove);
    const resizeRestDots = () => {
      if (map.getLayer('route-line')) {
        map.setPaintProperty('route-line', 'line-width', routeWidth(map.getZoom()));
        map.setPaintProperty('route-outline', 'line-width', routeWidth(map.getZoom()) + 1);
      }
      node
        .querySelectorAll<HTMLElement>('[data-rest-dot]')
        .forEach((el) => paintStop(el, map.getZoom(), el.dataset.selected === 'true'));
    };
    map.on('zoom', resizeRestDots);
    map.on('zoomstart', onZoomStart);
    map.on('moveend', onIdle);
    if (map.loaded()) onLoad();
    return () => {
      map.off('load', onLoad);
      map.off('error', onError);
      map.off('click', onPress);
      map.off('movestart', onMove);
      map.off('zoom', resizeRestDots);
      map.off('zoomstart', onZoomStart);
      map.off('moveend', onIdle);
      markerRefs.current.forEach((marker) => marker.remove());
      markerRefs.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [apiKey, revision]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    if (contextPolyline.length > 1) {
      const data = {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'LineString' as const,
          coordinates: contextPolyline.map((p) => [p.longitude, p.latitude]),
        },
      };
      const source = map.getSource('route-context') as GeoJSONSource | undefined;
      if (source) source.setData(data);
      else {
        map.addSource('route-context', { type: 'geojson', data });
        map.addLayer(
          {
            id: 'route-context-line',
            type: 'line',
            source: 'route-context',
            paint: { 'line-color': mapColors.routeContext, 'line-width': 4 },
          },
          map.getLayer('route-line') ? 'route-line' : undefined,
        );
      }
    } else {
      if (map.getLayer('route-context-line')) map.removeLayer('route-context-line');
      if (map.getSource('route-context')) map.removeSource('route-context');
    }
    if (accessLines?.length) {
      const data = {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'MultiLineString' as const,
          coordinates: accessLines.map((line) => line.map((p) => [p.longitude, p.latitude])),
        },
      };
      const source = map.getSource('booking-access') as GeoJSONSource | undefined;
      if (source) source.setData(data);
      else {
        map.addSource('booking-access', { type: 'geojson', data });
        map.addLayer({
          id: 'booking-access-line',
          type: 'line',
          source: 'booking-access',
          paint: { 'line-color': colors.textSecondary, 'line-width': 3, 'line-dasharray': [1, 2] },
        });
      }
    } else {
      if (map.getLayer('booking-access-line')) map.removeLayer('booking-access-line');
      if (map.getSource('booking-access')) map.removeSource('booking-access');
    }
    if (polyline.length > 1) {
      const data = {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'LineString' as const,
          coordinates: polyline.map((p) => [p.longitude, p.latitude]),
        },
      };
      const existing = map.getSource('route') as GeoJSONSource | undefined;
      if (existing) {
        existing.setData(data);
        map.setPaintProperty('route-line', 'line-color', routeColor);
      } else {
        map.addSource('route', { type: 'geojson', data });
        map.addLayer({
          id: 'route-outline',
          type: 'line',
          source: 'route',
          paint: { 'line-color': colors.primary, 'line-width': routeWidth(map.getZoom()) + 1 },
          layout: { 'line-cap': 'round', 'line-join': 'round' },
        });
        map.addLayer({
          id: 'route-line',
          type: 'line',
          source: 'route',
          paint: { 'line-color': routeColor, 'line-width': routeWidth(map.getZoom()) },
          layout: { 'line-cap': 'round', 'line-join': 'round' },
        });
      }
    } else {
      if (map.getLayer('route-line')) map.removeLayer('route-line');
      if (map.getLayer('route-outline')) map.removeLayer('route-outline');
      if (map.getSource('route')) map.removeSource('route');
    }
    markerRefs.current.forEach((marker) => marker.remove());
    markerRefs.current = markers.map((marker) => {
      const element = document.createElement('div');
      element.title = marker.title ?? '';
      element.textContent = marker.label && marker.label.length <= 3 ? marker.label : '';
      if (marker.icon) {
        const paths = {
          pickup: '<circle cx="12" cy="7" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
          dropoff: '<path d="M5 22V3m0 0c5-4 9 4 14 0v11c-5 4-9-4-14 0"/>',
          rest: '<path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zm14 0h2a3 3 0 0 1 0 6h-2M6 2v3m4-3v3m4-3v3"/>',
        };
        element.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[marker.icon]}</svg>`;
      }
      element.setAttribute('role', 'button');
      element.setAttribute('aria-label', marker.title ?? 'Điểm trên tuyến');
      element.tabIndex = 0;
      element.onclick = (event) => {
        if (
          marker.variant === 'rest-dot' &&
          latest.current.interactive !== false &&
          (latest.current.cameraMode ?? 'route') === 'route'
        ) {
          event.stopPropagation();
          map.easeTo({
            center: [marker.longitude, marker.latitude],
            zoom: Math.min(latest.current.maxZoom ?? 19, Math.max(map.getZoom(), STOP_FOCUS_ZOOM)),
          });
          element.parentElement?.querySelectorAll<HTMLElement>('[data-selected]').forEach((el) => {
            delete el.dataset.selected;
            el.querySelector('aside')?.remove();
            paintStop(el, map.getZoom(), false);
          });
          element.dataset.selected = 'true';
          paintStop(element, map.getZoom(), true);
          if (!(marker.customStopDetails && latest.current.onMarkerPress)) {
            const info = document.createElement('aside');
            info.textContent = ['Điểm dừng ' + (marker.label ?? ''), marker.title, marker.detail]
              .filter(Boolean)
              .join(' · ');
            Object.assign(info.style, {
              position: 'absolute',
              width: '190px',
              bottom: '72px',
              background: 'white',
              padding: '10px',
              borderRadius: '10px',
              color: colors.primary,
            });
            element.appendChild(info);
          }
        }
        latest.current.onMarkerPress?.(marker);
      };
      element.onkeydown = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          element.click();
        }
      };
      Object.assign(element.style, {
        width: '28px',
        height: '28px',
        borderRadius: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 'bold',
        backgroundColor: marker.color,
        border: '2px solid white',
      });
      const driverPin = driverPinStyle(marker.variant);
      if (driverPin) {
        const isNeedle = driverPin.symbol === 'needle';
        const needle = isNeedle
          ? `<path d="${DROPOFF_NEEDLE_PATH}" fill="${colors.textSecondary}"/>`
          : '';
        const symbol =
          driverPin.symbol === 'dot'
            ? `<circle cx="12" cy="9.5" r="2.7" fill="${colors.white}"/>`
            : '';
        element.innerHTML = `<svg width="${driverPin.size}" height="${driverPin.size}" viewBox="0 0 24 24">${needle}<path d="${isNeedle ? DROPOFF_HEAD_PATH : DRIVER_PIN_PATH}" fill="${driverPin.fill}" stroke="${driverPin.stroke}" stroke-width="1.8"/>${symbol}</svg>`;
        Object.assign(element.style, {
          width: `${driverPin.size}px`,
          height: `${driverPin.size}px`,
          backgroundColor: 'transparent',
          border: '0',
          zIndex: '22',
        });
      } else if (
        (marker.variant === 'navigation' || marker.variant === 'vehicle') &&
        marker.vehicleType === 'MOTORBIKE'
      ) {
        element.innerHTML = motorbikeMarkerSvg(MOTORBIKE_MARKER_PALETTE, 44);
        Object.assign(element.style, {
          backgroundColor: 'transparent',
          border: '0',
          width: '44px',
          height: '44px',
        });
      } else if (marker.variant === 'navigation') {
        element.textContent = '';
        element.innerHTML =
          '<svg width="38" height="38" viewBox="0 0 24 24"><path d="M12 2L21 21L12 17L3 21Z" fill="#2563eb" stroke="white" stroke-width="1.5" stroke-linejoin="round"/></svg>';
        Object.assign(element.style, {
          backgroundColor: 'transparent',
          border: '0',
          width: '40px',
          height: '40px',
        });
      } else if (marker.variant === 'requested-dot') {
        Object.assign(element.style, {
          width: '12px',
          height: '12px',
          border: `2px solid ${colors.white}`,
          backgroundColor: marker.color,
          boxSizing: 'border-box',
        });
      } else if (marker.variant === 'rest-dot') {
        element.textContent = '';
        const dot = document.createElement('span');
        dot.textContent = marker.label ?? '';
        element.appendChild(dot);
        if (marker.title) {
          const name = document.createElement('small');
          name.textContent = stopMapName(marker.title);
          Object.assign(name.style, {
            position: 'absolute',
            left: '32px',
            width: '140px',
            fontSize: '13px',
            fontWeight: '600',
            color: colors.text,
            textShadow: '0 0 3px white,0 0 3px white',
            pointerEvents: 'none',
          });
          element.appendChild(name);
        }
        Object.assign(element.style, {
          width: '40px',
          height: '40px',
          background: 'transparent',
          border: 'none',
        });
        element.dataset.restDot = 'true';
        paintStop(element, map.getZoom(), false);
      } else if (
        marker.variant === 'itinerary' &&
        marker.role === 'waypoint' &&
        /^\d+$/.test(marker.label ?? '')
      ) {
        Object.assign(element.style, {
          width: '18px',
          height: '18px',
          boxSizing: 'border-box',
          fontSize: '10px',
          backgroundColor: colors.warning,
          border: '0',
        });
      } else if (marker.variant === 'vehicle') {
        // Top-down car in a white badge, matching the native vehicle marker.
        element.textContent = '';
        element.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${mapColors.vehicleOutline}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(${(marker.bearing ?? 90) - 90}deg)"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`;
        Object.assign(element.style, {
          backgroundColor: mapColors.vehicle,
          border: `1.5px solid ${mapColors.vehicleOutline}`,
          width: '44px',
          height: '40px',
          borderRadius: '14px',
        });
      } else if (marker.role === 'origin' && (!marker.variant || marker.variant === 'itinerary')) {
        const size = marker.compact ? ORIGIN_DOT.compactSize : ORIGIN_DOT.size;
        const border = marker.compact ? ORIGIN_DOT.compactRingWidth : ORIGIN_DOT.ringWidth;
        element.textContent = '';
        Object.assign(element.style, {
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          boxSizing: 'border-box',
          backgroundColor: ORIGIN_DOT.color,
          border: `${border}px solid ${ORIGIN_DOT.ringColor}`,
        });
      } else if (marker.variant === 'pin') {
        element.textContent = '';
        const pin = document.createElement('div');
        Object.assign(pin.style, {
          width: '22px',
          height: '22px',
          borderRadius: '50% 50% 50% 0',
          transform: 'rotate(-45deg)',
          backgroundColor: marker.color,
          border: '2px solid white',
        });
        element.appendChild(pin);
        Object.assign(element.style, { backgroundColor: 'transparent', border: '0' });
      }
      return new goongjs.Marker({
        element,
        anchor: marker.variant === 'pin' || driverPin ? 'bottom' : 'center',
        rotation:
          marker.variant === 'navigation' ||
          (marker.variant === 'vehicle' && marker.vehicleType === 'MOTORBIKE')
            ? (marker.bearing ?? 0)
            : 0,
        rotationAlignment: 'map',
      })
        .setLngLat([marker.longitude, marker.latitude])
        .addTo(map);
    });
  }, [ready, polyline, contextPolyline, accessLines, markers, routeColor]);

  const top = fitPadding?.top ?? 48,
    bottom = fitPadding?.bottom ?? 48;
  const left = fitPadding?.left ?? 48,
    right = fitPadding?.right ?? 48;
  useEffect(() => {
    const map = mapRef.current;
    const node = nodeRef.current as unknown as HTMLDivElement | null;
    if (!ready || !map || !node || cameraMode !== 'picker') return;
    const anchor = getVisibleMapAnchor(
      node.clientWidth || 400,
      node.clientHeight || height || 400,
      fitPadding ?? {},
    );
    const point = map.unproject([anchor.x, anchor.y]);
    latest.current.onCameraIdle?.({
      center: { latitude: point.lat, longitude: point.lng },
      zoom: map.getZoom(),
    });
  }, [ready, cameraMode, height, top, bottom, left, right, fitPadding]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || cameraMode === 'picker') return;
    const points = fitPoints ?? [...contextPolyline, ...polyline, ...markers];
    if (points.length > 1) {
      const lng = points.map((p) => p.longitude),
        lat = points.map((p) => p.latitude);
      map.fitBounds(
        [
          [Math.min(...lng), Math.min(...lat)],
          [Math.max(...lng), Math.max(...lat)],
        ],
        { padding: { top: top + 12, bottom: bottom + 12, left, right }, duration: 0, maxZoom },
      );
    } else map.jumpTo({ center: [center.longitude, center.latitude], zoom });
  }, [
    ready,
    cameraMode,
    polyline,
    contextPolyline,
    fitPoints,
    markers,
    center.latitude,
    center.longitude,
    zoom,
    top,
    bottom,
    left,
    right,
    maxZoom,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !cameraRequest) return;
    if (cameraRequest.bounds) {
      const [west, south, east, north] = cameraRequest.bounds;
      map.fitBounds(
        [
          [west, south],
          [east, north],
        ],
        {
          padding: { top: 36, bottom: 36, left: 36, right: 36, ...latest.current.fitPadding },
          duration: 300,
        },
      );
      return;
    }
    const node = nodeRef.current as unknown as HTMLDivElement | null;
    const mapHeight = node?.clientHeight || height || 400;
    const anchor = getVisibleMapAnchor(
      node?.clientWidth || 400,
      mapHeight,
      latest.current.fitPadding ?? {},
    );
    map.easeTo({
      center: [cameraRequest.center.longitude, cameraRequest.center.latitude],
      zoom: cameraRequest.zoom,
      offset: [0, anchor.y - mapHeight / 2],
      duration: 300,
    });
  }, [ready, cameraRequest, height]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const control of [map.dragPan, map.scrollZoom]) {
      if (props.interactive === false) control.disable();
      else control.enable();
    }
    map.resize();
  }, [props.interactive, height, ready]);

  return (
    <View
      cssInterop={false}
      ref={nodeRef}
      collapsable={false}
      style={[styles.wrapper, height != null ? { height } : styles.fill, style]}
    >
      {(!apiKey || error) && (
        <View cssInterop={false} style={styles.error}>
          <Text cssInterop={false} style={styles.message}>
            {!apiKey
              ? 'Bản đồ chưa được cấu hình. Bạn vẫn có thể nhập địa chỉ để chọn địa điểm.'
              : error}
          </Text>
          {apiKey && (
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              onPress={() => {
                setReady(false);
                setError(null);
                retry((n) => n + 1);
              }}
            >
              <Text cssInterop={false} style={styles.message}>
                Thử lại
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  wrapper: { width: '100%', overflow: 'hidden', backgroundColor: colors.surfaceMuted },
  fill: { flex: 1 },
  error: {
    ...(StyleSheet.absoluteFill as object),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    padding: 24,
  },
  message: { color: colors.textSecondary, textAlign: 'center', marginVertical: 8 },
});
