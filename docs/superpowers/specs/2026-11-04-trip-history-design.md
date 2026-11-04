# Trip history and real fare details

## Approved approach

Use one trip/booking detail screen with a prominent finalized amount and expandable secondary sections. Reuse authorized booking, trip detail and driver summary queries. A separate mock receipt screen was rejected because it duplicates navigation and can disagree with persisted settlement.

Passengers see their booking code, booked seats, pickup/dropoff, appointment versus actual BOARD/ALIGHT times, relevant planned rests, driver/vehicle media, finalized amount and separate collection state. Drivers see their saved itinerary, per-booking journeys and collection actions, and server-owned finalized totals, collected/uncollected amounts, platform fee and earnings. Review eligibility remains server-owned.

No client repricing, default-zero money, invented payment receipt, GPS history, fee/discount formula or route matching. Preserve decimals from finalized amounts. Zero fares require no payment. Cancellation/absence/interruption must remain distinguishable from successful travel. Never poll historical screens or request Directions/GPS for their maps.

## Delivery boundaries

Use only exposed API fields. BOARD/ALIGHT timestamps are available; actual trip start/end and passenger interval geometry are not exposed by the current trip/booking detail contracts. Show unavailable data honestly. Saved full-route geometry is planned context, not a GPS trace; passenger history maps show their booked pins and relevant rests. No new backend writes or migration. Existing review and receipt actions remain available. Support case submission, PDFs and price-change history are deferred until their APIs exist.

## Validation

Cover two different passenger booking amounts, finalized-versus-estimated selection, missing/invalid money, zero and unconfirmed receipt, canceled finalized debts, driver totals and lazy historical map rendering. Native acceptance remains required.
