export function getBorrowerId(
  borrowerId: string | { _id?: unknown } | { toString(): string },
): string {
  if (typeof borrowerId === 'object' && borrowerId !== null && '_id' in borrowerId) {
    return String(borrowerId._id);
  }
  return String(borrowerId);
}
