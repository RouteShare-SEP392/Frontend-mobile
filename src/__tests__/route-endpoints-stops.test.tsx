import React from 'react';
import { render } from '@testing-library/react-native';
import { RouteEndpoints } from '@/components/common/route-endpoints';

/** Text of every label in render order. */
function order(view: Awaited<ReturnType<typeof render>>) {
  return view.getAllByText(/./).map((node) => node.props.children as string);
}

it('draws rest stops between the pickup and the destination, in route order', async () => {
  const view = await render(
    <RouteEndpoints
      origin="FPT University"
      destination="Chợ Bến Thành"
      stops={[{ label: 'Trạm dừng A' }, { label: 'Trạm dừng B' }]}
    />,
  );
  const labels = order(view);
  expect(labels.indexOf('FPT University')).toBeLessThan(labels.indexOf('Trạm dừng A'));
  expect(labels.indexOf('Trạm dừng A')).toBeLessThan(labels.indexOf('Trạm dừng B'));
  expect(labels.indexOf('Trạm dừng B')).toBeLessThan(labels.indexOf('Chợ Bến Thành'));
  expect(view.getByLabelText('Điểm nghỉ 1: Trạm dừng A')).toBeTruthy();
});

it('collapses extra rest stops into one line so the card stays short', async () => {
  const view = await render(
    <RouteEndpoints
      origin="A"
      destination="Z"
      stops={[{ label: 'R1' }, { label: 'R2' }, { label: 'R3' }, { label: 'R4' }]}
    />,
  );
  expect(view.getByText('R1')).toBeTruthy();
  expect(view.getByText('R2')).toBeTruthy();
  expect(view.queryByText('R3')).toBeNull();
  expect(view.getByText('+2 điểm nghỉ khác')).toBeTruthy();
  const labels = order(view);
  expect(labels.indexOf('+2 điểm nghỉ khác')).toBeLessThan(labels.indexOf('Z'));
});

it('renders just the two endpoints when there are no rest stops', async () => {
  const view = await render(<RouteEndpoints origin="A" destination="Z" />);
  expect(order(view)).toEqual(['A', 'Z']);
});
