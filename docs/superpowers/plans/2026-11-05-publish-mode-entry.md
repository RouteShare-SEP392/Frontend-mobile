# Publish mode entry

> Execute inline using superpowers:executing-plans. Approved UI: Chuyến lẻ / Chuyến định kỳ at the start of publication, a management link and consistent driver Home naming. Preserve unrelated work; no commit/push without authorization.

## Design

Reuse the existing recurring route parameter and publishing wizard. Switching changes route params in place, preserves the shared draft and does not publish anything. Disable switching while a submit is pending and prohibit it for editTripId. Add compact native mode controls before vehicle selection, keep weekday controls in the existing schedule step and show selected mode at final confirmation. Keep passenger Home labels intact and driver recurring entry consistent. No new API, schema, automatic generation or publication policy.

## Tasks

- [x] Add a regression for preserving a prepared draft while selecting recurring submission and blocking switches during pending/edit operations.
- [x] Implement native mode picker, route-param setter, summary and driver label.
- [x] Verify focused publishing tests, TypeScript and changed-file lint; native acceptance remains separate.
