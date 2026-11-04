# Sent review history and low-rating validation

The approved scope is read-only history of the authenticated user's own submitted reviews, not other users' received comments. Use the current reviews table; no edit/delete, new payment conditions, review deadlines or public visibility policy.

1. Validate trimmed reasons for 1-2 stars in the shared backend normalization before either role writes; reject the entire invalid driver batch. Preserve historical rows and existing ownership, eligibility and idempotency.
2. Add guarded `myReviews(first, after, bookingId)` with a bounded newest-first cursor retaining PostgreSQL timestamp precision. Return reviewer role, recipient name, journey, seats, rating, tags, comment and dates; use JWT identity only. Apply additive index migration `1793750400000` for the reviewer timeline before rollout; no review rows are rewritten.
3. Add a virtualized "Đánh giá của tôi" screen with private no-cache reads, account-scoped state, refresh/loading/empty/retry/pagination. Link from Profile and already-reviewed booking/driver rows. Refresh active history after submission; no polling.
4. Run focused unit/UI tests, TypeScript and lint. Keep unrelated backend work untouched. Commit/push only with explicit authorization; do not restart user servers. Deploy backend before mobile and perform native two-device acceptance before claiming release readiness.
