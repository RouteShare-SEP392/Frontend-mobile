import React from 'react';
import { render } from '@testing-library/react-native';
import { UberTileIcon, UBER_TILE_NAMES } from '@/components/ui/uber-tile-icon';
import { UberGlyph, UBER_GLYPH_NAMES } from '@/components/ui/uber-glyph';

describe('UberTileIcon & UberGlyph', () => {
  it.each(UBER_TILE_NAMES)('renders UberTileIcon(%s) without crashing', async (name) => {
    const ui = await render(<UberTileIcon name={name} size={52} />);
    expect(ui.toJSON()).toBeTruthy();
  });

  it.each(UBER_GLYPH_NAMES)('renders UberGlyph(%s) without crashing', async (name) => {
    const ui = await render(<UberGlyph name={name} size={22} tone="primary" />);
    expect(ui.toJSON()).toBeTruthy();
  });
});
