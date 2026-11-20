import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import DriverDocumentScreen from '../../app/driver-document';
import { documentAttention, documentSubtitle } from '@/lib/driver-document';
import type { DriverVerificationItem } from '@/graphql/queries/driver.queries';

const mockPush = jest.fn();
let mockParams: Record<string, string> = {};
let mockSummary: { identity: DriverVerificationItem | null; licenses: DriverVerificationItem[] };

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
  useLocalSearchParams: () => mockParams,
}));
jest.mock('@/hooks/use-driver-kyc', () => ({
  useDriverKyc: () => ({ summary: mockSummary, initialLoading: false }),
}));
jest.mock('@/components/ui/uber-tile-icon', () => ({ UberTileIcon: () => null }));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return {
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

function doc(
  type: DriverVerificationItem['type'],
  status: DriverVerificationItem['status'],
  extra: Partial<DriverVerificationItem> = {},
): DriverVerificationItem {
  return {
    id: `${type}-1`,
    type,
    documentNumber: '001234567890',
    licenseClass: type === 'DRIVER_LICENSE' ? 'B2' : null,
    frontPhotoUrl: 'https://example.com/front.jpg',
    backPhotoUrl: 'https://example.com/back.jpg',
    status,
    createdAt: '2026-10-01T00:00:00Z',
    ...extra,
  };
}

const NOW = Date.parse('2026-11-15T00:00:00Z');

describe('documentAttention / documentSubtitle', () => {
  it('flags only what needs attention', () => {
    expect(documentAttention(null, NOW)).toBe('NOT_SUBMITTED');
    expect(documentAttention(doc('IDENTITY_CARD', 'PENDING'), NOW)).toBe('PENDING');
    expect(documentAttention(doc('IDENTITY_CARD', 'REJECTED'), NOW)).toBe('REJECTED');
    expect(documentAttention(doc('IDENTITY_CARD', 'APPROVED'), NOW)).toBeNull();
    expect(
      documentAttention(
        doc('DRIVER_LICENSE', 'APPROVED', { expiresAt: '2026-12-01T00:00:00Z' }),
        NOW,
      ),
    ).toBe('EXPIRING');
    expect(
      documentAttention(
        doc('DRIVER_LICENSE', 'APPROVED', { expiresAt: '2026-11-01T00:00:00Z' }),
        NOW,
      ),
    ).toBe('EXPIRED');
    expect(
      documentAttention(
        doc('DRIVER_LICENSE', 'APPROVED', { expiresAt: '2030-12-01T00:00:00Z' }),
        NOW,
      ),
    ).toBeNull();
  });

  it('uses the expiry for a licence when known, otherwise the masked number', () => {
    expect(documentSubtitle(doc('IDENTITY_CARD', 'APPROVED'))).toBe('•••• 7890');
    expect(documentSubtitle(doc('DRIVER_LICENSE', 'APPROVED'))).toBe('•••• 7890');
    expect(
      documentSubtitle(doc('DRIVER_LICENSE', 'APPROVED', { expiresAt: '2030-12-15T00:00:00Z' })),
    ).toBe('Hết hạn Th12 2030');
  });
});

describe('DriverDocumentScreen', () => {
  beforeEach(() => {
    mockPush.mockReset();
    jest.restoreAllMocks();
  });

  it('shows the full number and opens the update step after confirming', async () => {
    mockParams = { type: 'license', id: 'DRIVER_LICENSE-1', licenseClass: 'B2' };
    mockSummary = { identity: null, licenses: [doc('DRIVER_LICENSE', 'APPROVED')] };
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      buttons?.find((b) => b.text === 'Cập nhật')?.onPress?.();
    });
    const view = await render(<DriverDocumentScreen />);

    expect(view.getByText('001234567890')).toBeTruthy();
    expect(view.getAllByText('Chưa cập nhật')).toHaveLength(2); // issue and expiry dates
    await fireEvent.press(view.getByText('Cập nhật GPLX'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/driver-onboarding',
      params: { step: 'license', licenseId: 'DRIVER_LICENSE-1', mode: 'update' },
    });
  });

  it('offers "Nộp lại" with the rejection reason for a rejected CCCD', async () => {
    mockParams = { type: 'identity' };
    mockSummary = {
      identity: doc('IDENTITY_CARD', 'REJECTED', { rejectReason: 'Ảnh bị mờ' }),
      licenses: [],
    };
    const view = await render(<DriverDocumentScreen />);
    expect(view.getByText('Ảnh bị mờ')).toBeTruthy();
    expect(view.queryByText('Ngày cấp')).toBeNull();
    expect(view.queryByText('Hạn dùng')).toBeNull();
    await fireEvent.press(view.getByText('Nộp lại CCCD'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/driver-onboarding',
      params: { step: 'identity' },
    });
  });
});
