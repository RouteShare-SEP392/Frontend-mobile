# Publishing suspension modal

## Intent

Keep suspension feedback within the publishing screen and remove a manual refresh action that offers no useful resolution to a suspended driver.

## Approaches

- A standalone blocking page separates feedback from the publishing context and was rejected by the user.
- A modal over the publishing screen preserves context and prevents editing. The user requested this approach and confirmed that acknowledgment returns to Home.

## Confirmed behavior

- Render the publishing page behind a dimmed modal when current server data reports an active suspension. Keep the existing draft in memory; block background form interaction and accessibility while the modal is visible.
- Display "Tạm khóa quyền đăng chuyến", the existing policy reason and a Vietnam deadline without seconds, for example "20:30 ngày 27/10/2026".
- Replace "Kiểm tra lại" with "Đã hiểu". Acknowledgment closes the modal and navigates to Home without making an API request. Android back uses the same exit. Backdrop taps do not dismiss the modal into an editable form.
- Preserve eligibility enforcement in both the frontend gate and backend. A suspended driver must not progress through the wizard or submit through the background page.
- Network failure remains a separate retryable state, with retry disabled while a check is in flight.

## Proposed refresh policy

- Share an in-flight eligibility check rather than starting overlapping requests. Coalesce focus/foreground checks within a 30-second cooldown; user retry after a network failure also respects this cooldown and clearly indicates when retry becomes available.
- Recheck once at a known suspension deadline while the screen is active; backend confirmation is required before enabling the form. Do not add continuous polling. An admin early unlock is picked up on a later eligible entry/foreground check.
- The 30-second cooldown is an implementation proposal, not an existing product requirement. Expiry checks bypass the ordinary cooldown; acknowledgment never refreshes.

## Scope and verification

Modify only publishing feedback, screen composition and eligibility request coordination. No penalty changes, dependencies, database writes, commits or server restarts. This supersedes the previous standalone suspension-page/retry contract in the master context once approved.

Focused regressions cover modal over publishing content, blocked background input, Home navigation with no extra request, Android back, separate network failure, repeated focus/retry and concurrent checks, and server revalidation at expiry. Run focused Jest, TypeScript and lint checks; report native-device verification separately.
