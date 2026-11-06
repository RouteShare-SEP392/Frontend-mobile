# Daily notification inbox and reliable reading

> Execute inline using superpowers:executing-plans. Approved direction: daily sections, redesigned notification cards and repair opening notifications. Preserve unrelated cutoff work. No commits or pushes without authorization.

## Design

Group existing cursor pages by Asia/Ho_Chi_Minh calendar dates, with Hôm nay/Hôm qua/date separators. Compact cards use semantic icon accents, readable titles, two-line previews, receipt times and unread markers. Tapping opens a native detail sheet with persisted content immediately; mark-read is independent and retryable. The sheet links to the existing booking/trip/fare destination without redundant preflight queries; destination screens retain API authorization. Keep Apollo and 20-item pages, deduplicate appended IDs, separate loading states and retain items on fetch-more failure. No backend/schema changes.

## Tasks

- [x] Add regression tests for Vietnam midnight/page grouping and opening while mark-read fails.
- [x] Implement typed inbox helpers/hook, compact card, detail sheet and SectionList screen.
- [x] Verify focused notification regressions, TypeScript and changed-file lint; native device acceptance remains separate.
