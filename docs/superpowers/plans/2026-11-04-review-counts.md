# Per-role review count fix

Use persisted reviews as the source of review counts, not ride counters or default scores. Backend batches both role counts by reviewee within each GraphQL context; failures remain errors and caches never cross requests. Existing average-rating calculation and review eligibility remain unchanged. No database migration or new dependency is required.

Expose `reviewCountAsDriver` and `reviewCountAsPassenger` on User. Mobile requests them for authentication, profile, search and trip detail; adapters never replace missing counts with rides or zero. Positive counts permit a valid score, zero shows "Chưa có đánh giá", missing counts show "Chưa tải được đánh giá". Keep ride counts separate. Refresh mounted review/rating views after successful submission and refresh profile on focus/foreground without polling.

Focused checks: role aggregation, request batching/deduplication, fresh requests after reviews, database failure, reviewed users with zero rides, unreviewed users with rides, adapter count propagation and successful-submit refresh. Deploy backend before mobile; native acceptance remains pending. Do not commit or push without separate authorization.
