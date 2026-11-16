import React from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import type { VehicleType } from '@/graphql/queries/driver.queries';
import { VEHICLE_TYPES } from '@/constants/driver-kyc';
import type { VehicleForm } from '@/hooks/use-vehicle-form';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { PhotoUploadField } from './photo-upload-field';
import { vehicleTile } from '@/lib/driver-kyc';

const INPUT_CLASS = 'bg-canvas border border-border rounded-xl px-4 py-3 text-sm text-ink';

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
                  <UberTileIcon name={tileName} size={36} />
                  <Text
                    className={`text-xs font-bold mt-1.5 text-center ${
                      isSelected ? 'text-primary' : 'text-ink'
                    }`}
                  >
                    {type.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {licenseHint && <Text className="text-[11px] text-muted ml-1 mb-3">{licenseHint}</Text>}

          <View className="bg-surface rounded-2xl p-4 border border-border mb-4">
            <View className="flex-row mb-3">
              <View className="flex-1 mr-2">
                <Text className="text-xs font-bold text-ink mb-1">Hãng xe *</Text>
                <TextInput
                  value={form.make}
                  onChangeText={form.setMake}
                  placeholder="VD: Toyota, Honda"
                  className={INPUT_CLASS}
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1">Dòng xe *</Text>
                <TextInput
                  value={form.model}
                  onChangeText={form.setModel}
                  placeholder="VD: Vios, City"
                  className={INPUT_CLASS}
                />
              </View>
            </View>

            <View className="flex-row mb-3">
              <View className="flex-1 mr-2">
                <Text className="text-xs font-bold text-ink mb-1">Biển số xe *</Text>
                <TextInput
                  value={form.plateNumber}
                  onChangeText={form.setPlateNumber}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  placeholder="VD: 51G-123.45"
                  className={INPUT_CLASS}
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1">Tổng số chỗ *</Text>
                <TextInput
                  value={form.seatCapacity}
                  onChangeText={form.setSeatCapacity}
                  keyboardType="number-pad"
                  maxLength={1}
                  placeholder="VD: 5"
                  className={INPUT_CLASS}
                />
              </View>
            </View>

            <View className="flex-row mb-3">
              <View className="flex-1 mr-2">
                <Text className="text-xs font-bold text-ink mb-1">Màu xe *</Text>
                <TextInput
                  value={form.color}
                  onChangeText={form.setColor}
                  placeholder="VD: Trắng"
                  className={INPUT_CLASS}
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1">Năm sản xuất</Text>
                <TextInput
                  value={form.year}
                  onChangeText={form.setYear}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder="VD: 2022"
                  className={INPUT_CLASS}
                />
              </View>
            </View>

            <View className="flex-row">
              <PhotoUploadField
                label="Ảnh xe thực tế (tuỳ chọn)"
                uri={form.photoUrl}
                onPress={form.uploadPhoto}
                disabled={form.isUploading}
                height={100}
              />
            </View>
          </View>
        </>
      )}

      <View className="bg-surface rounded-2xl p-4 border border-border mb-6">
        <Text className="text-xs font-bold text-ink mb-1">Số đăng ký xe (Cà-vẹt) *</Text>
        <TextInput
          value={form.registrationNumber}
          onChangeText={form.setRegistrationNumber}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="Số trên giấy đăng ký xe"
          className={`${INPUT_CLASS} mb-3`}
        />

        <View className="flex-row">
          <View className="flex-1 mr-3">
            <PhotoUploadField
              label="Cà-vẹt mặt trước *"
              uri={form.registrationFrontUrl}
              onPress={form.uploadRegistrationFront}
              disabled={form.isUploading}
            />
          </View>
          <PhotoUploadField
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
