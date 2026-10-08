import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Bike, Car, Check, FileText } from 'lucide-react-native';
import type { VehicleType } from '@/graphql/queries/driver.queries';
import { COMFORT_FEATURES, VEHICLE_TYPES } from '@/constants/driver-kyc';
import type { VehicleForm } from '@/hooks/use-vehicle-form';
import { PhotoUploadField } from './photo-upload-field';
import { colors } from '@/theme/colors';

const INPUT_CLASS = 'bg-canvas border border-gray-200 rounded-xl px-4 py-3 text-sm text-ink';

interface Props {
  form: VehicleForm;
  allowedTypes: VehicleType[];
  /** Shown under the type picker when some types are hidden by the licence class. */
  licenseHint?: string;
}

export function VehicleFormFields({ form, allowedTypes, licenseHint }: Props) {
  const types = VEHICLE_TYPES.filter((t) => allowedTypes.includes(t.id));

  return (
    <View>
      {!form.isDocumentOnly && (
        <>
          <Text className="text-xs font-bold uppercase text-muted mb-2 ml-1">
            Loại phương tiện *
          </Text>
          <View className="flex-row mb-1">
            {types.map((type, i) => {
              const Icon = type.id === 'MOTORBIKE' ? Bike : Car;
              const isSelected = form.vehicleType === type.id;
              return (
                <TouchableOpacity
                  key={type.id}
                  onPress={() => form.selectType(type.id)}
                  className={`flex-1 p-3.5 rounded-2xl items-center border ${
                    i < types.length - 1 ? 'mr-2' : ''
                  } ${isSelected ? 'border-brand-700 bg-brand-50' : 'border-gray-200 bg-white'}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Icon size={24} color={isSelected ? colors.primary : colors.textSecondary} />
                  <Text
                    className={`text-xs font-bold mt-2 text-center ${
                      isSelected ? 'text-brand-900' : 'text-ink'
                    }`}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {licenseHint && <Text className="text-[11px] text-muted ml-1 mb-4">{licenseHint}</Text>}
          {!licenseHint && <View className="mb-4" />}

          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-5">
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
            <Text className="text-[11px] text-muted mb-3">
              Tổng số chỗ theo đăng kiểm, tính cả tài xế. Khi đăng chuyến bạn mở bán tối đa (số chỗ
              − 1) ghế.
            </Text>

            <View className="flex-row">
              <PhotoUploadField
                label="Ảnh xe thực tế (tuỳ chọn)"
                uri={form.photoUrl}
                onPress={form.uploadPhoto}
                disabled={form.isUploading}
                height={120}
              />
            </View>
          </View>

          <Text className="text-xs font-bold uppercase text-muted mb-2 ml-1">
            Tiện nghi & quy định trên xe
          </Text>
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-5">
            <View className="flex-row flex-wrap gap-2">
              {COMFORT_FEATURES.map((item) => {
                const active = form.comforts.includes(item);
                return (
                  <TouchableOpacity
                    key={item}
                    onPress={() => form.toggleComfort(item)}
                    className={`px-3 py-2 rounded-xl flex-row items-center border ${
                      active ? 'border-brand-700 bg-brand-50' : 'border-gray-200 bg-canvas'
                    }`}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: active }}
                  >
                    {active && <Check size={13} color={colors.primary} />}
                    <Text
                      className={`text-xs font-semibold ${active ? 'text-brand-700 ml-1.5' : 'text-ink'}`}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </>
      )}

      <Text className="text-xs font-bold uppercase text-muted mb-2 ml-1">
        Giấy đăng ký xe (cà-vẹt)
      </Text>
      <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-6">
        <View className="flex-row items-center mb-1">
          <FileText size={18} color={colors.primary} />
          <Text className="text-sm font-bold text-ink ml-2">Xác minh quyền lưu hành</Text>
        </View>
        <Text className="text-xs text-muted mb-3">
          Xe chỉ được dùng để đăng chuyến sau khi cà-vẹt được duyệt.
        </Text>

        <Text className="text-xs font-bold text-ink mb-1">Số cà-vẹt *</Text>
        <TextInput
          value={form.registrationNumber}
          onChangeText={form.setRegistrationNumber}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="Số trên giấy đăng ký xe"
          className={`${INPUT_CLASS} mb-4`}
        />

        <View className="flex-row">
          <View className="flex-1 mr-3">
            <PhotoUploadField
              label="Mặt trước *"
              uri={form.registrationFrontUrl}
              onPress={form.uploadRegistrationFront}
              disabled={form.isUploading}
            />
          </View>
          <PhotoUploadField
            label="Mặt sau"
            uri={form.registrationBackUrl}
            onPress={form.uploadRegistrationBack}
            disabled={form.isUploading}
          />
        </View>
      </View>
    </View>
  );
}
