import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Bike, Car, Check, X } from 'lucide-react-native';
import { VehicleType, VEHICLE_OPTIONS } from '@/hooks/use-trip-search';

interface VehicleSelectModalProps {
  visible: boolean;
  selectedVehicle: VehicleType;
  onSelect: (type: VehicleType) => void;
  onClose: () => void;
}

export const VehicleSelectModal = React.memo(function VehicleSelectModal({
  visible,
  selectedVehicle,
  onSelect,
  onClose,
}: VehicleSelectModalProps) {
  // A RN <Modal visible={false}> still mounts and re-renders its subtree —
  // bail out so a closed modal doesn't re-render on every unrelated
  // re-render of the parent screen.
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <TouchableOpacity activeOpacity={1} onPress={onClose} className="flex-1" />

        <View className="bg-white rounded-t-3xl p-5 pb-8 shadow-2xl">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3 border-b border-gray-100 mb-3">
            <Text className="text-base font-bold text-gray-900">Chọn loại phương tiện</Text>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
            >
              <X size={16} color="#4b5563" />
            </TouchableOpacity>
          </View>

          {/* Options */}
          <View className="space-y-2.5">
            {VEHICLE_OPTIONS.map((opt) => {
              const isSelected = selectedVehicle === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  activeOpacity={0.7}
                  onPress={() => onSelect(opt.id)}
                  className={`flex-row items-center p-3.5 rounded-2xl border ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-500'
                      : 'bg-white border-gray-200 active:bg-gray-50'
                  }`}
                >
                  <View
                    className={`w-11 h-11 rounded-xl items-center justify-center mr-3 ${
                      isSelected ? 'bg-emerald-600' : 'bg-gray-100'
                    }`}
                  >
                    {opt.id === 'Xe máy' ? (
                      <Bike size={20} color={isSelected ? '#ffffff' : '#374151'} />
                    ) : (
                      <Car size={20} color={isSelected ? '#ffffff' : '#374151'} />
                    )}
                  </View>

                  <View className="flex-1">
                    <Text
                      className={`text-sm font-bold ${
                        isSelected ? 'text-emerald-900' : 'text-gray-900'
                      }`}
                    >
                      {opt.name}
                    </Text>
                    <Text className="text-xs text-gray-500 mt-0.5">{opt.desc}</Text>
                  </View>

                  {isSelected && (
                    <View className="w-6 h-6 rounded-full bg-emerald-600 items-center justify-center">
                      <Check size={14} color="#ffffff" strokeWidth={3} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
});
