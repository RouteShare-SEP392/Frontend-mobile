import type {
  DriverDocumentType,
  DriverProfileData,
  DriverVerificationItem,
  VehicleItem,
  VehicleType,
  VerificationStatus,
} from '@/graphql/queries/driver.queries';
import { CAR_LICENSE_CLASSES, MOTORBIKE_LICENSE_CLASSES } from '@/constants/driver-kyc';

/** Steps of the "Trở thành tài xế" wizard, in order. */
export type OnboardingStep = 'intro' | 'profile' | 'identity' | 'license' | 'vehicle' | 'done';

export const WIZARD_STEPS: OnboardingStep[] = ['profile', 'identity', 'license', 'vehicle'];

export interface DriverKycSummary {
  hasProfile: boolean;
  /** Driver profile is APPROVED (CCCD + ít nhất 1 GPLX approved) → may publish trips. */
  isDriverApproved: boolean;
  profileStatus: VerificationStatus;
  identity: DriverVerificationItem | null;
  /** Danh sách tất cả các bằng lái (mỗi hạng bằng lấy bản nộp mới nhất) */
  licenses: DriverVerificationItem[];
  /** Bằng lái chính / mới nhất (giữ để tương thích ngược) */
  license: DriverVerificationItem | null;
  identityStatus: VerificationStatus;
  licenseStatus: VerificationStatus;
  vehicles: VehicleItem[];
  hasApprovedVehicle: boolean;
  /** First step still waiting for input, or null when everything is submitted. */
  nextStep: OnboardingStep | null;
}

/**
 * Every resubmission creates a new verification row and the API returns them
 * unordered — the newest one is the one that counts.
 */
export function latestVerification<T extends { createdAt?: string }>(items: T[]): T | null {
  if (items.length === 0) return null;
  return items.reduce((latest, item) =>
    (item.createdAt ?? '') > (latest.createdAt ?? '') ? item : latest,
  );
}

export function latestDriverDocument(
  profile: DriverProfileData | null | undefined,
  type: DriverDocumentType,
): DriverVerificationItem | null {
  return latestVerification((profile?.verifications ?? []).filter((v) => v.type === type));
}

/**
 * Lấy danh sách các bằng lái của tài xế (mỗi hạng bằng chỉ lấy bản nộp mới nhất).
 */
export function getDriverLicenses(
  profile: DriverProfileData | null | undefined,
): DriverVerificationItem[] {
  const all = (profile?.verifications ?? []).filter((v) => v.type === 'DRIVER_LICENSE');
  if (all.length === 0) return [];

  const byClass = new Map<string, DriverVerificationItem>();
  for (const item of all) {
    const key = item.licenseClass || item.id;
    const existing = byClass.get(key);
    if (!existing || (item.createdAt ?? '') > (existing.createdAt ?? '')) {
      byClass.set(key, item);
    }
  }

  return Array.from(byClass.values()).sort((a, b) => {
    if (a.status === 'APPROVED' && b.status !== 'APPROVED') return -1;
    if (b.status === 'APPROVED' && a.status !== 'APPROVED') return 1;
    return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
  });
}

export function getDriverKycSummary(
  profile: DriverProfileData | null | undefined,
  vehicles: VehicleItem[] | null | undefined,
): DriverKycSummary {
  const identity = latestDriverDocument(profile, 'IDENTITY_CARD');
  const licenses = getDriverLicenses(profile);
  const license = licenses[0] ?? latestDriverDocument(profile, 'DRIVER_LICENSE');
  const vehicleList = vehicles ?? [];

  const identityStatus = identity?.status ?? 'NOT_SUBMITTED';

  let licenseStatus: VerificationStatus = 'NOT_SUBMITTED';
  if (licenses.some((l) => l.status === 'APPROVED')) {
    licenseStatus = 'APPROVED';
  } else if (licenses.some((l) => l.status === 'PENDING')) {
    licenseStatus = 'PENDING';
  } else if (licenses.some((l) => l.status === 'REJECTED')) {
    licenseStatus = 'REJECTED';
  }

  let nextStep: OnboardingStep | null = null;
  if (!profile) nextStep = 'intro';
  else if (identityStatus === 'NOT_SUBMITTED') nextStep = 'identity';
  else if (licenseStatus === 'NOT_SUBMITTED') nextStep = 'license';
  else if (!vehicleList.some((v) => v.verificationStatus !== 'NOT_SUBMITTED')) nextStep = 'vehicle';

  return {
    hasProfile: !!profile,
    isDriverApproved: profile?.verificationStatus === 'APPROVED',
    profileStatus: profile?.verificationStatus ?? 'NOT_SUBMITTED',
    identity,
    licenses,
    license,
    identityStatus,
    licenseStatus,
    vehicles: vehicleList,
    hasApprovedVehicle: vehicleList.some((v) => v.verificationStatus === 'APPROVED'),
    nextStep,
  };
}

