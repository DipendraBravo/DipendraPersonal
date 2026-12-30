export interface NoteItem {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  tags: string[];
  accent: string;
  body: string;
  relatedTool?: { label: string; route: string };
}

export const NOTES: NoteItem[] = [
  {
    slug: 'production-incident-rca-checklist',
    title: 'Production Incident RCA: A Practical SRE Checklist',
    description:
      'A repeatable root-cause-analysis workflow for production incidents — from triage and containment to permanent fix and prevention.',
    date: '2026-11-18',
    readingTime: '6 min read',
    tags: ['SRE', 'Incident Management', 'RCA', 'Java'],
    accent: '#1f4eff',
    body: `Every production incident teaches the same lesson: speed matters, but structure matters more. After years of leading escalation calls for US healthcare platforms, I rely on a repeatable RCA checklist that keeps the team calm and the fixes permanent.

## 1. Stabilize before you investigate

Your first job is not to find the bug. It is to stop customer impact.

- Confirm scope: which accounts, which endpoints, which regions?
- Check the latest deployments and config changes first — most incidents follow a change.
- Prefer reversible mitigation: rollback, feature flag off, traffic shift.
- Write down timestamps as you go. Later, the timeline becomes the backbone of the RCA.

## 2. Build a clear timeline

A strong incident report answers *when* at every step:

1. First symptom observed (and how it was detected).
2. Triage start and severity decision.
3. Mitigation applied and when impact stopped.
4. Root cause identified.
5. Permanent fix deployed.

> If your timeline has gaps, your RCA has gaps. Fill them with logs before writing conclusions.

## 3. Separate symptom, trigger, and root cause

These three get mixed up constantly:

- **Symptom:** what the user or monitoring saw (latency spike, 500s, aging transactions).
- **Trigger:** the event that exposed the issue (a traffic burst, a batch job, a config push).
- **Root cause:** the underlying defect that made the trigger dangerous (missing index, unbounded retry, null handling, leak).

Fixing the trigger feels fast, but incidents repeat until the root cause is fixed.

## 4. Use logs and metrics like a detective

When I look into a Java production incident, I check:

- **Graylog:** error patterns, stack traces, first occurrence, correlation IDs.
- **Grafana:** CPU, memory, thread pools, GC pauses, DB connection pools, queue depth.
- **Dynatrace / Observium:** slow transactions, dependency latency, network health.
- **Database:** slow queries, lock waits, long-running transactions.

Look for the first anomaly, not the loudest one. The loudest error is usually downstream of the real cause.

## 5. Write a permanent fix and a guardrail

A good permanent fix has two parts:

- **Code fix:** resolve the defect with a test that would have caught it.
- **Detection:** new alert or dashboard panel so the next occurrence is caught earlier.

## Quick checklist

- [ ] Customer impact stopped
- [ ] Timeline recorded with timestamps
- [ ] Root cause separated from trigger
- [ ] Permanent fix merged with tests
- [ ] Monitoring/alert added
- [ ] Short post-incident review shared with the team

Consistency beats heroics. A checklist you actually follow every time turns painful incidents into organizational knowledge.`,
    relatedTool: { label: 'Explore free utilities', route: '/utilities/pdf-to-word' },
  },
  {
    slug: 'spring-boot-observability-before-incidents',
    title: 'Spring Boot Observability: What to Log and Measure Before Incidents',
    description:
      'Practical observability checklist for Java and Spring Boot services — structured logs, key metrics, health checks and dashboards that actually help during an outage.',
    date: '2026-10-04',
    readingTime: '7 min read',
    tags: ['Spring Boot', 'Java', 'Observability', 'Grafana', 'Graylog'],
    accent: '#ff3b1f',
    body: `Observability is not a dashboard you build after the first outage. It is the set of signals you prepare before anything breaks, so that at 2 AM you can answer "what changed and who is affected?" in minutes, not hours.

## Logs that answer questions

Logging everything is noisy; logging nothing is blindness. Aim for structured, queryable logs.

- Always include a **correlation/request ID** so one request can be traced across services.
- Log **state transitions** (order created, payment queued, retry scheduled), not just exceptions.
- Use appropriate levels: \`ERROR\` means actionable, \`WARN\` means unexpected but recoverable, \`INFO\` tells a story.
- Never log secrets, tokens, or personal data.

In Spring Boot, a consistent pattern plus MDC gives your log platform (Graylog, ELK) something to group on:

\`\`\`java
try (MDC.MDCCloseable ignored = MDC.putCloseable("requestId", requestId)) {
    log.info("Processing transaction {}", transactionId);
    process(transactionId);
}
\`\`\`

## Metrics that matter

For every Java service, I want at least these dashboards:

1. **Traffic:** requests per second, by endpoint.
2. **Errors:** 4xx vs 5xx rate, exception counts.
3. **Latency:** p50, p95, p99 — averages hide the pain.
4. **Saturation:** CPU, heap, GC pauses, thread pool active count, DB connection pool usage.
5. **Dependencies:** database query time, external API latency and error rate.

Spring Boot Actuator + Micrometer exposes JVM and HTTP metrics with almost no code, and Grafana visualizes them cleanly.

## Health checks and alerts

- Liveness and readiness checks should reflect real capability (not just "process is up").
- Alert on **symptoms users feel** (error rate, latency SLO burn) more than raw CPU spikes.
- Every alert needs a runbook link. If nobody knows what to do when it fires, it will be ignored.

## A dashboard should answer a question

Before adding a panel, finish this sentence: *"This panel tells us whether..."*

- ...requests are failing right now?
- ...the database is the bottleneck?
- ...we are running out of heap or connections?
- ...one customer is disproportionately affected?

## Final pre-incident checklist

- [ ] Correlation IDs in logs
- [ ] Errors grouped and alertable in Graylog
- [ ] HTTP + JVM metrics on Grafana
- [ ] DB pool and slow-query visibility
- [ ] Health checks wired to the load balancer
- [ ] Dashboards reviewed during a failure drill — not just at launch

Prepare these once and every future incident becomes shorter and calmer.`,
  },
  {
    slug: 'grafana-dashboards-that-answer-questions',
    title: 'Grafana Dashboards That Answer Questions (Not Just Pretty Charts)',
    description:
      'How to design monitoring dashboards for real production support: one question per row, useful defaults, and signals that shorten incident triage.',
    date: '2026-08-22',
    readingTime: '5 min read',
    tags: ['Grafana', 'Monitoring', 'SRE', 'Dashboards'],
    accent: '#059669',
    body: `A dashboard is not a wall of charts. It is a tool that helps on-call engineers make decisions quickly. The best test of a dashboard is simple: *can someone who did not build it diagnose an issue with it at 3 AM?*

## Structure by question, not by data source

Most messy dashboards group panels by where metrics come from (JVM, DB, LB). Better: group by the question an engineer asks.

1. **Row 1 — Is the system healthy?** Error rate, request rate, p95 latency, saturation.
2. **Row 2 — Where is the problem?** Per-endpoint latency, per-instance errors, dependency status.
3. **Row 3 — Is it resources?** CPU, heap, GC, thread pools, DB connections.
4. **Row 4 — What changed?** Deployment annotations, traffic shifts, batch windows.

## Design rules I follow

- **Left-to-right, top-to-bottom priority.** The most important signal is top-left.
- **Use p95/p99, not just averages.** Averages hide the customers who are actually suffering.
- **Consistent time ranges and units.** Millisecond vs second mistakes waste incident time.
- **Thresholds and colors that mean something.** Green/yellow/red should map to SLOs, not decoration.
- **One dashboard per service, plus one executive overview.** Avoid the 60-panel monster.

## Add context, not just numbers

- Deploy markers / annotations for releases.
- Linked logs (Graylog) and traces (Dynatrace) from the panel description.
- A text panel with the service owner, escalation path, and runbook link.

## Review with a failure drill

The only way to know your dashboard works is to use it during a simulated incident. Pick a metric, ask a colleague to find the cause in under five minutes, and fix every panel that slowed them down.

> A dashboard that nobody uses during an incident is decoration. A dashboard that answers questions is infrastructure.`,
  },
];

export function getNoteBySlug(slug: string | undefined): NoteItem | undefined {
  return NOTES.find((n) => n.slug === slug);
}
