import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { jsPDF } from 'jspdf';
import { Link, Route, Switch, useLocation } from 'wouter';
import {
  Activity, ArrowLeft, ArrowUpRight, Beaker, ChevronRight, CircleAlert, ClipboardList,
  Download, FileBadge, FilePlus2, FlaskConical, Menu, Plus, RefreshCw, Search,
  Trash2, X,
} from 'lucide-react';
import {
  getGetCoaQueryKey, getGetDashboardSummaryQueryKey, getGetSampleQueryKey, getListCoasQueryKey, getListSamplesQueryKey,
  useCreateSample, useDeleteSample, useGenerateCoa, useGetCoa, useGetDashboardSummary, useGetSample,
  useHealthCheck, useListCoas, useListSamples, useUpdateSample,
} from '@workspace/api-client-react';
import type { Coa, Sample, SampleInput, TestResultInput } from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 12_000, retry: 1 } } });

const dateFmt = (value?: string | null) => value ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value + (value.length === 10 ? 'T12:00:00' : ''))) : '—';
const statusText = (status: string) => status.replace('_', ' ');
const today = () => new Date().toISOString().slice(0, 10);

function Shell({ children, active }: { children: ReactNode; active: string }) {
  const [open, setOpen] = useState(false);
  const [health, setHealth] = useState(true);
  const check = useHealthCheck({ query: { refetchInterval: 60_000 } });
  useEffect(() => { if (check.data?.status) setHealth(check.data.status === 'ok' || check.data.status === 'healthy'); else if (check.isError) setHealth(false); }, [check.data, check.isError]);
  const nav = [
    { href: '/', title: 'Overview', icon: Activity },
    { href: '/samples', title: 'Sample register', icon: FlaskConical },
    { href: '/coas', title: 'COA bank', icon: FileBadge },
  ];
  return <div className="app-shell">
    {open && <button className="modal-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} style={{ border: 0, zIndex: 10 }} />}
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <Link href="/" className="brand" onClick={() => setOpen(false)}>
        <div className="brand-mark">S/</div><div><div className="brand-title">Sample &amp; COA</div><div className="brand-sub">Laboratory workspace</div></div>
      </Link>
      <div className="nav-label">Workspace</div>
      <nav>{nav.map(({ href, title, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${active === href ? 'active' : ''}`} data-testid={`link-${title.toLowerCase().replaceAll(' ', '-')}`}><Icon size={16} strokeWidth={1.8} />{title}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="lab-status"><i className="status-dot" style={{ background: health ? undefined : '#d48a73' }} />{health ? 'Lab systems operational' : check.isLoading ? 'Checking lab systems' : 'API unavailable'}</div><div className="sidebar-note">Sample records and certificate snapshots are stored securely in your workspace.</div></div>
    </aside>
    <div className="main-area">
      <header className="topbar"><div className="crumb"><button className="row-action mobile-toggle" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={18} /></button><span>Laboratory</span><ChevronRight size={13} /><strong>{active === '/' ? 'Overview' : active === '/coas' ? 'COA bank' : active.startsWith('/samples/') ? 'Sample record' : 'Sample register'}</strong></div><div className="top-meta"><i />INTERNAL WORKSPACE <span>·</span> UTC</div></header>
      {children}
    </div>
  </div>;
}

function PageHead({ kicker, title, subtitle, action }: { kicker: string; title: string; subtitle: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{kicker}</div><h1>{title}</h1><p className="subtitle">{subtitle}</p></div>{action}</div>;
}

function Metric({ label, value, foot }: { label: string; value: number | string; foot: string }) {
  return <div className="metric"><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-foot">{foot}</div></div>;
}

function Status({ value }: { value: string }) {
  return <span className={`status-pill status-${value}`}>{statusText(value)}</span>;
}

function LoadingRows() {
  return <div aria-label="Loading records">{[0, 1, 2, 3, 4].map((n) => <div className="skeleton" key={n} />)}</div>;
}

function LoadError({ retry }: { retry: () => void }) {
  return <div className="error-state"><div className="empty-icon"><CircleAlert size={18} /></div><strong>Could not load records</strong><p>Check your connection and try again.</p><button className="button small" onClick={retry}><RefreshCw size={13} /> Retry</button></div>;
}

function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><ClipboardList size={18} /></div><strong>{title}</strong><p>{text}</p>{action}</div>;
}

function SampleTable({ samples }: { samples: Sample[] }) {
  if (!samples.length) return <Empty title="No samples found" text="Try a different search or register your first sample." />;
  return <div className="table-wrap"><table><thead><tr><th>Sample</th><th>Product / type</th><th>Customer</th><th>Received</th><th>Tests</th><th>Status</th><th /></tr></thead><tbody>
    {samples.map((sample) => <tr key={sample.id} data-testid={`row-sample-${sample.id}`}>
      <td><Link href={`/samples/${sample.id}`} className="code-link">{sample.sampleCode}<ArrowUpRight size={11} style={{ verticalAlign: 'middle', marginLeft: 4 }} /></Link><div className="sub-cell">Lot {sample.lotNumber || 'not assigned'}</div></td>
      <td><div className="primary-cell">{sample.productName}</div><div className="sub-cell">{sample.sampleType}</div></td>
      <td>{sample.customer || <span className="sub-cell">—</span>}</td><td>{dateFmt(sample.receivedDate)}</td><td><span className="mono">{sample.results?.length ?? 0}</span></td><td><Status value={sample.status} /></td>
      <td><Link href={`/samples/${sample.id}`} className="row-action" aria-label={`View ${sample.sampleCode}`}><ChevronRight size={16} /></Link></td>
    </tr>)}
  </tbody></table></div>;
}

function SampleList({ dashboard = false }: { dashboard?: boolean }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const params = useMemo(() => ({ ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status } : {}) }), [search, status]);
  const samples = useListSamples(params);
  const summary = useGetDashboardSummary();
  const [, navigate] = useLocation();
  return <main className="content">
    <PageHead kicker={dashboard ? 'Lab pulse · Sample operations' : 'Records · Physical samples'} title={dashboard ? 'Good morning, lab team.' : 'Sample register'} subtitle={dashboard ? 'A clear view of what’s in the lab and what’s ready to certify.' : 'Find, review, and update samples moving through the lab.'}
      action={<button className="button primary" onClick={() => navigate('/samples/new')} data-testid="button-new-sample"><Plus size={15} /> Register sample</button>} />
    {dashboard && <section className="metrics">
      {summary.isLoading ? [1,2,3,4].map((x) => <div className="metric" key={x}><div className="skeleton" /></div>) : <>
        <Metric label="Samples logged" value={summary.data?.totalSamples ?? '—'} foot="All records in workspace" />
        <Metric label="In the lab" value={summary.data?.activeSamples ?? '—'} foot="Received or testing underway" />
        <Metric label="Completed" value={summary.data?.completedSamples ?? '—'} foot="Results recorded" />
        <Metric label="COAs issued" value={summary.data?.totalCoas ?? '—'} foot="Saved certificate snapshots" />
      </>}
    </section>}
    <section className="panel">
      <div className="panel-head"><div><div className="panel-title">{dashboard ? 'Recent sample activity' : 'All samples'}</div><div className="panel-kicker">{dashboard ? 'Latest records entering the workflow' : 'Search by sample code, product, customer, or lot'}</div></div>
        <div className="toolbar"><label className="search-box"><Search size={15} /><input type="search" placeholder="Search samples…" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search samples" data-testid="input-search-samples" /></label>
          {!dashboard && <select className="filter-select" aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} data-testid="select-sample-status"><option value="">All statuses</option><option value="received">Received</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select>}
          {dashboard && <Link href="/samples" className="button small">View register <ArrowUpRight size={13} /></Link>}
        </div>
      </div>
      {samples.isLoading ? <LoadingRows /> : samples.isError ? <LoadError retry={() => samples.refetch()} /> : <SampleTable samples={(dashboard ? (summary.data?.recentSamples ?? samples.data ?? []) : (samples.data ?? [])).slice(0, dashboard ? 6 : undefined)} />}
      {!samples.isLoading && !samples.isError && !dashboard && samples.data?.length ? <div style={{ borderTop: '1px solid hsl(var(--border))', padding: '12px 18px', color: '#87918b', font: '10px var(--app-font-mono)' }}>{samples.data.length} RECORD{samples.data.length === 1 ? '' : 'S'} FOUND</div> : null}
    </section>
    {dashboard && <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Link href="/coas" className="panel" style={{ padding: 18, flex: '1 1 250px', textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 13 }}><div className="empty-icon" style={{ margin: 0 }}><FileBadge size={18} /></div><div><div className="panel-title">COA Bank</div><div className="panel-kicker">Retrieve existing certificate snapshots</div></div><ArrowUpRight size={15} style={{ marginLeft: 'auto', color: '#688078' }} /></Link>
      <Link href="/samples" className="panel" style={{ padding: 18, flex: '1 1 250px', textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 13 }}><div className="empty-icon" style={{ margin: 0 }}><Beaker size={18} /></div><div><div className="panel-title">Sample register</div><div className="panel-kicker">Track work from receipt to release</div></div><ArrowUpRight size={15} style={{ marginLeft: 'auto', color: '#688078' }} /></Link>
    </div>}
  </main>;
}

function emptyResult(): TestResultInput { return { testName: '', method: '', resultValue: '', unit: '', specification: '', outcome: 'not-tested' }; }
type SampleDraft = { productName: string; sampleType: string; lotNumber: string; customer: string; receivedDate: string; testDate: string; status: 'received' | 'in_progress' | 'completed'; notes: string };
type SampleAttribute = { name: string; value: string };

function attributeRowsFromSample(attributes?: Record<string, unknown>): SampleAttribute[] {
  const rows = Object.entries(attributes ?? {}).map(([name, value]) => ({
    name,
    value: value == null ? '' : typeof value === 'string' ? value : JSON.stringify(value),
  }));
  while (rows.length < 4) rows.push({ name: `Att${rows.length + 1}`, value: '' });
  return rows;
}

function SampleEditor({ id }: { id?: number }) {
  const [, navigate] = useLocation();
  const isNew = !id;
  const sampleQuery = useGetSample(id ?? 0, { query: { enabled: !!id, queryKey: getGetSampleQueryKey(id ?? 0) } });
  const sample = sampleQuery.data;
  const qc = useQueryClient();
  const create = useCreateSample();
  const update = useUpdateSample();
  const remove = useDeleteSample();
  const generate = useGenerateCoa();
  const [draft, setDraft] = useState<SampleDraft>({ productName: '', sampleType: '', lotNumber: '', customer: '', receivedDate: today(), testDate: '', status: 'received', notes: '' });
  const [results, setResults] = useState<TestResultInput[]>([]);
  const [attributeRows, setAttributeRows] = useState<SampleAttribute[]>(() => attributeRowsFromSample());
  const [dirty, setDirty] = useState(false);
  const [initialized, setInitialized] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [coaModal, setCoaModal] = useState(false);
  const [approvedBy, setApprovedBy] = useState('');
  const [reportNotes, setReportNotes] = useState('');

  useEffect(() => {
    if (sample && initialized !== sample.id) {
      setDraft({ productName: sample.productName, sampleType: sample.sampleType, lotNumber: sample.lotNumber ?? '', customer: sample.customer ?? '', receivedDate: sample.receivedDate.slice(0, 10), testDate: sample.testDate?.slice(0, 10) ?? '', status: sample.status, notes: sample.notes ?? '' });
      setResults(sample.results.map(({ testName, method, resultValue, unit, specification, outcome }) => ({ testName, method, resultValue, unit, specification, outcome })));
      setAttributeRows(attributeRowsFromSample(sample.attributes));
      setDirty(false);
      setInitialized(sample.id);
    }
  }, [sample, initialized]);
  const setField = (key: keyof SampleDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };
  const patchResult = (index: number, key: keyof TestResultInput, value: string) => {
    setResults((prev) => prev.map((row, i) => i === index ? { ...row, [key]: value } : row));
    setDirty(true);
  };
  const patchAttribute = (index: number, key: keyof SampleAttribute, value: string) => {
    setAttributeRows((prev) => prev.map((row, i) => i === index ? { ...row, [key]: value } : row));
    setDirty(true);
  };
  const payload = (): SampleInput => ({
    ...draft,
    lotNumber: draft.lotNumber || null,
    customer: draft.customer || null,
    testDate: draft.testDate || null,
    notes: draft.notes || null,
    attributes: Object.fromEntries(attributeRows
      .filter((row) => row.name.trim() && row.value.trim())
      .map((row) => [row.name.trim(), row.value.trim()])),
    results,
  });
  const save = () => {
    setError('');
    if (!draft.productName.trim() || !draft.sampleType.trim()) { setError('Product name and sample type are required.'); return; }
    if (results.some((row) => !row.testName.trim())) { setError('Each test result needs a test name.'); return; }
    if (isNew) create.mutate({ data: payload() }, { onSuccess: async (created) => { setDirty(false); await Promise.all([qc.invalidateQueries({ queryKey: getListSamplesQueryKey() }), qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() })]); navigate(`/samples/${created.id}`); }, onError: () => setError('Sample could not be created. Please check the fields and retry.') });
    else update.mutate({ id: id!, data: payload() }, { onSuccess: async (updated) => { setDirty(false); qc.setQueryData(getGetSampleQueryKey(id!), updated); await Promise.all([qc.invalidateQueries({ queryKey: getListSamplesQueryKey() }), qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() })]); }, onError: () => setError('Changes could not be saved. Please retry.') });
  };
  const issueCoa = () => generate.mutate({ id: id!, data: { approvedBy: approvedBy || null, reportNotes: reportNotes || null } }, { onSuccess: async (coa) => { setCoaModal(false); await Promise.all([qc.invalidateQueries({ queryKey: getListCoasQueryKey() }), qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() })]); downloadCoa(coa); }, onError: () => setError('The certificate could not be generated. Confirm the sample has completed test results.') });
  const generateCoa = () => {
    if (dirty && id) {
      setError('');
      update.mutate({ id, data: payload() }, {
        onSuccess: async (updated) => {
          qc.setQueryData(getGetSampleQueryKey(id), updated);
          await Promise.all([
            qc.invalidateQueries({ queryKey: getListSamplesQueryKey() }),
            qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() }),
          ]);
          setDirty(false);
          issueCoa();
        },
        onError: () => setError('Changes could not be saved. The certificate was not issued. Please retry.'),
      });
      return;
    }
    issueCoa();
  };
  const canCreateCoa = !isNew && sample?.status === 'completed';
  if (!isNew && sampleQuery.isLoading) return <main className="content"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></main>;
  if (!isNew && (sampleQuery.isError || !sample)) return <main className="content"><LoadError retry={() => sampleQuery.refetch()} /></main>;

  return <main className="content">
    <PageHead kicker={isNew ? 'Intake · New record' : `Sample record · ${sample?.sampleCode}`} title={isNew ? 'Register a sample' : sample?.productName ?? 'Sample details'} subtitle={isNew ? 'Capture the identifying details and initial test results.' : `Received ${dateFmt(sample?.receivedDate)} · ${sample?.sampleType ?? ''}`}
      action={<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="button" onClick={() => navigate('/samples')}><ArrowLeft size={14} /> Back to register</button>{canCreateCoa && <button className="button primary" onClick={() => setCoaModal(true)}><FilePlus2 size={14} /> Generate COA</button>}</div>} />
    {error && <div className="alert">{error}</div>}
    <div className="detail-grid">
      <section className="panel">
        <div className="panel-head"><div><div className="panel-title">Sample information</div><div className="panel-kicker">Record identity, ownership, and workflow status</div></div>{!isNew && <Status value={draft.status} />}</div>
        <div className="section-pad">
          <div className="field-grid">
            {!isNew && <div className="field"><label>Sample code</label><input value={sample?.sampleCode ?? ''} readOnly /></div>}
            <div className={`field ${isNew ? '' : ''}`}><label>Product name *</label><input value={draft.productName} onChange={(e) => setField('productName', e.target.value)} placeholder="e.g. Citrus hand wash" data-testid="input-product-name" /></div>
            <div className="field"><label>Sample type *</label><input value={draft.sampleType} onChange={(e) => setField('sampleType', e.target.value)} placeholder="e.g. Finished product" data-testid="input-sample-type" /></div>
            <div className="field"><label>Lot number</label><input value={draft.lotNumber} onChange={(e) => setField('lotNumber', e.target.value)} placeholder="Lot or batch reference" /></div>
            <div className="field"><label>Customer</label><input value={draft.customer} onChange={(e) => setField('customer', e.target.value)} placeholder="Customer or account" /></div>
            <div className="field"><label>Received date</label><input type="date" value={draft.receivedDate} onChange={(e) => setField('receivedDate', e.target.value)} /></div>
            <div className="field"><label>Test date</label><input type="date" value={draft.testDate} onChange={(e) => setField('testDate', e.target.value)} /></div>
            <div className="field"><label>Workflow status</label><select value={draft.status} onChange={(e) => setField('status', e.target.value)}><option value="received">Received</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></div>
            <div className="field wide"><label>Lab notes</label><textarea value={draft.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Handling notes, observations, or context for the lab…" /></div>
            <div className="field wide">
              <label>Sample attributes</label>
              <div style={{ display: 'grid', gap: 8 }}>
                {attributeRows.map((row, index) => <div key={`${row.name}-${index}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 0.8fr) minmax(120px, 1.2fr) 30px', gap: 8 }}>
                  <input aria-label={`Attribute name ${index + 1}`} placeholder={`Att${index + 1}`} value={row.name} onChange={(e) => patchAttribute(index, 'name', e.target.value)} data-testid={`input-attribute-name-${index + 1}`} />
                  <input aria-label={`Attribute value ${index + 1}`} placeholder="Value" value={row.value} onChange={(e) => patchAttribute(index, 'value', e.target.value)} data-testid={`input-attribute-value-${index + 1}`} />
                  <button className="row-action" aria-label={`Remove attribute ${index + 1}`} onClick={() => { setAttributeRows((prev) => prev.filter((_, i) => i !== index)); setDirty(true); }}><X size={13} /></button>
                </div>)}
                <button className="button small" style={{ justifySelf: 'start' }} onClick={() => { setAttributeRows((prev) => [...prev, { name: `Att${prev.length + 1}`, value: '' }]); setDirty(true); }} data-testid="button-add-attribute"><Plus size={13} /> Add attribute</button>
              </div>
            </div>
          </div>
          <div className="detail-actions"><button className="button primary" onClick={save} disabled={create.isPending || update.isPending} data-testid="button-save-sample">{create.isPending || update.isPending ? 'Saving…' : isNew ? 'Create sample record' : 'Save changes'}</button></div>
        </div>
      </section>
      <section className="panel">
        <div className="result-header"><div><div className="panel-title">Test results</div><div className="panel-kicker">Values saved into this record and COA snapshot</div></div><button className="button small" onClick={() => setResults((prev) => [...prev, emptyResult()])} data-testid="button-add-result"><Plus size={13} /> Add test</button></div>
        {results.length === 0 ? <Empty title="No results recorded" text="Add a test to build the sample’s result set." action={<button className="button small" onClick={() => setResults([emptyResult()])}><Plus size={13} /> Add first test</button>} /> :
          <div className="table-wrap"><table className="results-table"><thead><tr><th>Test</th><th>Value</th><th>Specification</th><th>Outcome</th><th /></tr></thead><tbody>
            {results.map((row, index) => <tr key={index}><td><input className="inline-input" aria-label="Test name" placeholder="Test name" value={row.testName} onChange={(e) => patchResult(index, 'testName', e.target.value)} /><input className="inline-input" aria-label="Method" placeholder="Method" value={row.method ?? ''} onChange={(e) => patchResult(index, 'method', e.target.value)} style={{ display: 'block', color: '#89928d', fontSize: 10 }} /></td>
              <td><div style={{ display: 'flex', alignItems: 'center' }}><input className="inline-input" aria-label="Result value" placeholder="Value" value={row.resultValue} onChange={(e) => patchResult(index, 'resultValue', e.target.value)} style={{ width: 72 }} /><input className="inline-input" aria-label="Unit" placeholder="Unit" value={row.unit ?? ''} onChange={(e) => patchResult(index, 'unit', e.target.value)} style={{ width: 56 }} /></div></td>
              <td><input className="inline-input" aria-label="Specification" placeholder="Specification" value={row.specification ?? ''} onChange={(e) => patchResult(index, 'specification', e.target.value)} /></td>
              <td><select className="filter-select" value={row.outcome} onChange={(e) => patchResult(index, 'outcome', e.target.value)}><option value="not-tested">Not tested</option><option value="pass">Pass</option><option value="fail">Fail</option><option value="inconclusive">Inconclusive</option></select></td>
              <td><button className="row-action" aria-label={`Remove test ${index + 1}`} onClick={() => setResults((prev) => prev.filter((_, i) => i !== index))}><Trash2 size={14} /></button></td>
            </tr>)}
          </tbody></table></div>}
      </section>
    </div>
    {!isNew && <div className="detail-actions" style={{ justifyContent: 'space-between', marginTop: 14 }}><span className="mono" style={{ color: '#89928d', fontSize: 10 }}>RECORD CREATED {dateFmt(sample?.createdAt)}</span><button className="button danger small" disabled={remove.isPending} onClick={() => { if (window.confirm('Delete this sample record? Samples with issued COAs cannot be deleted.')) remove.mutate({ id: id! }, { onSuccess: async () => { await Promise.all([qc.invalidateQueries({ queryKey: getListSamplesQueryKey() }), qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() })]); navigate('/samples'); }, onError: () => setError('This sample could not be deleted. Issued certificates may prevent deletion.') }); }}><Trash2 size={13} /> Delete sample</button></div>}
    {coaModal && <div className="modal-backdrop" role="presentation" onClick={() => setCoaModal(false)}><div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">Certificate snapshot</div><div className="modal-title">Issue a COA</div><div className="modal-desc">A permanent snapshot will be stored in the COA Bank.</div></div><button className="x-button" onClick={() => setCoaModal(false)} aria-label="Close"><X size={18} /></button></div><div className="modal-body"><div className="field-grid"><div className="field"><label>Approved by</label><input value={approvedBy} onChange={(e) => setApprovedBy(e.target.value)} placeholder="Approver name" /></div><div className="field"><label>Issued date</label><input type="date" value={today()} readOnly /></div><div className="field wide"><label>Report notes</label><textarea value={reportNotes} onChange={(e) => setReportNotes(e.target.value)} placeholder="Optional notes included on the certificate" /></div></div></div><div className="modal-footer"><button className="button" onClick={() => setCoaModal(false)}>Cancel</button><button className="button primary" disabled={generate.isPending} onClick={generateCoa}><FilePlus2 size={14} />{generate.isPending ? 'Issuing…' : 'Issue certificate'}</button></div></div></div>}
  </main>;
}

function makePdf(coa: Coa): Blob {
  const sample = coa.sample;
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 46;
  const contentWidth = pageWidth - margin * 2;
  const detailGap = 24;
  const detailWidth = (contentWidth - detailGap) / 2;
  let y = margin;

  const writeLabel = (label: string, value: string, x: number, top: number, width: number) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(112, 124, 119);
    pdf.text(label.toUpperCase(), x, top);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(39, 48, 45);
    const lines = pdf.splitTextToSize(value || '—', width);
    pdf.text(lines, x, top + 14);
    return top + 14 + lines.length * 12;
  };

  const drawTableHeader = () => {
    const widths = [contentWidth * 0.2, contentWidth * 0.17, contentWidth * 0.17, contentWidth * 0.29, contentWidth * 0.17];
    const headings = ['Test', 'Method', 'Result', 'Specification', 'Outcome'];
    pdf.setFillColor(35, 84, 76);
    pdf.rect(margin, y, contentWidth, 25, 'F');
    let x = margin;
    headings.forEach((heading, index) => {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7);
      pdf.setTextColor(255, 255, 255);
      pdf.text(heading.toUpperCase(), x + 6, y + 16);
      x += widths[index];
    });
    y += 25;
    return widths;
  };

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(35, 84, 76);
  pdf.text('SAMPLE & CO.  /  ANALYTICAL LABORATORY', margin, y + 8);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(112, 124, 119);
  pdf.text(`CERTIFICATE ${coa.coaNumber}`, pageWidth - margin, y + 8, { align: 'right' });
  y += 33;
  pdf.setDrawColor(219, 224, 218);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 28;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(22);
  pdf.setTextColor(33, 46, 43);
  pdf.text('Certificate of Analysis', margin, y);
  y += 16;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(112, 124, 119);
  pdf.text(`Issued ${dateFmt(coa.issuedDate)}  ·  Sample record snapshot`, margin, y + 2);
  y += 34;

  const fields: [string, string][] = [
    ['Sample code', sample.sampleCode],
    ['Product', sample.productName],
    ['Sample type', sample.sampleType],
    ['Lot number', sample.lotNumber || '—'],
    ['Customer', sample.customer || '—'],
    ['Received', dateFmt(sample.receivedDate)],
    ['Test date', dateFmt(sample.testDate)],
  ];
  for (let index = 0; index < fields.length; index += 2) {
    const leftHeight = writeLabel(fields[index][0], fields[index][1], margin, y, detailWidth);
    const rightHeight = fields[index + 1]
      ? writeLabel(fields[index + 1][0], fields[index + 1][1], margin + detailWidth + detailGap, y, detailWidth)
      : y;
    y = Math.max(leftHeight, rightHeight) + 13;
  }

  const attributes = Object.entries(sample.attributes ?? {}).filter(([, value]) => value != null && String(value).trim());
  if (attributes.length) {
    y += 2;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(35, 84, 76);
    pdf.text('SAMPLE ATTRIBUTES', margin, y);
    y += 13;
    for (const [name, value] of attributes) {
      const lines = pdf.splitTextToSize(`${name}: ${String(value)}`, contentWidth);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(59, 69, 65);
      pdf.text(lines, margin, y);
      y += lines.length * 12 + 2;
    }
    y += 9;
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.setTextColor(35, 84, 76);
  pdf.text('TEST RESULTS', margin, y);
  y += 11;
  let columnWidths = drawTableHeader();
  for (const result of sample.results ?? []) {
    const cells = [
      result.testName,
      result.method || '—',
      `${result.resultValue}${result.unit ? ` ${result.unit}` : ''}`,
      result.specification || '—',
      result.outcome.replace('-', ' ').toUpperCase(),
    ];
    const wrapped = cells.map((cell, index) => pdf.splitTextToSize(String(cell), columnWidths[index] - 12));
    const rowHeight = Math.max(28, ...wrapped.map((lines) => lines.length * 11 + 12));
    if (y + rowHeight > pageHeight - margin - 44) {
      pdf.addPage();
      y = margin;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(112, 124, 119);
      pdf.text(`${coa.coaNumber}  ·  Certificate continued`, margin, y + 8);
      y += 25;
      columnWidths = drawTableHeader();
    }
    pdf.setFillColor(247, 248, 245);
    pdf.setDrawColor(225, 229, 223);
    pdf.rect(margin, y, contentWidth, rowHeight, 'FD');
    let x = margin;
    wrapped.forEach((lines, index) => {
      pdf.setFont('helvetica', index === 4 && result.outcome === 'pass' ? 'bold' : 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(index === 4 && result.outcome === 'pass' ? 35 : 48, index === 4 && result.outcome === 'pass' ? 104 : 58, index === 4 && result.outcome === 'pass' ? 81 : 54);
      pdf.text(lines, x + 6, y + 15);
      x += columnWidths[index];
    });
    y += rowHeight;
  }

  y += 24;
  if (y > pageHeight - margin - 60) {
    pdf.addPage();
    y = margin + 20;
  }
  pdf.setDrawColor(219, 224, 218);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 20;
  writeLabel('Approved by', coa.approvedBy || 'Laboratory review', margin, y, detailWidth);
  writeLabel('Report notes', coa.reportNotes || '—', margin + detailWidth + detailGap, y, detailWidth);
  y += 40;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(112, 124, 119);
  pdf.text('This certificate reflects the sample and test data saved at the time it was issued.', margin, Math.min(y, pageHeight - margin));

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    pdf.setPage(page);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(130, 140, 135);
    pdf.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 22, { align: 'right' });
  }
  return pdf.output('blob');
}
function downloadCoa(coa: Coa) {
  const url = URL.createObjectURL(makePdf(coa));
  const link = document.createElement('a'); link.href = url; link.download = `${coa.coaNumber}.pdf`; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function CoaPreview({ coa }: { coa: Coa }) {
  const sample = coa.sample;
  return <div className="coa-paper">
    <div className="coa-topline"><div><div className="coa-brand">SAMPLE &amp; CO.</div><div className="coa-meta">ANALYTICAL LABORATORY</div></div><div style={{ textAlign: 'right' }}><div className="coa-label">Certificate no.</div><div className="mono" style={{ fontSize: 12, marginTop: 5 }}>{coa.coaNumber}</div></div></div>
    <div className="coa-title">Certificate of Analysis</div><div className="coa-meta">Issued {dateFmt(coa.issuedDate)} · Snapshot record</div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 22 }}><div><div className="coa-label">Product</div><div style={{ fontWeight: 600, fontSize: 12, marginTop: 4 }}>{sample.productName}</div></div><div><div className="coa-label">Sample code</div><div className="mono" style={{ fontSize: 11, marginTop: 4 }}>{sample.sampleCode}</div></div><div><div className="coa-label">Sample type</div><div style={{ fontSize: 11, marginTop: 4 }}>{sample.sampleType}</div></div><div><div className="coa-label">Lot / customer</div><div style={{ fontSize: 11, marginTop: 4 }}>{sample.lotNumber || '—'} · {sample.customer || '—'}</div></div></div>
    {Object.entries(sample.attributes ?? {}).length > 0 && <div style={{ marginTop: 18 }}><div className="coa-label">Sample attributes</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 7 }}>{Object.entries(sample.attributes).map(([name, value]) => <div key={name} style={{ border: '1px solid hsl(var(--border))', borderRadius: 7, padding: '6px 9px', fontSize: 10 }}><span style={{ color: '#89928d' }}>{name}</span><span style={{ marginLeft: 7, fontWeight: 600 }}>{String(value)}</span></div>)}</div></div>}
    <div className="coa-results"><table><thead><tr><th>Test</th><th>Result</th><th>Specification</th><th>Outcome</th></tr></thead><tbody>{sample.results.map((r) => <tr key={r.id}><td>{r.testName}<div className="sub-cell">{r.method || ''}</div></td><td>{r.resultValue} {r.unit || ''}</td><td>{r.specification || '—'}</td><td>{statusText(r.outcome)}</td></tr>)}</tbody></table></div>
    {coa.reportNotes && <div className="coa-meta" style={{ marginBottom: 14 }}>Report notes: {coa.reportNotes}</div>}
    <div className="coa-sign">Approved by {coa.approvedBy || 'Laboratory review'} · This document reflects the sample data at the time of issue.</div>
  </div>;
}

