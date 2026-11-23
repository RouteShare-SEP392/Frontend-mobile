import React from 'react';
import { Polygon, Polyline } from 'react-native-svg';
import { art } from '@/theme/tokens';
import { circle, poly } from './iso';

const AXLE_HEIGHT = 4.2;
const FACE = 0.35;
const RADIUS = 4.45;
const RIM_WIDTH = 4.6;

export function SteeringWheelArt() {
  return (
    <>
      <Polygon
        points={circle('y', [0, -0.55, AXLE_HEIGHT], RADIUS)}
        fill="none"
        stroke={art['green-lo']}
        strokeWidth={RIM_WIDTH}
        strokeLinejoin="round"
      />
      <Polyline
        points={poly([
          [-RADIUS, FACE, AXLE_HEIGHT],
          [0, FACE, AXLE_HEIGHT],
          [RADIUS, FACE, AXLE_HEIGHT],
        ])}
        fill="none"
        stroke={art['mono-glass']}
        strokeWidth={3.9}
        strokeLinecap="round"
      />
      <Polyline
        points={poly([
          [0, FACE, AXLE_HEIGHT],
          [0, FACE, AXLE_HEIGHT - RADIUS],
        ])}
        fill="none"
        stroke={art['mono-glass']}
        strokeWidth={3.9}
        strokeLinecap="round"
      />
      <Polygon
        points={circle('y', [0, FACE, AXLE_HEIGHT], RADIUS)}
        fill="none"
        stroke={art.green}
        strokeWidth={RIM_WIDTH}
        strokeLinejoin="round"
      />
      <Polygon points={circle('y', [0, FACE, AXLE_HEIGHT], 1.15)} fill={art['mono-right']} />
    </>
  );
}
