/** Stands in for the SMS provider: nothing is sent to anyone. */
export function mockSendSosSms(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 1000));
}
