const DOCUMENT_REVIEW_NOTICES = new Set([
  'driver.document.approved',
  'driver.document.rejected',
  'vehicle.document.approved',
  'vehicle.document.rejected',
]);

/** An admin approved or rejected the driver's papers or a vehicle's papers. */
export function isDocumentReviewNotice(type: unknown): boolean {
  return typeof type === 'string' && DOCUMENT_REVIEW_NOTICES.has(type);
}
