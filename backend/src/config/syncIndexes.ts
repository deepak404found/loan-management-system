import { Payment } from '../modules/payment/payment.model.js';

/**
 * Removes duplicate payment rows that share the same UTR (keeps earliest by createdAt).
 * Required before unique index can be applied on legacy/test data.
 */
export async function dedupePaymentUtrs(): Promise<number> {
  const duplicates = await Payment.aggregate<{ _id: string; ids: { _id: string; createdAt: Date }[] }>([
    { $group: { _id: '$utrNumber', ids: { $push: { _id: '$_id', createdAt: '$createdAt' } }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);

  let removed = 0;

  for (const group of duplicates) {
    const sorted = [...group.ids].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
    const [, ...extras] = sorted;
    if (extras.length === 0) continue;

    const extraIds = extras.map((e) => e._id);
    const result = await Payment.deleteMany({ _id: { $in: extraIds } });
    removed += result.deletedCount ?? 0;
    console.warn(
      `Removed ${result.deletedCount} duplicate payment(s) for UTR "${group._id}" (kept earliest)`,
    );
  }

  return removed;
}

export async function syncDatabaseIndexes(): Promise<void> {
  const removed = await dedupePaymentUtrs();
  if (removed > 0) {
    console.warn(`Cleaned ${removed} duplicate payment record(s) before index sync`);
  }

  await Payment.syncIndexes();
  console.log('Database indexes synced');
}
