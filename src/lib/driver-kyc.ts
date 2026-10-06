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
  /** Driver profile is APPROVED (CCCD + GPLX approved) → may publish trips. */
  isDriverApproved: boolean;
  profileStatus: VerificationStatus;
  identity: DriverVerificationItem | null;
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

export function getDriverKycSummary(
  profile: DriverProfileData | null | undefined,
  vehicles: VehicleItem[] | null | undefined,
): DriverKycSummary {
  const identity = latestDriverDocument(profile, 'IDENTITY_CARD');
  const license = latestDriverDocument(profile, 'DRIVER_LICENSE');
  const vehicleList = vehicles ?? [];

  const identityStatus = identity?.status ?? 'NOT_SUBMITTED';
  const licenseStatus = license?.status ?? 'NOT_SUBMITTED';

  let nextStep: OnboardingStep | null = null;
  if (!profile) nextStep = 'intro';
  else if (identityStatus === 'NOT_SUBMITTED') nextStep = 'identity';
  else if (licenseStatus === 'NOT_SUBMITTED') nextStep = 'license';
  else if (vehicleList.length === 0) nextStep = 'vehicle';

  return {
    hasProfile: !!profile,
    isDriverApproved: profile?.verificationStatus === 'APPROVED',
    profileStatus: profile?.verificationStatus ?? 'NOT_SUBMITTED',
    identity,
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
      return summary.vehicles.length > 0;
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

/** Vehicle types the driver may register with this licence class (all types when unknown). */
export function getVehicleTypesForLicense(licenseClass?: string | null): VehicleType[] {
  if (!licenseClass) return ['CAR_4_SEATS', 'CAR_7_SEATS', 'MOTORBIKE'];
  if (MOTORBIKE_LICENSE_CLASSES.includes(licenseClass)) return ['MOTORBIKE'];
  if (CAR_LICENSE_CLASSES.includes(licenseClass)) return ['CAR_4_SEATS', 'CAR_7_SEATS'];
  return ['CAR_4_SEATS', 'CAR_7_SEATS', 'MOTORBIKE'];
}

/** Normalizes a plate the way it is printed: upper-case, no inner spaces. */
export function normalizePlateNumber(plate: string): string {
  return plate.trim().toUpperCase().replace(/\s+/g, '');
}
