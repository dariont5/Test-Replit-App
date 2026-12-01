import { randomUUID } from "node:crypto";
import { Router, type IRouter } from "express";
import { desc, eq, ilike, or, sql } from "drizzle-orm";
import { coasTable, db, samplesTable, testResultsTable } from "@workspace/db";
import {
  GenerateCoaBody,
  GenerateCoaParams,
  GenerateCoaResponse,
  GetCoaParams,
  GetCoaResponse,
  GetSampleResponse,
  ListCoasQueryParams,
  ListCoasResponse,
} from "@workspace/api-zod";
import { sampleCodeForId, sampleToPayload } from "../lib/sample-data";

const router: IRouter = Router();

router.get("/coas", async (req, res): Promise<void> => {
  const query = ListCoasQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const search = query.data.search?.trim();
  const searchCondition = search
    ? or(
        ilike(coasTable.coaNumber, `%${search}%`),
        sql`${coasTable.sampleSnapshot}::text ilike ${`%${search}%`}`,
      )
    : undefined;
  const records = await db
    .select()
    .from(coasTable)
    .where(searchCondition)
    .orderBy(desc(coasTable.createdAt));
  const payload = records.map((coa) => {
    const sample = GetSampleResponse.parse(coa.sampleSnapshot);
    return {
      id: coa.id,
      sampleId: coa.sampleId,
      coaNumber: coa.coaNumber,
      issuedDate: coa.issuedDate,
      sampleCode: sampleCodeForId(sample.id),
      productName: sample.productName,
      sampleType: sample.sampleType,
      customer: sample.customer,
      createdAt: coa.createdAt,
    };
  });
  res.json(ListCoasResponse.parse(payload));
});

router.get("/coas/:id", async (req, res): Promise<void> => {
  const params = GetCoaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [record] = await db
    .select()
    .from(coasTable)
    .where(eq(coasTable.id, params.data.id))
    .limit(1);
  if (!record) {
    res.status(404).json({ error: "COA not found" });
    return;
  }

  const payload = {
    id: record.id,
    sampleId: record.sampleId,
    coaNumber: record.coaNumber,
    issuedDate: record.issuedDate,
    approvedBy: record.approvedBy,
    reportNotes: record.reportNotes,
    sample: GetSampleResponse.parse(record.sampleSnapshot),
    createdAt: record.createdAt,
  };
  res.json(GetCoaResponse.parse(payload));
});

router.post("/samples/:id/coas", async (req, res): Promise<void> => {
  const params = GenerateCoaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = GenerateCoaBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid COA payload");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [sampleRecord] = await db
    .select()
    .from(samplesTable)
    .where(eq(samplesTable.id, params.data.id))
    .limit(1);
  if (!sampleRecord) {
    res.status(404).json({ error: "Sample not found" });
    return;
  }

  const results = await db
    .select()
    .from(testResultsTable)
    .where(eq(testResultsTable.sampleId, sampleRecord.id))
    .orderBy(testResultsTable.id);
  if (!results.length) {
    res.status(400).json({ error: "Add at least one test result before generating a COA" });
    return;
  }

  const sample = sampleToPayload(sampleRecord, results);
  const issuedDate = parsed.data.issuedDate ?? new Date().toISOString().slice(0, 10);
  const coaNumber = `COA-${issuedDate.slice(0, 4)}-${randomUUID().slice(0, 8).toUpperCase()}`;
  const [record] = await db
    .insert(coasTable)
    .values({
      sampleId: sampleRecord.id,
      coaNumber,
      issuedDate,
      approvedBy: parsed.data.approvedBy ?? null,
      reportNotes: parsed.data.reportNotes ?? null,
      sampleSnapshot: sample,
    })
    .returning();

  const payload = {
    id: record.id,
    sampleId: record.sampleId,
    coaNumber: record.coaNumber,
    issuedDate: record.issuedDate,
    approvedBy: record.approvedBy,
    reportNotes: record.reportNotes,
    sample,
    createdAt: record.createdAt,
  };
  res.status(201).json(GenerateCoaResponse.parse(payload));
});

export default router;
