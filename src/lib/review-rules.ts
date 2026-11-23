import type { ReviewDraft } from '@/types/review';

const LOW_RATING_MAX = 2;

export const REVIEW_UNAVAILABLE_TEXT = 'Hành trình chưa đủ điều kiện đánh giá.';

export const isLowRating = (rating: number) => rating > 0 && rating <= LOW_RATING_MAX;

export const needsReviewReason = (draft: ReviewDraft) =>
  isLowRating(draft.rating) && !draft.comment.trim();

export const canSubmitReview = (draft: ReviewDraft) =>
  Number.isInteger(draft.rating) &&
  draft.rating >= 1 &&
  draft.rating <= 5 &&
  draft.comment.trim().length <= 500 &&
  !needsReviewReason(draft);

/** Ride totals do not indicate whether this role received any reviews. */
export function displayRating(rating?: number | null, reviewCount?: number | null): string | null {
  return typeof rating === 'number' &&
    Number.isFinite(rating) &&
    rating >= 1 &&
    rating <= 5 &&
    typeof reviewCount === 'number' &&
    Number.isInteger(reviewCount) &&
    reviewCount > 0
    ? rating.toFixed(1)
    : null;
}

export const ratingUnavailableLabel = (count?: number | null) =>
  count === 0 ? 'Chưa có đánh giá' : 'Chưa tải được đánh giá';
