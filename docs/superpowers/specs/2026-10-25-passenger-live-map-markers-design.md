# Passenger live-map marker design

Date: 2026-10-25
Status: Design and plan approved; marker implementation and focused regressions completed on 2026-10-25. Native device visual acceptance remains pending.

## Intent and scope

Passengers must distinguish their current GPS position, booked pickup and approaching vehicle even when coordinates overlap. Extend existing mobile MapLibre marker rendering and ActiveTripMap. No backend GPS/ETA policy changes, new libraries, web work, routing calls or inferred boarding.

## Approaches

Selected approach: semantic marker variants in the existing native renderer, with shared map colors. A blue user dot, pointed stop pins and a dedicated vehicle icon distinguish roles by shape as well as color. This needs a small marker-type extension and native layering/anchor handling.

Rejected alternative: changing only the current colored pins is cheaper but still leaves vehicle/user/pickup indistinguishable at overlap. A replacement map/navigation SDK is outside scope and unnecessary.

## Confirmed presentation

- Passenger GPS: blue dot, white border; an accuracy ring only when usable accuracy data exists. Never purple. Keep local GPS separate from the selected pickup coordinate.
- Booked pickup: compact pointed green pin, fixed to the saved booking location, no letters/icons inside it. Dropoff uses a pointed red pin and scheduled rests use pointed orange pins.
- Vehicle: compact white car icon with a dark outline, distinct from stop pins and the blue dot; rotate with a usable bearing. Never fabricate a vehicle at the driver's origin, passenger GPS or pickup when vehicle telemetry is absent/stale.
- Coincident markers retain their real coordinates. Use dot center anchoring and pin-tip anchoring so the pin head sits above its coordinate; deliberate render order keeps the dot and vehicle recognizable. Do not displace geographic coordinates or merge pickup/user roles.
- Before boarding: include fresh vehicle position and booked pickup in the initial/recenter viewport where available; own GPS remains separately visible. Manual map panning remains respected. Stale/missing vehicle data shows the existing unavailable notice rather than a car appearing to arrive.
- After server-verified BOARD: prioritize vehicle and remaining passenger segment; hide redundant own dot and completed pickup. The current slice has no BOARD state: implement this transition only when authoritative boarding state is added in slice 2. Proximity alone never triggers it.

## Implementation and verification boundary

Touch ActiveTripMap, GoongMapMarker/native marker rendering and shared semantic colors only as needed; keep legacy marker callers compatible. Reuse installed icon components. Preserve passenger privacy and saved geometry.

Use focused regression checks for semantic role selection, stale vehicle omission and overlapping-role preservation; use typecheck and native visual acceptance for shape/layering/heading. Do not add copy-only or color-literal-only tests. Do not claim Android/iOS appearance verified without device inspection.

No implementation, commit or push is authorized by this document itself. Next step after written-design approval is a short implementation plan under writing-plans.

- Driver-map clarification (confirmed 25/10/2026): render the driver's fresh local GPS dot and route/milestones only; never add a separate vehicle icon or duplicate server-position marker on the driver view. The car icon is for passengers tracking the approaching vehicle.
