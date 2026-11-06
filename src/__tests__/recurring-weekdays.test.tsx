import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { RecurringWeekdays } from '@/components/publish/recurring-weekdays';

function Editor() {
  const [days, setDays] = useState([0]);
  return (
    <View>
      <RecurringWeekdays value={days} onChange={setDays} />
      <Text testID="saved-days">{JSON.stringify(days)}</Text>
    </View>
  );
}
it('keeps Sunday=0 and Monday=1 when the visual strip starts on Monday', async () => {
  const ui = await render(<Editor />);
  const cells = ui.getAllByRole('checkbox');
  expect(cells[0].props.accessibilityLabel).toBe('T2');
  expect(cells[6].props.accessibilityLabel).toBe('CN');
  await fireEvent.press(ui.getByLabelText('T2'));
  expect(ui.getByTestId('saved-days').props.children).toBe('[0,1]');
  await fireEvent.press(ui.getByLabelText('CN'));
  expect(ui.getByTestId('saved-days').props.children).toBe('[1]');
});
