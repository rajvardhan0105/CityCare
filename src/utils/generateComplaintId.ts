export function formatComplaintId(sequenceNumber: number, year = new Date().getFullYear()): string {
  const padded = String(Math.max(1, sequenceNumber)).padStart(4, "0");
  return `CC-${year}-${padded}`;
}

export function generateDraftUploadId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `DRAFT-${Date.now()}-${rand}`;
}
