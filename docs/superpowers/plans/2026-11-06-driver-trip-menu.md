# Compact driver trip actions

Approved design: place a 44px overflow target at the upper-right of the driver sheet next to the next-stop summary. Keep cancellation and breakdown out of the main journey flow. A corner dropdown exposes only existing eligible actions; opening it never mutates state. Cancellation keeps its existing route/reason/confirmation and BOARD guard. Breakdown reuses the existing authoritative dialog, presented from the bottom. Do not move SOS or change backend policy.

Implementation: add DriverTripMenu, let TripInterruptionDialog accept a custom trigger, and replace the two standalone actions in ActiveTripSheet. Verify menu eligibility and no mutation until confirmation, retain breakdown lost-response tests, run focused TypeScript/lint. This UI change is separate from previously authorized commits.
