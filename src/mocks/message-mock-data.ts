import { ChatMessage, Conversation, ME } from '@/types/message';

// Timestamps are relative to "now" so the list always looks fresh.
function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

function msg(
  id: string,
  senderId: string,
  content: string,
  minutes: number,
  isRead = true,
): ChatMessage {
  return { id, senderId, content, createdAt: minutesAgo(minutes), isRead };
}

const HOUR = 60;
const DAY = 24 * HOUR;

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    bookingId: 'bk-101',
    tripCode: '#RS-4821',
    routeLabel: 'FPT University HCMC → Chợ Bến Thành, Q.1',
    participant: { id: 'driver-1', name: 'Quốc Huy', initials: 'QH', role: 'DRIVER' },
    messages: [
      msg('m-101', 'driver-1', 'Chào bạn, mai mình đón ở cổng chính ĐH FPT lúc 7h30 nhé.', 40),
      msg('m-102', ME, 'Dạ vâng anh, em sẽ đứng ở trạm xe buýt trước cổng.', 35),
      msg('m-103', 'driver-1', 'Ok bạn, xe Honda City trắng, biển 51G-119.02.', 10, false),
    ],
  },
  {
    id: 'conv-2',
    bookingId: 'bk-102',
    tripCode: '#RS-4830',
    routeLabel: 'Bitexco Financial Tower, Q.1 → Vinhomes Grand Park',
    participant: { id: 'driver-2', name: 'Nguyễn Minh', initials: 'NM', role: 'DRIVER' },
    messages: [
      msg('m-201', ME, 'Chào anh, em vừa gửi yêu cầu đặt chỗ, anh duyệt giúp em với ạ.', 3 * HOUR),
      msg('m-202', 'driver-2', 'Mình xem lịch rồi duyệt sớm cho bạn nhé.', 2 * HOUR, false),
      msg('m-203', 'driver-2', 'Bạn đón ở sảnh Bitexco được không?', 2 * HOUR - 5, false),
    ],
  },
  {
    id: 'conv-3',
    bookingId: 'bk-103',
    tripCode: '#RS-4835',
    routeLabel: 'Vinhomes Grand Park → Sân bay Tân Sơn Nhất',
    participant: { id: 'driver-4', name: 'Lê Thảo', initials: 'LT', role: 'DRIVER' },
    messages: [
      msg(
        'm-301',
        'driver-4',
        'Bạn có mang hành lý lớn không? Cốp xe mình còn trống một vali.',
        DAY + 60,
      ),
      msg('m-302', ME, 'Em có 1 vali size trung thôi chị.', DAY + 50),
      msg('m-303', 'driver-4', 'Được nhé, hẹn bạn 6h45 ở sảnh tòa S1.', DAY + 30),
    ],
  },
  {
    id: 'conv-4',
    bookingId: 'bk-085',
    tripCode: '#RS-4772',
    routeLabel: 'Bitexco Financial Tower, Q.1 → Vinhomes Grand Park',
    participant: { id: 'driver-3', name: 'Trần Hùng', initials: 'TH', role: 'DRIVER' },
    messages: [
      msg('m-401', 'driver-3', 'Mình tới điểm đón rồi nha.', 3 * DAY + 20),
      msg('m-402', ME, 'Em ra liền ạ.', 3 * DAY + 18),
      msg('m-403', ME, 'Cảm ơn anh, chuyến đi rất ổn!', 3 * DAY - 60),
    ],
  },
];
