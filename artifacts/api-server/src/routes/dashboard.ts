import { Router, type IRouter } from "express";
import { desc, inArray } from "drizzle-orm";
import { coasTable, db, samplesTable, testResultsTable } from "@workspace/db";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";
import { sampleToPayload } from "../lib/sample-data";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const samples = await db
    .select()
    .from(samplesTable)
    .orderBy(desc(samplesTable.createdAt));
  const coas = await db.select({ id: coasTable.id }).from(coasTable);
  const recent = samples.slice(0, 5);
  const ids = recent.map((sample) => sample.id);
  const results = ids.length
    ? await db
        .select()
        .from(testResultsTable)
        .where(inArray(testResultsTable.sampleId, ids))
        .orderBy(testResultsTable.id)
    : [];
  const resultsBySample = new Map<
    number,
    (typeof results)[number][]
  >();
  for (const result of results) {
    const current = resultsBySample.get(result.sampleId) ?? [];
    current.push(result);
    resultsBySample.set(result.sampleId, current);
  }

  const payload = {
    totalSamples: samples.length,
    activeSamples: samples.filter((sample) => sample.status !== "completed").length,
    completedSamples: samples.filter((sample) => sample.status === "completed").length,
    totalCoas: coas.length,
    recentSamples: recent.map((sample) =>
      sampleToPayload(sample, resultsBySample.get(sample.id) ?? []),
    ),
  };
  res.json(GetDashboardSummaryResponse.parse(payload));
});

export default router;
