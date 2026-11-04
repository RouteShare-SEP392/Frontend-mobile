export function appointmentChangeLabel(current: string, accepted?: string | null): string | null {
  if (!accepted) return null;
  const delta = Math.round((Date.parse(current) - Date.parse(accepted)) / 60000);
  if (!Number.isFinite(delta) || !delta) return null;
  const baseline = new Date(accepted).toLocaleTimeString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${delta > 0 ? 'Muộn' : 'Sớm'} hơn ${Math.abs(delta)} phút so với giờ hẹn ${baseline}`;
}
