import React from 'react';
import { Marker } from 'react-map-gl/mapbox';
import { VIETNAM_TERRITORY_ISLANDS } from '@/constants/map-locations';
import { mapColors } from '@/theme/colors';

/** Nhãn Hoàng Sa / Trường Sa trên bản đồ web */
export function VietnamTerritoryMarkers() {
  return (
    <>
      {VIETNAM_TERRITORY_ISLANDS.map((island) => (
        <Marker
          key={island.id}
          longitude={island.longitude}
          latitude={island.latitude}
          anchor="center"
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(255,255,255,0.94)',
              border: `1px solid ${mapColors.territory}`,
              borderRadius: 6,
              padding: '3px 6px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                background: mapColors.territory,
                marginRight: 4,
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: 10, fontWeight: 700, color: mapColors.territoryText }}>
              {island.shortLabel}
            </span>
          </div>
        </Marker>
      ))}
    </>
  );
}
