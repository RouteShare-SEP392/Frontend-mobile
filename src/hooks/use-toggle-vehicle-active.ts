import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { TOGGLE_VEHICLE_ACTIVE } from '@/graphql/mutations/driver.mutations';
import { notifyDialog } from '@/lib/dialog';

/**
 * Turns an approved vehicle's usage on/off through the existing `toggleVehicleActive`.
 * The UI changes only after the API answers (the mutation returns `{ id, isActive }`,
 * which updates the cached vehicle); backend rules such as active trips are surfaced as-is.
 */
export function useToggleVehicleActive() {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toggle] = useMutation(TOGGLE_VEHICLE_ACTIVE);

  const toggleVehicle = async (vehicleId: string): Promise<boolean> => {
    setPendingId(vehicleId);
    try {
      await toggle({ variables: { vehicleId } });
      return true;
    } catch (err: any) {
      notifyDialog(
        'Không đổi được trạng thái xe',
        err?.message || 'Không thể thay đổi trạng thái sử dụng xe. Vui lòng thử lại.',
      );
      return false;
    } finally {
      setPendingId(null);
    }
  };

  return { toggleVehicle, pendingId };
}
