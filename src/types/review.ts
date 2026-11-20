export interface ReviewOpportunity {
  invitationId?: string | null;
  bookingId: string;
  tripId: string;
  role: 'PASSENGER' | 'DRIVER';
  revieweeName: string;
  revieweeAvatarUrl?: string | null;
  seats: number;
  pickupLabel: string;
  dropoffLabel: string;
  canReview: boolean;
  alreadyReviewed: boolean;
  submittedReview?: { rating: number; feedbackCodes: string[]; comment?: string | null } | null;
}
export interface ReviewDraft {
  rating: number;
  feedbackCodes: string[];
  comment: string;
}
export interface SubmittedReview extends Omit<ReviewDraft, 'comment'> {
  comment: string | null;
  id: string;
  bookingId: string;
  tripId: string;
  role: 'PASSENGER' | 'DRIVER';
  revieweeName: string;
  createdAt: string;
  plannedPickupTime: string;
  pickupLabel: string;
  dropoffLabel: string;
  seats: number;
}
export const EMPTY_REVIEW: ReviewDraft = { rating: 0, feedbackCodes: [], comment: '' };
export const REVIEW_TAGS = {
  PASSENGER: [
    ['HELPFUL_DRIVER', 'Tài xế nhiệt tình'],
    ['CLEAN_CAR', 'Xe sạch sẽ'],
    ['COMFORTABLE_RIDE', 'Ngồi thoải mái'],
    ['SAFE_DRIVING', 'Lái xe an toàn'],
  ],
  DRIVER: [
    ['ON_TIME', 'Đúng giờ'],
    ['POLITE', 'Lịch sự'],
    ['CLEAN_PASSENGER', 'Giữ vệ sinh'],
  ],
} as const;
