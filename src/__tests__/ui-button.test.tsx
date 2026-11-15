import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Car, X, type LucideIcon } from 'lucide-react-native';
import { Button, type ButtonVariant } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Icon, ICON_SIZES } from '@/components/ui/icon';
import { map, semantic } from '@/theme/tokens';

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];

describe('Button', () => {
  it.each(VARIANTS)('renders the %s variant as an accessible button', async (variant) => {
    const ui = await render(
      <Button variant={variant} leftIcon={Car}>
        Đặt chỗ
      </Button>,
    );
    expect(ui.getByRole('button', { name: 'Đặt chỗ' })).toBeTruthy();
    expect(ui.getByText('Đặt chỗ')).toBeTruthy();
  });

  it('calls onPress when enabled', async () => {
    const onPress = jest.fn();
    const ui = await render(<Button onPress={onPress}>Gửi</Button>);
    fireEvent.press(ui.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress while loading and shows a spinner', async () => {
    const onPress = jest.fn();
    const ui = await render(
      <Button onPress={onPress} loading>
        Gửi
      </Button>,
    );
    fireEvent.press(ui.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
    expect(ui.getByTestId('button-spinner')).toBeTruthy();
    expect(ui.getByRole('button').props.accessibilityState).toMatchObject({
      busy: true,
      disabled: true,
    });
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    const ui = await render(
      <Button onPress={onPress} disabled>
        Gửi
      </Button>,
    );
    fireEvent.press(ui.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('IconButton', () => {
  it('exposes its accessibility label and ignores presses when disabled', async () => {
    const onPress = jest.fn();
    const ui = await render(
      <IconButton icon={X} accessibilityLabel="Đóng" onPress={onPress} disabled />,
    );
    fireEvent.press(ui.getByRole('button', { name: 'Đóng' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Icon', () => {
  it('maps size names and semantic / map tones to token values', async () => {
    const probe = jest.fn((_props: Record<string, unknown>) => null);
    const Probe = probe as unknown as LucideIcon;
    await render(
      <>
        <Icon icon={Probe} size="lg" tone="primary" />
        <Icon icon={Probe} size="xs" tone="map-dropoff" filled />
      </>,
    );
    expect(probe.mock.calls[0][0]).toMatchObject({
      size: ICON_SIZES.lg,
      color: semantic.primary,
      fill: 'transparent',
    });
    expect(probe.mock.calls[1][0]).toMatchObject({
      size: ICON_SIZES.xs,
      color: map.dropoff,
      fill: map.dropoff,
    });
  });
});
