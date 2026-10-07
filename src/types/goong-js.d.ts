declare module '@goongmaps/goong-js' {
  class Map {
    constructor(options: Record<string, unknown>);
    on(event: string, handler: (...args: any[]) => void): void;
    off(event: string, handler: (...args: any[]) => void): void;
    addSource(id: string, source: Record<string, unknown>): void;
    addLayer(layer: Record<string, unknown>): void;
    getSource(id: string): unknown;
    fitBounds(
      bounds: [[number, number], [number, number]],
      options?: Record<string, unknown>,
    ): void;
    loaded(): boolean;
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
