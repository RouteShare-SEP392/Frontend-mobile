import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertCircle } from 'lucide-react-native';
import { PublishStepHeader } from './publish-step-header';
import { PublishLocationStep } from './publish-location-step';
import { PublishRoutePreview } from './publish-route-preview';
import { PublishScheduleStep } from './publish-schedule-step';
import { VehicleStep } from './vehicle-step';
import type { usePublishTrip } from '@/hooks/use-publish-trip';

interface Props {
  wizard: ReturnType<typeof usePublishTrip>;
  onAddVehicle: () => void;
}

export function PublishWizardPage({ wizard, onAddVehicle }: Props) {
  if (wizard.currentStep === 2) return <PublishLocationStep wizard={wizard} />;
  if (wizard.currentStep === 3 || wizard.currentStep === 4)
    return <PublishRoutePreview wizard={wizard} />;
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1 px-5 pt-5"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <PublishStepHeader
          step={wizard.currentStep}
          onBack={wizard.currentStep === 5 ? () => wizard.setCurrentStep(4) : undefined}
        />
        {wizard.submissionError && (
          <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 flex-row items-center">
            <AlertCircle size={18} color="#ef4444" />
            <Text className="text-xs text-red-700 ml-2 flex-1">{wizard.submissionError}</Text>
          </View>
        )}
        {wizard.currentStep === 1 && <VehicleStep wizard={wizard} onAddVehicle={onAddVehicle} />}
        {wizard.currentStep === 5 && <PublishScheduleStep wizard={wizard} />}
      </ScrollView>
    </SafeAreaView>
  );
}
