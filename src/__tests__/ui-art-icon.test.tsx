import React from 'react';
import { render } from '@testing-library/react-native';
import { ArtIcon, ART_ICON_NAMES, ART_ICON_SIZES } from '@/components/ui/art-icon';

describe('ArtIcon', () => {
  it.each(ART_ICON_NAMES)('renders the %s artwork', async (name) => {
    const ui = await render(<ArtIcon name={name} size="md" accessibilityLabel={name} />);
    expect(ui.getByLabelText(name)).toBeTruthy();
  });

  it('maps named sizes to pixel dimensions', async () => {
    const ui = await render(<ArtIcon name="car" size="xl" accessibilityLabel="car" />);
    const svg = ui.getByLabelText('car');
    expect(svg.props.width).toBe(ART_ICON_SIZES.xl);
    expect(svg.props.height).toBe(ART_ICON_SIZES.xl);
  });
});
