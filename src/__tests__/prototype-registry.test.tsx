import React from 'react';
import { render } from '@testing-library/react-native';
import { PROTOTYPE_SCREEN_IDS } from '@/prototype/navigation';
import { PROTOTYPE_REGISTRY } from '@/prototype/registry';
import { ProtoTabBar } from '@/prototype/kit/tab-bar';

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('dev-only UI prototype registry', () => {
  it('has exactly one entry per mobile screen in RouteShare_Screen_List.md', () => {
    const registered = Object.keys(PROTOTYPE_REGISTRY).sort();
    expect(registered).toEqual([...PROTOTYPE_SCREEN_IDS].sort());
    // 50 SRS 3.1.2 mobile screens (#1–#50) + 28 mobile supplements (B1, B2, B5–B30)
    // + the design-system, 2.5D and Uber-style icon demos.
    expect(registered).toHaveLength(81);
    const refs = Object.values(PROTOTYPE_REGISTRY).map((entry) => entry.ref);
    expect(new Set(refs).size).toBe(refs.length);
  });

  it.each(PROTOTYPE_SCREEN_IDS)('renders %s with the mock-data banner', async (id) => {
    const Screen = PROTOTYPE_REGISTRY[id].component;
    const ui = await render(<Screen />);
    expect(ui.getByText(/Dữ liệu minh họa/)).toBeTruthy();
  });
});

describe('prototype tab bar', () => {
  it('shows the five app tabs with the active one selected', async () => {
    const ui = await render(<ProtoTabBar active="messages" />);
    for (const label of ['Trang chủ', 'Chuyến đi', 'Đăng chuyến', 'Tài khoản']) {
      expect(ui.getByRole('tab', { name: label })).toBeTruthy();
    }
    const messages = ui.getByRole('tab', { name: 'Tin nhắn, 2 tin chưa đọc' });
    expect(messages.props.accessibilityState).toMatchObject({ selected: true });
  });
});
