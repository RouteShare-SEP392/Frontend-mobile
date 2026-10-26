# Goong development proxy reliability

Approved in conversation: measure direct versus Metro font loading, then improve the existing proxy without hiding native failures or changing providers.

Evidence: same Roboto Regular 0–255 glyph returned HTTP 200, 73,935 decoded bytes; direct 144 ms, existing Metro 364 ms. This sample does not reproduce the intermittent timeout. Existing middleware has no asset cache, request coalescing or bounded upstream deadline.

Implementation: extract a small Node-only proxy helper; bounded in-memory cache keyed by full path/query, coalesce identical requests, enforce an upstream deadline, preserve binary bytes and handle decompression before JSON URL rewriting. Cache only successful cacheable assets; respect no-store and exclude private resources except an explicit development-only opt-in for standard `/fonts/{fontstack}/{range}.pbf` glyphs. Goong marks these private with a 300-second age; retain that downstream header, keep the cache in this developer's Metro RAM only, and partition full URLs including API keys. Private styles/other resources remain excluded. Preserve the existing native proxy URL contract. No secret/URL/GPS logging, provider fallback, dependencies or native SDK upgrade.

Checks: Node regression tests for duplicate glyph requests, cache bounds/expiry, failed-request recovery, deadline and binary/style integrity; measure the new helper against Goong through an ephemeral agent-owned local server. Metro must be restarted by the user to load config changes. No user server will be stopped; no commit/push.


Verification: native timeout was not reproduced in the sampling window. Updated helper over an agent-owned localhost HTTP server returned one MISS and one SHARED for two concurrent requests (157 ms), then a HIT in 4 ms. All 73,935 decoded bytes matched the direct Goong response. Test server was closed; the user's Metro/BE were not restarted. Remaining device check: restart Metro and reload the emulators; upstream/network outages can still fail uncached resources.


Native measurement follow-up: connected read-only to the existing Android ADB server and measured the currently open publishing route/rest map. Added development-only per-instance timing for style-ready, first frame and fully-rendered map; abandoned timers are cleaned on unmount/retry. Temporary Fast Refresh reset directives were removed after sampling; publishing draft was preserved and no booking/trip was submitted.

Observed native timings: sample A style-ready 1,352 ms / fully-rendered 18,761 ms; repeat sample B style-ready 2,447 ms / fully-rendered 34,382 ms. These are map-rendering samples on the open publishing map, not a measurement of the entire passenger search API flow. No glyph/tile timeout entries were found in the sampled last five minutes. The live Metro proxy returned no `X-Goong-Proxy-Cache` header on repeated font requests (230 and 218 ms); the new standalone helper previously returned HIT in 4 ms. Investigate active Metro configuration before concluding that increasing device cache or adding Redis fixes the delay. User-owned Metro was not stopped or restarted.

Verification for timing instrumentation: mobile TypeScript and focused ESLint passed. No GPS, addresses, credentials or account data were written to diagnostic logs.


Authorized Metro restart: user explicitly approved restarting the verified user-owned Metro. Only PID 21244 was stopped; backend was untouched. Replacement runs in dev-client mode on port 8081 (tool session 29841, observed PID 9056) and remains running for the user. Actual Metro now returns font MISS 205 ms followed by HIT 4 ms, 73,935 bytes. The previous Metro started before the proxy changes; this confirms the configuration reload rather than merely app Refresh.

Post-restart full-map comparison is not established: the live publishing draft's selected departure had become invalid, so its normal Next action blocks reopening the route map. No departure, endpoints, vehicle/seats or trip/booking records were intentionally edited, no trip was submitted, and no full JS Reload was performed. Attempts to gather new timing samples without Reload did not yield a valid completed-map sample. Do not report the 4 ms glyph hit as an end-to-end map-render improvement. Temporary map-reset directives were removed.


Post-restart picker sample: opened the existing pickup map picker without selecting or confirming a point, avoiding the expired-departure validation. Native style-ready 50,208 ms, first-frame 50,190 ms, fully-rendered 50,492 ms. This viewport differs from the earlier route/rest map and is not a controlled before/after comparison. No glyph/tile timeout or sprite/style failure entries appeared in the sampled log window. The actual Metro sprite-2x probe returned HTTP 200, 732,542 bytes (MISS), below the proxy size limit. Font cache success does not establish an end-to-end speed improvement; further resource timing is needed to attribute the remaining delay. Closed the picker with Back without confirmation; removed temporary refresh-reset directives. Metro remains running.


Resource attribution follow-up: existing Metro HTTP probes returned style 496 ms; sprite 2x JSON 201 ms and PNG 250 ms; source metadata 108/268 ms. One valid HCM vector tile returned 200 in 126 ms (80,222 bytes), repeat 114 ms with MISS again. A separate source returned 404 for the arbitrary z14 sample; source zoom/coverage was not checked, so this is not evidence of a viewport defect. These are host-to-Metro probes, not native request traces. The attempted emulator netcat probe produced zero response bytes and is invalid as a latency measurement.

Clean picker reopen without Fast Refresh: first-frame callback 4,475 ms, style-ready 7,555 ms, fully-rendered callback 37,992 ms. No MapLibre resource failure/timeout was found in the sampled log window. Native callbacks are observed by JS and can include event delivery delays; they do not isolate GPU rendering time. This confirms an unresolved end-to-end picker delay despite fast sampled host assets, not a specific native/GPU root cause. Full resource fan-out, emulator networking and native/JS scheduling remain unseparated; Redis Directions caching is not justified by these observations. Closed picker with Back without confirmation, kept draft and Metro running. No implementation or configuration change in this follow-up.