function CoaBank() {
  const [search, setSearch] = useState('');
  const params = useMemo(() => search.trim() ? { search: search.trim() } : {}, [search]);
  const coas = useListCoas(params);
  const [selected, setSelected] = useState<number | null>(null);
  const [downloadAfterLoad, setDownloadAfterLoad] = useState(false);
  const detail = useGetCoa(selected ?? 0, { query: { enabled: selected !== null, queryKey: getGetCoaQueryKey(selected ?? 0) } });
  useEffect(() => {
    if (downloadAfterLoad && detail.data) {
      downloadCoa(detail.data);
      setDownloadAfterLoad(false);
    }
  }, [downloadAfterLoad, detail.data]);
  return <main className="content">
    <PageHead kicker="Records · Issued certificates" title="COA Bank" subtitle="A searchable archive of issued certificates and their point-in-time sample snapshots." action={undefined} />
    <section className="panel"><div className="panel-head"><div><div className="panel-title">Certificate archive</div><div className="panel-kicker">Open a snapshot or download a PDF copy</div></div><label className="search-box"><Search size={15} /><input type="search" placeholder="Search certificates…" aria-label="Search certificates" value={search} onChange={(e) => setSearch(e.target.value)} data-testid="input-search-coas" /></label></div>
      {coas.isLoading ? <LoadingRows /> : coas.isError ? <LoadError retry={() => coas.refetch()} /> : coas.data?.length ? <div className="table-wrap"><table><thead><tr><th>Certificate</th><th>Product / sample</th><th>Customer</th><th>Issued</th><th>Type</th><th>Actions</th></tr></thead><tbody>{coas.data.map((coa) => <tr key={coa.id} data-testid={`row-coa-${coa.id}`}><td className="mono" style={{ color: '#326a5e' }}>{coa.coaNumber}<div className="sub-cell">{coa.sampleCode}</div></td><td><div className="primary-cell">{coa.productName}</div><div className="sub-cell">{coa.sampleType}</div></td><td>{coa.customer || '—'}</td><td>{dateFmt(coa.issuedDate)}</td><td><span className="tag">Snapshot</span></td><td><div style={{ display: 'flex', gap: 5 }}><button className="button small" onClick={() => { setDownloadAfterLoad(false); setSelected(coa.id); }} data-testid={`button-open-coa-${coa.id}`}><FileBadge size={13} /> Open</button><button className="button small" aria-label={`Download ${coa.coaNumber}`} onClick={() => { setDownloadAfterLoad(true); setSelected(coa.id); }}><Download size={13} /> PDF</button></div></td></tr>)}</tbody></table></div> : <Empty title="No certificates in the bank" text="Issued COAs will be stored here as retrievable snapshots." />}
      {!coas.isLoading && !coas.isError && coas.data?.length ? <div style={{ borderTop: '1px solid hsl(var(--border))', padding: '12px 18px', color: '#87918b', font: '10px var(--app-font-mono)' }}>{coas.data.length} STORED SNAPSHOT{coas.data.length === 1 ? '' : 'S'}</div> : null}
    </section>
    {selected !== null && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="modal" style={{ width: 'min(760px,100%)' }} onClick={(e) => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">Stored certificate · Snapshot</div><div className="modal-title">{detail.data?.coaNumber ?? 'Certificate'}</div><div className="modal-desc">Original values are preserved as issued.</div></div><button className="x-button" aria-label="Close snapshot" onClick={() => setSelected(null)}><X size={18} /></button></div>
      <div className="modal-body">{detail.isLoading ? <LoadingRows /> : detail.isError || !detail.data ? <LoadError retry={() => detail.refetch()} /> : <CoaPreview coa={detail.data} />}</div>
      <div className="modal-footer"><button className="button" onClick={() => setSelected(null)}>Close</button><button className="button primary" disabled={!detail.data} onClick={() => detail.data && downloadCoa(detail.data)}><Download size={14} /> Download PDF</button></div></div></div>}
  </main>;
}

function AppRoutes() {
  return <ErrorBoundary resetKey="sample-coa-router"><Switch>
    <Route path="/" component={() => <Shell active="/"><SampleList dashboard /></Shell>} />
    <Route path="/samples" component={() => <Shell active="/samples"><SampleList /></Shell>} />
    <Route path="/samples/new" component={() => <Shell active="/samples"><SampleEditor /></Shell>} />
    <Route path="/samples/:id">{(params) => <Shell active="/samples"><SampleEditor id={Number(params.id)} /></Shell>}</Route>
    <Route path="/coas" component={() => <Shell active="/coas"><CoaBank /></Shell>} />
    <Route component={() => <Shell active="/"><main className="content"><Empty title="Page not found" text="This workspace route does not exist." action={<Link href="/" className="button">Back to overview</Link>} /></main></Shell>} />
  </Switch></ErrorBoundary>;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><AppRoutes /><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;
