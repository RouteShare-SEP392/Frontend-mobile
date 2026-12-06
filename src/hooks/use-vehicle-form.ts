import { useState } from 'react';
import { Alert } from 'react-native';
import { useMutation } from '@apollo/client/react';
import { CREATE_VEHICLE, SUBMIT_VEHICLE_VERIFICATION } from '@/graphql/mutations/driver.mutations';
import type { VehicleType, VehicleVerificationItem } from '@/graphql/queries/driver.queries';
import { DEFAULT_COMFORT_FEATURES, VEHICLE_TYPES } from '@/constants/driver-kyc';
import { normalizePlateNumber } from '@/lib/driver-kyc';
import { useAzureUpload } from '@/hooks/use-azure-upload';
import { toStorageSubmitKey } from '@/utils/storage-key';
import { DRIVER_KYC_REFETCH_QUERIES } from '@/hooks/use-driver-kyc';

interface Options {
  /** Types allowed by the driver's licence class; the first one is preselected. */
  allowedTypes: VehicleType[];
  /**
   * Resubmitting the registration paper of an existing vehicle — the vehicle
   * fields are hidden and only `submitVehicleVerification` is called.
   */
  existingVehicleId?: string;
  /**
   * Latest registration paper already submitted for `existingVehicleId`. Its number is
   * pre-filled; its photos too unless it was rejected (same rule as CCCD/GPLX).
   */
  previousRegistration?: VehicleVerificationItem | null;
}