/** A step is "done" for wizard navigation once it is waiting for review or approved. */
export function isStepSubmitted(step: OnboardingStep, summary: DriverKycSummary): boolean {
  switch (step) {
    case 'profile':
      return summary.hasProfile;
    case 'identity':
      return summary.identityStatus === 'PENDING' || summary.identityStatus === 'APPROVED';
    case 'license':
      return summary.licenseStatus === 'PENDING' || summary.licenseStatus === 'APPROVED';
    case 'vehicle':
      return summary.vehicles.some((v) => v.verificationStatus !== 'NOT_SUBMITTED');
    default:
      return false;
  }
}

/** Next wizard step after `current`, skipping the ones already submitted. */
export function getStepAfter(current: OnboardingStep, summary: DriverKycSummary): OnboardingStep {
  const index = WIZARD_STEPS.indexOf(current);
  for (const step of WIZARD_STEPS.slice(index + 1)) {
    if (!isStepSubmitted(step, summary)) return step;
  }
  return 'done';
}

/** Vehicle types allowed based on all driver licenses combined. */
export function getVehicleTypesForLicenses(
  licensesOrClasses?: (DriverVerificationItem | string | null | undefined)[],
): VehicleType[] {
  if (!licensesOrClasses || licensesOrClasses.length === 0) {
    return ['CAR_4_SEATS', 'CAR_7_SEATS', 'MOTORBIKE'];
  }

  const classes: string[] = licensesOrClasses
    .map((item) => (typeof item === 'string' ? item : item?.licenseClass))
    .filter((c): c is string => Boolean(c));

  if (classes.length === 0) {
    return ['CAR_4_SEATS', 'CAR_7_SEATS', 'MOTORBIKE'];
  }

  const allowed = new Set<VehicleType>();
  for (const cls of classes) {
    if (MOTORBIKE_LICENSE_CLASSES.includes(cls)) {
      allowed.add('MOTORBIKE');
    }
    if (CAR_LICENSE_CLASSES.includes(cls)) {
      allowed.add('CAR_4_SEATS');
      allowed.add('CAR_7_SEATS');
    }
  }

  return allowed.size > 0 ? Array.from(allowed) : ['CAR_4_SEATS', 'CAR_7_SEATS', 'MOTORBIKE'];
}

/** Vehicle types the driver may register with this licence class (all types when unknown). */
export function getVehicleTypesForLicense(licenseClass?: string | null): VehicleType[] {
  return getVehicleTypesForLicenses(licenseClass ? [licenseClass] : []);
}

/** Normalizes a plate the way it is printed: upper-case, no inner spaces. */
export function normalizePlateNumber(plate: string): string {
  return plate.trim().toUpperCase().replace(/\s+/g, '');
}

/** 3D tile for a vehicle type: sedan for 4-5 seats, MPV for 7 seats, scooter for motorbikes. */
export function vehicleTile(
  type: VehicleType | string | null | undefined,
): 'car' | 'car7' | 'bike' {
  if (type === 'MOTORBIKE') return 'bike';
  if (type === 'CAR_7_SEATS') return 'car7';
  return 'car';
}

export type ChecklistKey = 'profile' | 'identity' | 'license' | 'vehicle';
export type ChecklistStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'DONE';
export interface ChecklistItem {
  key: ChecklistKey;
  title: string;
  status: ChecklistStatus;
}

function aggregateVehicleStatus(vehicles: VehicleItem[]): VerificationStatus {
  if (vehicles.some((v) => v.verificationStatus === 'APPROVED')) return 'APPROVED';
  if (vehicles.some((v) => v.verificationStatus === 'PENDING')) return 'PENDING';
  if (vehicles.some((v) => v.verificationStatus === 'REJECTED')) return 'REJECTED';
  return 'NOT_SUBMITTED';
}

/** Needs the driver to do something (fill in, submit or resubmit). */
export const checklistNeedsAction = (status: ChecklistStatus) =>
  status === 'NOT_SUBMITTED' || status === 'REJECTED';

/**
 * The four parts of driver registration, in order, with where each one stands. Drives the
 * registration checklist (progress, status pills and the "continue" button).
 */
export function registrationChecklist(summary: DriverKycSummary) {
  const items: ChecklistItem[] = [
    {
      key: 'profile',
      title: 'Thông tin tài xế',
      status: summary.hasProfile ? 'DONE' : 'NOT_SUBMITTED',
    },
    { key: 'identity', title: 'Căn cước công dân', status: summary.identityStatus },
    { key: 'license', title: 'Giấy phép lái xe', status: summary.licenseStatus },
    {
      key: 'vehicle',
      title: 'Phương tiện & cà-vẹt',
      status: aggregateVehicleStatus(summary.vehicles),
    },
  ];
  const submitted = items.filter((item) => !checklistNeedsAction(item.status)).length;
  const next = items.find((item) => checklistNeedsAction(item.status)) ?? null;
  return {
    items,
    submitted,
    total: items.length,
    next,
    /** Everything is in; at least one part still waits for review. */
    underReview: !next && items.some((item) => item.status === 'PENDING'),
  };
}
