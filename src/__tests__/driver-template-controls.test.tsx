import { render, fireEvent } from '@testing-library/react-native';
import { DriverTemplateControls } from '@/components/recurring/driver-template-controls';
import type { RecurringTemplate } from '@/graphql/recurring/recurring-trips';

const mockPush = jest.fn();
const mockRun = jest.fn();

jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/hooks/use-recurring-action', () => ({
  useRecurringAction: () => ({ run: mockRun, busy: false, uncertain: false }),
}));

it('opens initial batch review without enabling automation on an unpublished template', async () => {
  const template = {
    id: 'template-1',
    version: 1,
    publicationMode: 'REMINDER_ONLY',
    nextCheckAt: null,
  } as RecurringTemplate;
  const close = jest.fn();
  const view = await render(
    <DriverTemplateControls template={template} refresh={jest.fn()} close={close} />,
  );

  await fireEvent.press(view.getByRole('button', { name: 'Xem và đăng đợt đầu' }));

  expect(close).toHaveBeenCalled();
  expect(mockPush).toHaveBeenCalledWith({
    pathname: '/recurring-trips',
    params: { templateId: 'template-1' },
  });
  expect(mockRun).not.toHaveBeenCalled();
});
