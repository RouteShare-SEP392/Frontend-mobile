# Inline recurring batch confirmation

Approved: step 2 edits time/weekdays; step 5 loads server eligibility for concrete dates, allows eligible-date deselection, shows blocked/existing reasons and explicitly publishes the batch. Keep all-or-nothing transaction and request idempotency. No extra check screen.

1. Prepare/update one template at step 5; fingerprint the whole draft, reject stale readiness and debounce edits. Expose preparation retry; never publish from an effect.
2. Scope the existing useRecurringTrips controller to template/version while preserving the editing shell; embed its date results in the confirmation layout and reuse the common footer with an explicit publish action.
3. Show posted outcomes in place. Keep existing template-management screen and single/edit flows. Test prepare-without-publish, same-template updates/stale response, selected dates, conflicts and idempotent retries. Run focused tests, TS/lint. No commit/push or real DB mutation by the agent.

## Verification

Four focused suites pass (23 tests). Coverage includes automatic preparation without publication, same-template/version updates, stale-preview blocking, selected-date submission, idempotent uncertain retry, mode-change safety and existing publication suspension gates. Reuses existing backend API; no database changes or real publication performed. Native-device acceptance remains required; no commit/push.
