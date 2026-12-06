import React from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import type { VehicleType } from '@/graphql/queries/driver.queries';
import { VEHICLE_TYPES } from '@/constants/driver-kyc';
import type { VehicleForm } from '@/hooks/use-vehicle-form';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { PhotoUploadField } from './photo-upload-field';
import { vehicleTile } from '@/lib/driver-kyc';
import { FIELD_INPUT_CLASS, FieldLabel } from './step-heading';

function Field({
  label,
  children,
  inRow = false,
}: {
  label: string;
  children: React.ReactNode;
  inRow?: boolean;
}) {
  return (
    <View className={inRow ? 'min-w-0 flex-1' : 'mb-5'}>
      <FieldLabel>{label}</FieldLabel>
      {children}
    </View>
  );
}

interface Props {
  form: VehicleForm;
  allowedTypes: VehicleType[];
  licenseHint?: string;
}

export function VehicleFormFields({ form, allowedTypes, licenseHint }: Props) {
  const types = VEHICLE_TYPES.filter((t) => allowedTypes.includes(t.id));

  return (
    <View>
      {!form.isDocumentOnly && (
        <>
          <View className="flex-row mb-3">
            {types.map((type, i) => {
              const tileName = vehicleTile(type.id);
              const isSelected = form.vehicleType === type.id;
              return (
                <Pressable
                  key={type.id}
                  onPress={() => form.selectType(type.id)}
                  className={`flex-1 py-3 px-2 rounded-2xl items-center border ${
                    i < types.length - 1 ? 'mr-2' : ''
                  } ${isSelected ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                >
                  <UberTileIcon name={tileName} size={56} />
                  <Text
                    className={`text-sm font-semibold mt-1.5 text-center ${
                      isSelected ? 'text-primary' : 'text-ink'
                    }`}
                  >
                    {type.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {licenseHint && <Text className="text-xs text-muted mb-3">{licenseHint}</Text>}

          <Text className="text-base font-bold text-ink mt-3 mb-3">Thông tin xe</Text>
          <View className="mb-4 flex-row gap-3">
            <Field inRow label="Hãng xe *">
              <TextInput
                value={form.make}
                onChangeText={form.setMake}
                placeholder="VD: Toyota"
                className={FIELD_INPUT_CLASS}
              />
            </Field>
            <Field inRow label="Dòng xe *">
              <TextInput
                value={form.model}
                onChangeText={form.setModel}
                placeholder="VD: Vios"
                className={FIELD_INPUT_CLASS}
              />
            </Field>
          </View>
          <View className="mb-4 flex-row gap-3">
            <Field inRow label="Biển số xe *">
              <TextInput
                value={form.plateNumber}
                onChangeText={form.setPlateNumber}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="VD: 51G-123.45"
                className={FIELD_INPUT_CLASS}
              />
            </Field>
            <Field inRow label="Tổng số chỗ *">
              <TextInput
                value={form.seatCapacity}
                onChangeText={form.setSeatCapacity}
                editable={form.vehicleType !== 'MOTORBIKE'}
                keyboardType="number-pad"
                maxLength={1}
                placeholder="VD: 5"
                className={FIELD_INPUT_CLASS}
              />
            </Field>
          </View>
          <View className="mb-4 flex-row gap-3">
            <Field inRow label="Màu xe *">
              <TextInput
                value={form.color}
                onChangeText={form.setColor}
                placeholder="VD: Trắng"
                className={FIELD_INPUT_CLASS}
              />
            </Field>
            <Field inRow label="Năm sản xuất">
              <TextInput
                value={form.year}
                onChangeText={form.setYear}
                keyboardType="number-pad"
                maxLength={4}
                placeholder="VD: 2022"
                className={FIELD_INPUT_CLASS}
              />
            </Field>
          </View>
          <View className="mb-6">
            <PhotoUploadField
              label="Ảnh xe thực tế (tuỳ chọn)"
              uri={form.photoUrl}
              onPress={form.uploadPhoto}
              disabled={form.isUploading}
              height={140}
            />
          </View>
        </>
      )}

      <Text className="text-base font-bold text-ink mb-3">Giấy đăng ký xe (cà-vẹt)</Text>
      <Field label="Số đăng ký xe (Cà-vẹt) *">
        <TextInput
          value={form.registrationNumber}
          onChangeText={form.setRegistrationNumber}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="Số trên giấy đăng ký xe"
          className={FIELD_INPUT_CLASS}
        />
      </Field>
      <View className="flex-row gap-3">
        <View className="min-w-0 flex-1">
          <PhotoUploadField
            card
            label="Cà-vẹt mặt trước *"
            uri={form.registrationFrontUrl}
            onPress={form.uploadRegistrationFront}
            disabled={form.isUploading}
          />
        </View>
        <View className="min-w-0 flex-1">
          <PhotoUploadField
            card
            label="Cà-vẹt mặt sau"
            uri={form.registrationBackUrl}
            onPress={form.uploadRegistrationBack}
            disabled={form.isUploading}
          />
        </View>
      </View>
    </View>
  );
}