/** Step ④ and the standalone "Thêm phương tiện" screen. */
export function useVehicleForm({ allowedTypes, existingVehicleId, previousRegistration }: Options) {
  const firstType = VEHICLE_TYPES.find((t) => allowedTypes.includes(t.id)) ?? VEHICLE_TYPES[0];

  const [selection, setSelection] = useState<{ type: VehicleType; seats: string } | null>(null);
  const currentSelection = selection && allowedTypes.includes(selection.type) ? selection : null;
  const vehicleType = currentSelection?.type ?? firstType.id;
  const seatCapacity = currentSelection?.seats ?? String(firstType.defaultSeats);
  const setSeatCapacity = (seats: string) => setSelection({ type: vehicleType, seats });
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [color, setColor] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [comforts, setComforts] = useState<string[]>(DEFAULT_COMFORT_FEATURES);
  const [photoUrl, setPhotoUrl] = useState('');

  const previous = existingVehicleId ? (previousRegistration ?? null) : null;
  const keepPreviousPhotos = !!previous && previous.status !== 'REJECTED';
  const [registrationNumber, setRegistrationNumber] = useState(previous?.documentNumber ?? '');
  const [registrationFrontUrl, setRegistrationFrontUrl] = useState(
    keepPreviousPhotos ? (previous?.frontPhotoUrl ?? '') : '',
  );
  const [registrationBackUrl, setRegistrationBackUrl] = useState(
    keepPreviousPhotos ? (previous?.backPhotoUrl ?? '') : '',
  );
  /** Nothing edited on an already-submitted paper: there is nothing new to send for review. */
  const registrationUnchanged =
    keepPreviousPhotos &&
    registrationNumber.trim() === (previous?.documentNumber ?? '') &&
    registrationFrontUrl === (previous?.frontPhotoUrl ?? '') &&
    registrationBackUrl === (previous?.backPhotoUrl ?? '');

  const { isUploading, uploadProgress, selectAndUpload } = useAzureUpload();
  const [createVehicle, { loading: creating }] = useMutation<{ createVehicle: { id: string } }>(
    CREATE_VEHICLE,
    { refetchQueries: ['GetMyVehicles'] },
  );
  const [submitVehicleVerification, { loading: verifying }] = useMutation(
    SUBMIT_VEHICLE_VERIFICATION,
    { refetchQueries: DRIVER_KYC_REFETCH_QUERIES, awaitRefetchQueries: true },
  );

  // Vehicle already created by an earlier attempt whose registration upload failed —
  // retrying must not create it twice (the plate is unique).
  const [createdVehicleId, setCreatedVehicleId] = useState<string | null>(null);

  const selectType = (type: VehicleType) => {
    if (!allowedTypes.includes(type) || createdVehicleId) return;
    const option = VEHICLE_TYPES.find((t) => t.id === type);
    if (option) setSelection({ type, seats: String(option.defaultSeats) });
  };

  const toggleComfort = (feature: string) =>
    setComforts((current) =>
      current.includes(feature) ? current.filter((f) => f !== feature) : [...current, feature],
    );

  const uploadPhoto = async () => {
    const res = await selectAndUpload('VEHICLE_PHOTO', 'Ảnh chụp xe');
    if (res) setPhotoUrl(res.fileUrl);
  };
  const uploadRegistrationFront = async () => {
    const res = await selectAndUpload('VEHICLE_REGISTRATION', 'Ảnh mặt trước cà-vẹt');
    if (res) setRegistrationFrontUrl(res.fileUrl);
  };
  const uploadRegistrationBack = async () => {
    const res = await selectAndUpload('VEHICLE_REGISTRATION', 'Ảnh mặt sau cà-vẹt');
    if (res) setRegistrationBackUrl(res.fileUrl);
  };

  const validateVehicle = (): boolean => {
    if (!allowedTypes.includes(vehicleType)) {
      Alert.alert(
        'Loại xe chưa phù hợp',
        'Hãy chọn loại xe phù hợp với giấy phép lái xe đã được duyệt.',
      );
      return false;
    }
    const option = VEHICLE_TYPES.find((t) => t.id === vehicleType);
    const seats = Number(seatCapacity);
    const currentYear = new Date().getFullYear();

    if (!make.trim() || !model.trim() || !color.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập hãng xe, dòng xe và màu xe.');
      return false;
    }
    if (normalizePlateNumber(plateNumber).length < 6) {
      Alert.alert('Biển số chưa đúng', 'Vui lòng nhập đầy đủ biển số xe (VD: 51G-123.45).');
      return false;
    }
    if (
      option &&
      (!Number.isInteger(seats) || seats < option.minSeats || seats > option.maxSeats)
    ) {
      Alert.alert(
        'Số chỗ chưa đúng',
        `${option.label} có từ ${option.minSeats} đến ${option.maxSeats} chỗ (tính cả tài xế).`,
      );
      return false;
    }
    if (year && (!/^\d{4}$/.test(year) || Number(year) < 1990 || Number(year) > currentYear + 1)) {
      Alert.alert('Năm sản xuất chưa đúng', `Năm sản xuất từ 1990 đến ${currentYear + 1}.`);
      return false;
    }
    return true;
  };

  /** Resolves the vehicle id once its registration paper is sent for review. */
  const submit = async (): Promise<string | null> => {
    if (!existingVehicleId && !createdVehicleId && !validateVehicle()) return null;
    if (!registrationNumber.trim() || !registrationFrontUrl) {
      Alert.alert('Thiếu cà-vẹt', 'Vui lòng nhập số cà-vẹt và tải ảnh mặt trước cà-vẹt xe.');
      return null;
    }

    try {
      let vehicleId = existingVehicleId ?? createdVehicleId;
      if (!vehicleId) {
        const { data } = await createVehicle({
          variables: {
            input: {
              vehicleType,
              seatCapacity: Number(seatCapacity),
              make: make.trim(),
              model: model.trim(),
              year: year ? Number(year) : undefined,
              color: color.trim(),
              plateNumber: normalizePlateNumber(plateNumber),
              comfortFeatures: comforts,
              photoUrl: toStorageSubmitKey(photoUrl),
            },
          },
        });
        vehicleId = data?.createVehicle?.id ?? null;
        if (!vehicleId) throw new Error('Không nhận được thông tin phương tiện sau khi tạo.');
        setCreatedVehicleId(vehicleId);
      }

      await submitVehicleVerification({
        variables: {
          input: {
            vehicleId,
            documentType: 'VEHICLE_REGISTRATION',
            documentNumber: registrationNumber.trim(),
            frontPhotoUrl: toStorageSubmitKey(registrationFrontUrl)!,
            backPhotoUrl: toStorageSubmitKey(registrationBackUrl),
          },
        },
      });
      return vehicleId;
    } catch {
      Alert.alert(
        'Không thể đăng ký xe',
        'Kiểm tra lại thông tin xe và trạng thái giấy phép lái xe rồi thử lại.',
      );
      return null;
    }
  };

  return {
    isDocumentOnly: !!existingVehicleId,
    registrationUnchanged,
    vehicleType,
    selectType,
    seatCapacity,
    setSeatCapacity,
    make,
    setMake,
    model,
    setModel,
    year,
    setYear,
    color,
    setColor,
    plateNumber,
    setPlateNumber,
    comforts,
    toggleComfort,
    photoUrl,
    uploadPhoto,
    registrationNumber,
    setRegistrationNumber,
    registrationFrontUrl,
    registrationBackUrl,
    uploadRegistrationFront,
    uploadRegistrationBack,
    isUploading,
    uploadProgress,
    submitting: creating || verifying,
    submit,
  };
}

export type VehicleForm = ReturnType<typeof useVehicleForm>;
