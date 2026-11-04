import type { ReviewDraft } from '@/types/review';

const LOW_RATING_MAX = 2;

export const REVIEW_UNAVAILABLE_TEXT = 'Hiện chưa thể đánh giá hoặc đã hết thời gian đánh giá.';

export const isLowRating = (rating: number) => rating > 0 && rating <= LOW_RATING_MAX;

export const needsReviewReason = (draft: ReviewDraft) =>
  isLowRating(draft.rating) && !draft.comment.trim();

export const canSubmitReview = (draft: ReviewDraft) =>
  draft.rating > 0 && !needsReviewReason(draft);

/** Accounts without a completed ride only carry the default score, so it is not shown as earned. */
export function displayRating(rating?: number | null, rides?: number | null): string | null {
  return rating && rides ? rating.toFixed(1) : null;
}
