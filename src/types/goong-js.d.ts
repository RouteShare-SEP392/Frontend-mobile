declare module '@goongmaps/goong-js' {
  class Map {
    constructor(options: Record<string, unknown>);
    on(event: string, handler: (...args: any[]) => void): void;
    off(event: string, handler: (...args: any[]) => void): void;
    addSource(id: string, source: Record<string, unknown>): void;
    addLayer(layer: Record<string, unknown>, beforeId?: string): void;
    setPaintProperty(layerId: string, name: string, value: unknown): this;
    getSource(id: string): unknown;
    fitBounds(
      bounds: [[number, number], [number, number]],
      options?: Record<string, unknown>,
    ): void;
    loaded(): boolean;
    getCanvas(): HTMLCanvasElement;
    getZoom(): number;
    getCenter(): { lat: number; lng: number };
    unproject(point: [number, number]): { lat: number; lng: number };
    getLayer(id: string): unknown;
    removeLayer(id: string): void;
    removeSource(id: string): void;
    jumpTo(options: Record<string, unknown>): void;
    easeTo(options: Record<string, unknown>): void;
    resize(): void;
    dragPan: { enable(): void; disable(): void };
    scrollZoom: { enable(): void; disable(): void };
    remove(): void;
  }

  class Marker {
    constructor(options?: Record<string, unknown>);
    setLngLat(coords: [number, number]): this;
    addTo(map: Map): this;
    remove(): void;
  }

  interface GeoJSONSource {
    setData(data: Record<string, unknown>): void;
  }

  interface MapMouseEvent {
    lngLat: { lat: number; lng: number };
  }

  const goongjs: {
    accessToken: string;
    Map: typeof Map;
    Marker: typeof Marker;
  };

  export { Map, Marker, GeoJSONSource, MapMouseEvent };
  export default goongjs;
}

declare module '@goongmaps/goong-js/dist/goong-js.css';
