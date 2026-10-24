# Publishing suspension feedback

## Intent and scope

Prevent suspended drivers from filling the publishing wizard and show the actual safe business rejection when publishing fails. Existing suspension policy and backend authorization remain authoritative. Do not alter account records or penalty durations.

## Approaches

- Submission-only feedback is smaller but leaves drivers filling an unusable form.
- Early gating using the existing owner-authorized driver profile, plus submission error handling, addresses both reported problems without introducing a new eligibility API. This is the proposed approach discussed with the user.
- A new eligibility API centralizes more policy but adds unnecessary scope for an already exposed suspension field.

## Behavior

- Request `suspendedUntil` in the existing driver profile query and TypeScript type.
- Before showing the wizard, load current eligibility. An active suspension replaces the form with a Vietnamese explanation, its end time in Asia/Ho_Chi_Minh, and "Kiểm tra lại".
- Refresh on screen focus and explicit retry. Loading or failed verification must not imply permission to publish. Null or expired suspension permits the normal existing approval checks.
- Preserve the draft while eligibility is refreshed or blocked. Refresh authoritative state after the deadline rather than trusting a device timer alone.
- If the backend rejects submission, show recognized Vietnamese business errors; mask internal, SQL, and transport details with a safe fallback. Suspension during editing must also trigger eligibility refresh.
- Do not reset route geometry or move to step 2 for suspension, network errors, or unrelated business rejections. Only a recognized invalid baseline requires route reconfirmation.
- Format suspension deadlines explicitly in Vietnam time in backend messages as needed. Keep backend guard and transaction checks.

## Validation

Focused regressions cover future/null/expired suspension, initial loading and failed refresh, opening/refocusing the screen, safe submission rejection text, and draft/route preservation. Run relevant frontend checks and backend guard checks if changed. Device behavior is reported separately if no Android session is available.

## Delivery constraints

No new dependencies, penalty policy, settings, database writes, commits, pushes, or server restarts. Update affected context documents with the confirmed UI contract when implementing.
