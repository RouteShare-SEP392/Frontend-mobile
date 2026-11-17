import {
  getDriverKycSummary,
  getStepAfter,
  isStepSubmitted,
  getVehicleTypesForLicense,
  getVehicleTypesForLicenses,
  latestVerification,
  normalizePlateNumber,
  vehicleTile,
} from '@/lib/driver-kyc';
import type {
  DriverProfileData,
  DriverVerificationItem,
  VehicleItem,
} from '@/graphql/queries/driver.queries';

function doc(
  type: DriverVerificationItem['type'],
  status: DriverVerificationItem['status'],
  createdAt: string,
): DriverVerificationItem {
  return {
    id: `${type}-${createdAt}`,
    type,
    documentNumber: '001234567890',
    frontPhotoUrl: 'https://example.com/front.jpg',
    status,
    createdAt,
  };
}

function profile(verifications: DriverVerificationItem[] = []): DriverProfileData {
  return { id: 'p1', experienceYears: 3, verificationStatus: 'PENDING', verifications };
}

const vehicle = { id: 'v1', verificationStatus: 'PENDING' } as VehicleItem;

describe('latestVerification', () => {
  it('picks the most recently created item', () => {
    const items = [
      doc('IDENTITY_CARD', 'REJECTED', '2026-10-01T00:00:00Z'),
      doc('IDENTITY_CARD', 'PENDING', '2026-10-03T00:00:00Z'),
      doc('IDENTITY_CARD', 'REJECTED', '2026-10-02T00:00:00Z'),
    ];
    expect(latestVerification(items)?.status).toBe('PENDING');
  });

  it('returns null for an empty list', () => {
    expect(latestVerification([])).toBeNull();
  });
});

describe('getDriverKycSummary — nextStep', () => {
  it('starts at the intro when there is no profile', () => {
    expect(getDriverKycSummary(null, []).nextStep).toBe('intro');
  });

  it('asks for CCCD, then GPLX, then a vehicle', () => {
    expect(getDriverKycSummary(profile(), []).nextStep).toBe('identity');

    const withId = profile([doc('IDENTITY_CARD', 'PENDING', '2026-10-01T00:00:00Z')]);
    expect(getDriverKycSummary(withId, []).nextStep).toBe('license');

    const withBoth = profile([
      doc('IDENTITY_CARD', 'PENDING', '2026-10-01T00:00:00Z'),
      doc('DRIVER_LICENSE', 'PENDING', '2026-10-01T00:00:00Z'),
    ]);
    expect(getDriverKycSummary(withBoth, []).nextStep).toBe('vehicle');
    expect(getDriverKycSummary(withBoth, [vehicle]).nextStep).toBeNull();
  });

  it('does not send rejected documents back into the wizard automatically', () => {
    const rejected = profile([
      doc('IDENTITY_CARD', 'REJECTED', '2026-10-01T00:00:00Z'),
      doc('DRIVER_LICENSE', 'PENDING', '2026-10-01T00:00:00Z'),
    ]);
    const summary = getDriverKycSummary(rejected, [vehicle]);
    expect(summary.nextStep).toBeNull();
    expect(summary.identityStatus).toBe('REJECTED');
  });
});

describe('getStepAfter', () => {
  it('resumes registration for a vehicle created before its document submission failed', () => {
    const summary = getDriverKycSummary(
      profile([
        doc('IDENTITY_CARD', 'PENDING', '2026-10-01T00:00:00Z'),
        doc('DRIVER_LICENSE', 'PENDING', '2026-10-01T00:00:00Z'),
      ]),
      [{ ...vehicle, verificationStatus: 'NOT_SUBMITTED' }],
    );
    expect(summary.nextStep).toBe('vehicle');
    expect(isStepSubmitted('vehicle', summary)).toBe(false);
    expect(getStepAfter('license', summary)).toBe('vehicle');
  });

  it('keeps submitted and rejected vehicles on the status screen', () => {
    for (const status of ['PENDING', 'APPROVED', 'REJECTED'] as const) {
      const summary = getDriverKycSummary(
        profile([
          doc('IDENTITY_CARD', 'APPROVED', '2026-10-01T00:00:00Z'),
          doc('DRIVER_LICENSE', 'APPROVED', '2026-10-01T00:00:00Z'),
        ]),
        [{ ...vehicle, verificationStatus: status }],
      );
      expect(summary.nextStep).toBeNull();
      expect(isStepSubmitted('vehicle', summary)).toBe(true);
    }
  });

  it('skips steps that are already submitted', () => {
    const summary = getDriverKycSummary(
      profile([doc('DRIVER_LICENSE', 'APPROVED', '2026-10-01T00:00:00Z')]),
      [],
    );
    expect(getStepAfter('identity', summary)).toBe('vehicle');
  });

  it('finishes after the vehicle step', () => {
    expect(getStepAfter('vehicle', getDriverKycSummary(profile(), []))).toBe('done');
  });
});

describe('getVehicleTypesForLicense', () => {
  it('limits motorbike licences to motorbikes', () => {
    expect(getVehicleTypesForLicense('A1')).toEqual(['MOTORBIKE']);
  });

  it('limits car licences to cars', () => {
    expect(getVehicleTypesForLicense('B2')).toEqual(['CAR_4_SEATS', 'CAR_7_SEATS']);
  });

  it('allows every type when the licence is unknown', () => {
    expect(getVehicleTypesForLicense(null)).toHaveLength(3);
  });
});

describe('getVehicleTypesForLicenses (đa bằng lái)', () => {
  it('allows both motorbikes and cars when driver holds A1 and B2', () => {
    const types = getVehicleTypesForLicenses(['A1', 'B2']);
    expect(types).toContain('MOTORBIKE');
    expect(types).toContain('CAR_4_SEATS');
    expect(types).toContain('CAR_7_SEATS');
  });
});

describe('normalizePlateNumber', () => {
  it('upper-cases and strips spaces', () => {
    expect(normalizePlateNumber(' 51g 123.45 ')).toBe('51G123.45');
  });
});

describe('vehicleTile', () => {
  it('uses a different 3D icon for 4-5 seat cars, 7 seat cars and motorbikes', () => {
    expect(vehicleTile('CAR_4_SEATS')).toBe('car');
    expect(vehicleTile('CAR_7_SEATS')).toBe('car7');
    expect(vehicleTile('MOTORBIKE')).toBe('bike');
    expect(vehicleTile(undefined)).toBe('car');
  });
});
