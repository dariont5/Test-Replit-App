import { db, samplesTable, testResultsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export function sampleCodeForId(id: number): string {
  return `SMP-${String(id).padStart(5, "0")}`;
}

export function sampleToPayload(
  sample: typeof samplesTable.$inferSelect,
  results: (typeof testResultsTable.$inferSelect)[],
) {
  return {
    id: sample.id,
    sampleCode: sampleCodeForId(sample.id),
    productName: sample.productName,
    sampleType: sample.sampleType,
    lotNumber: sample.lotNumber,
    customer: sample.customer,
    receivedDate: sample.receivedDate,
    testDate: sample.testDate,
    status: sample.status,
    notes: sample.notes,
    attributes: sample.attributes ?? {},
    results: results.map((result) => ({
      id: result.id,
      testName: result.testName,
      method: result.method,
      resultValue: result.resultValue,
      unit: result.unit,
      specification: result.specification,
      outcome: result.outcome,
    })),
    createdAt: sample.createdAt,
  };
}

export async function getSamplePayload(id: number) {
  const [sample] = await db
    .select()
    .from(samplesTable)
    .where(eq(samplesTable.id, id))
    .limit(1);

  if (!sample) {
    return null;
  }

  const results = await db
    .select()
    .from(testResultsTable)
    .where(eq(testResultsTable.sampleId, id))
    .orderBy(testResultsTable.id);

  return sampleToPayload(sample, results);
}
