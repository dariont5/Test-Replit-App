import { Router, type IRouter } from "express";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import {
  coasTable,
  db,
  samplesTable,
  testResultsTable,
} from "@workspace/db";
import {
  CreateSampleBody,
  CreateSampleResponse,
  DeleteSampleParams,
  GetSampleParams,
  GetSampleResponse,
  ListSamplesQueryParams,
  ListSamplesResponse,
  UpdateSampleBody,
  UpdateSampleParams,
  UpdateSampleResponse,
} from "@workspace/api-zod";
import { sampleCodeForId, sampleToPayload } from "../lib/sample-data";

const router: IRouter = Router();

router.get("/samples", async (req, res): Promise<void> => {
  const query = ListSamplesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.status) {
    conditions.push(eq(samplesTable.status, query.data.status));
  }
  const search = query.data.search?.trim();
  if (search) {
    const pattern = `%${search}%`;
    const searchConditions = [
      ilike(samplesTable.productName, pattern),
      ilike(samplesTable.sampleType, pattern),
      ilike(samplesTable.lotNumber, pattern),
      ilike(samplesTable.customer, pattern),
    ];
    const codeMatch = /^SMP-(\d+)$/i.exec(search);
    if (codeMatch) {
      searchConditions.push(eq(samplesTable.id, Number(codeMatch[1])));
    }
    conditions.push(or(...searchConditions)!);
  }

  const samples = await db
    .select()
    .from(samplesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(samplesTable.createdAt));
  const ids = samples.map((sample) => sample.id);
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

  const payload = samples.map((sample) =>
    sampleToPayload(sample, resultsBySample.get(sample.id) ?? []),
  );
  res.json(ListSamplesResponse.parse(payload));
});

router.post("/samples", async (req, res): Promise<void> => {
  const parsed = CreateSampleBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid sample payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const results = data.results ?? [];
  const payload = await db.transaction(async (tx) => {
    const [sample] = await tx
      .insert(samplesTable)
      .values({
        productName: data.productName,
        sampleType: data.sampleType,
        lotNumber: data.lotNumber ?? null,
        customer: data.customer ?? null,
        receivedDate: data.receivedDate,
        testDate: data.testDate ?? null,
        status: data.status ?? (results.length ? "in_progress" : "received"),
        notes: data.notes ?? null,
        attributes: data.attributes ?? {},
      })
      .returning();

    const insertedResults = results.length
      ? await tx
          .insert(testResultsTable)
          .values(
            results.map((result) => ({
              sampleId: sample.id,
              testName: result.testName,
              method: result.method ?? null,
              resultValue: result.resultValue,
              unit: result.unit ?? null,
              specification: result.specification ?? null,
              outcome: result.outcome,
            })),
          )
          .returning()
      : [];

    return sampleToPayload(sample, insertedResults);
  });

  res.status(201).json(CreateSampleResponse.parse(payload));
});

router.get("/samples/:id", async (req, res): Promise<void> => {
  const params = GetSampleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [sample] = await db
    .select()
    .from(samplesTable)
    .where(eq(samplesTable.id, params.data.id))
    .limit(1);
  if (!sample) {
    res.status(404).json({ error: "Sample not found" });
    return;
  }

  const results = await db
    .select()
    .from(testResultsTable)
    .where(eq(testResultsTable.sampleId, sample.id))
    .orderBy(testResultsTable.id);
  res.json(GetSampleResponse.parse(sampleToPayload(sample, results)));
});

router.patch("/samples/:id", async (req, res): Promise<void> => {
  const params = UpdateSampleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSampleBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid sample update");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { results: updatedResults, ...fields } = parsed.data;
  const payload = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(samplesTable)
      .where(eq(samplesTable.id, params.data.id))
      .limit(1);
    if (!existing) {
      return null;
    }

    const [sample] = Object.keys(fields).length
      ? await tx
          .update(samplesTable)
          .set({ ...fields, updatedAt: new Date() })
          .where(eq(samplesTable.id, existing.id))
          .returning()
      : [existing];

    if (updatedResults !== undefined) {
      await tx
        .delete(testResultsTable)
        .where(eq(testResultsTable.sampleId, existing.id));
      if (updatedResults.length) {
        await tx.insert(testResultsTable).values(
          updatedResults.map((result) => ({
            sampleId: existing.id,
            testName: result.testName,
            method: result.method ?? null,
            resultValue: result.resultValue,
            unit: result.unit ?? null,
            specification: result.specification ?? null,
            outcome: result.outcome,
          })),
        );
      }
    }

    const results = await tx
      .select()
      .from(testResultsTable)
      .where(eq(testResultsTable.sampleId, existing.id))
      .orderBy(testResultsTable.id);
    return sampleToPayload(sample, results);
  });

  if (!payload) {
    res.status(404).json({ error: "Sample not found" });
    return;
  }
  res.json(UpdateSampleResponse.parse(payload));
});

router.delete("/samples/:id", async (req, res): Promise<void> => {
  const params = DeleteSampleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [sample] = await db
    .select({ id: samplesTable.id })
    .from(samplesTable)
    .where(eq(samplesTable.id, params.data.id))
    .limit(1);
  if (!sample) {
    res.status(404).json({ error: "Sample not found" });
    return;
  }

  const [issuedCoa] = await db
    .select({ id: coasTable.id })
    .from(coasTable)
    .where(eq(coasTable.sampleId, sample.id))
    .limit(1);
  if (issuedCoa) {
    res.status(409).json({ error: "Samples with issued COAs cannot be deleted" });
    return;
  }

  await db.delete(samplesTable).where(eq(samplesTable.id, sample.id));
  res.sendStatus(204);
});

export default router;
