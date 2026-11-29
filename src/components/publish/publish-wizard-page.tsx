import { PublishRecurringConfirmation } from './publish-recurring-confirmation';
import { PublishSubmitFooter } from './publish-submit-footer';
import { PublishModePicker } from './publish-mode-picker';
import { useRouter } from 'expo-router';
import { TripChangeConfirmation } from '@/components/trip-detail/trip-change-confirmation';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CircleAlert } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { LoadingState } from '@/components/ui/states';
import { PublishStepHeader } from './publish-step-header';
import { PublishLocationStep } from './publish-location-step';
import { PublishRoutePreview } from './publish-route-preview';
import { PublishScheduleStep } from './publish-schedule-step';
import { VehicleStep, VehicleStepFooter } from './vehicle-step';
import type { usePublishTrip } from '@/hooks/use-publish-trip';

interface Props {
  wizard: ReturnType<typeof usePublishTrip>;
  onAddVehicle: () => void;
}

export function PublishWizardPage({ wizard, onAddVehicle }: Props) {
  const router = useRouter();
  if (wizard.editingTrip && wizard.editWindow.blocked)
    return (
      <SafeAreaView className="flex-1 bg-canvas px-5 justify-center gap-4">
        <Text className="text-xl font-bold text-ink">Không thể chỉnh sửa chuyến</Text>
        <Text className="text-muted">{wizard.editWindow.message}</Text>
        <Pressable onPress={() => router.back()} className="bg-primary rounded-xl p-4">
          <Text className="text-on-primary text-center font-bold">Giữ chuyến</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            router.replace({ pathname: '/trip-change', params: { tripId: wizard.editTripId } })
          }
          className="border border-danger/40 rounded-xl p-4"
        >
          <Text className="text-danger text-center font-semibold">Quản lý / hủy chuyến</Text>
        </Pressable>
        <Pressable onPress={wizard.editWindow.retry} className="p-3">
          <Text className="text-primary text-center font-semibold">Kiểm tra lại</Text>
        </Pressable>
      </SafeAreaView>
    );
  if (wizard.currentStep === 2) return <PublishLocationStep wizard={wizard} />;
  if (wizard.currentStep === 3 || wizard.currentStep === 4)
    return <PublishRoutePreview wizard={wizard} />;
  if (wizard.currentStep === 5 && wizard.recurring)
    return <PublishRecurringConfirmation wizard={wizard} template={wizard.recurringTemplate} />;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1 px-5 pt-3"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <PublishStepHeader
          step={wizard.currentStep}
          title={
            wizard.currentStep === 5
              ? wizard.editingTrip
                ? 'Xác nhận cập nhật'
                : wizard.recurring
                  ? 'Xác nhận lịch định kỳ'
                  : 'Xác nhận chuyến lẻ'
              : undefined
          }
          onBack={wizard.currentStep === 5 ? () => wizard.setCurrentStep(4) : undefined}
        />
        <View className="h-4" />
        {!wizard.editingTrip && !wizard.editingRecurringTemplate && wizard.currentStep === 1 && (
          <PublishModePicker
            recurring={wizard.recurring}
            disabled={wizard.isSubmitting}
            onChange={wizard.setRecurring}
            onManage={() => router.push('/recurring-trips')}
          />
        )}
        {wizard.scheduleConflict && (
          <Text accessibilityRole="alert" className="mb-4 text-red-700">
            {wizard.scheduleConflict}
          </Text>
        )}
        {wizard.submissionError && (
          <View className="bg-danger-soft border border-danger/40 rounded-xl p-3 mb-4 flex-row items-center">
            <Icon icon={CircleAlert} size="md" tone="danger" />
            <Text className="text-xs text-danger ml-2 flex-1">{wizard.submissionError}</Text>
          </View>
        )}
        {wizard.currentStep === 1 &&
          (wizard.editingTrip ? (
            <View className="bg-surface p-4 rounded-2xl gap-3 border border-border">
              <Text className="font-bold text-ink">Cập nhật lộ trình</Text>
              <Text className="text-muted">
                Giữ nguyên xe, số ghế, đơn giá và chế độ duyệt. Đổi tuyến sẽ tạo chuyến thay thế và
                hủy các đặt chỗ cũ sau khi bạn xác nhận.
              </Text>
              <Pressable
                onPress={() => wizard.setCurrentStep(2)}
                className="bg-primary p-4 rounded-xl"
              >
                <Text className="text-on-primary text-center font-bold">Kiểm tra lộ trình</Text>
              </Pressable>
            </View>
          ) : (
            <VehicleStep wizard={wizard} onAddVehicle={onAddVehicle} />
          ))}
        {wizard.currentStep === 5 && wizard.isSubmitting && (
          <LoadingState
            message={
              wizard.editingTrip ? 'Đang kiểm tra thay đổi chuyến…' : 'Đang tạo chuyến cho bạn…'
            }
          />
        )}
        {wizard.currentStep === 5 && <PublishScheduleStep wizard={wizard} showSubmit={false} />}
      </ScrollView>
      {wizard.currentStep === 1 && !wizard.editingTrip && <VehicleStepFooter wizard={wizard} />}
      {wizard.currentStep === 5 && <PublishSubmitFooter wizard={wizard} />}
      <TripChangeConfirmation flow={wizard.changeFlow} />
    </SafeAreaView>
  );
}
