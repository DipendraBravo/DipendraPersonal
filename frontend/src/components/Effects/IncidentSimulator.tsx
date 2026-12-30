import React, { useEffect, useState } from 'react';

type SimState = 'healthy' | 'incident' | 'investigating' | 'resolved';

const PLAYBOOK_STEPS = [
  { label: '01', text: 'Triage alert via Grafana & Graylog logs' },
  { label: '02', text: 'Isolate bottleneck in Dynatrace trace' },
  { label: '03', text: 'Diagnose via SQL & ship Java defect fix' },
  { label: '04', text: 'Verify SLA recovery & document RCA' },
];

const HEALTHY_PATH = 'M0,56 C30,54 55,58 85,53 C115,49 145,55 175,52 C205,49 235,55 265,52 C295,50 315,54 340,51';
const SPIKE_PATH = 'M0,56 C30,54 55,52 80,48 C105,44 125,14 150,9 C175,6 190,26 215,17 C240,10 265,24 295,15 C315,11 330,17 340,13';
const RECOVER_PATH = 'M0,48 C35,28 65,14 100,16 C135,18 165,36 205,45 C245,52 285,53 340,51';

const IncidentSimulator: React.FC = () => {
  const [state, setState] = useState<SimState>('healthy');
  const [activeStep, setActiveStep] = useState<number>(-1);

  const triggerIncident = () => {
    setState('incident');
    setActiveStep(-1);
  };

  const runPlaybook = () => {
    if (state !== 'incident') return;
    setState('investigating');
    setActiveStep(0);
  };

  useEffect(() => {
    if (state !== 'investigating') return;
    if (activeStep >= PLAYBOOK_STEPS.length - 1) {
      const doneTimer = window.setTimeout(() => setState('resolved'), 900);
      return () => window.clearTimeout(doneTimer);
    }
    const timer = window.setTimeout(() => {
      setActiveStep((prev) => prev + 1);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [state, activeStep]);

  const metrics = {
    healthy: { latency: '42 ms', errorRate: '0.02%', status: 'All Systems Healthy', color: '#059669', bg: '#ecfdf5', path: HEALTHY_PATH },
    incident: { latency: '1,840 ms', errorRate: '14.6%', status: 'P1 Incident Spike', color: '#ff3b1f', bg: '#fff1ee', path: SPIKE_PATH },
    investigating: { latency: '620 ms', errorRate: '3.1%', status: 'Running RCA Playbook', color: '#1f4eff', bg: '#eef2ff', path: RECOVER_PATH },
    resolved: { latency: '39 ms', errorRate: '0.01%', status: 'SLA Restored', color: '#059669', bg: '#ecfdf5', path: HEALTHY_PATH },
  }[state];

  return (
    <div className="bento-card p-6 space-y-5 h-full flex flex-col justify-between">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono-meta font-semibold uppercase tracking-[0.06em]"
            style={{ color: metrics.color, backgroundColor: metrics.bg }}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: metrics.color }} />
            {metrics.status}
          </span>
          <span className="font-mono-meta text-[10px] font-semibold uppercase tracking-[0.12em] text-[#888880]">
            Interactive Demo
          </span>
        </div>

        {/* Chart Box */}
        <div className="rounded-2xl bg-[#f6f6f2] border border-[#e2e2da] p-4 space-y-2">
          <div className="flex justify-between items-end">
            <div>
              <div className="text-[10px] font-mono-meta uppercase tracking-[0.1em] text-[#888880]">
                P95 Latency
              </div>
              <div className="font-display text-3xl font-bold text-[#111111]">
                {metrics.latency}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-mono-meta uppercase tracking-[0.1em] text-[#888880]">
                Error Rate
              </div>
              <div
                className="font-mono-meta text-lg font-bold transition-colors"
                style={{ color: metrics.color }}
              >
                {metrics.errorRate}
              </div>
            </div>
          </div>

          <svg viewBox="0 0 340 66" className="w-full h-16 overflow-visible" aria-hidden="true">
            <line x1="0" y1="58" x2="340" y2="58" stroke="#dcdcd2" strokeWidth="1" />
            <line x1="0" y1="30" x2="340" y2="30" stroke="#e6e6de" strokeDasharray="3 4" strokeWidth="1" />
            <path
              d={metrics.path}
              fill="none"
              stroke={metrics.color}
              strokeWidth="2.8"
              strokeLinecap="round"
              style={{ transition: 'd 0.7s ease, stroke 0.3s ease' }}
            />
          </svg>
        </div>

        {/* Steps */}
        <div className="space-y-2">
          {PLAYBOOK_STEPS.map((step, idx) => {
            const done = state === 'resolved' || (state === 'investigating' && idx <= activeStep);
            return (
              <div
                key={step.label}
                className={`flex items-start gap-2.5 text-xs font-medium transition-colors ${
                  done ? 'text-[#111111]' : 'text-[#888880]'
                }`}
              >
                <span
                  className={`font-mono-meta font-bold shrink-0 ${
                    done ? 'text-[#1f4eff]' : 'text-[#bdbdb4]'
                  }`}
                >
                  {done ? '✓' : step.label}
                </span>
                <span>{step.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action button */}
      <div>
        {state === 'healthy' || state === 'resolved' ? (
          <button
            type="button"
            onClick={triggerIncident}
            className="btn-ink w-full py-2.5 text-xs font-mono-meta uppercase tracking-[0.08em] cursor-pointer"
          >
            {state === 'resolved' ? 'Simulate Another Spike' : 'Simulate Production Spike'}
          </button>
        ) : state === 'incident' ? (
          <button
            type="button"
            onClick={runPlaybook}
            className="btn-cobalt w-full py-2.5 text-xs font-mono-meta uppercase tracking-[0.08em] cursor-pointer"
          >
            Run RCA Playbook →
          </button>
        ) : (
          <div className="w-full text-center font-mono-meta text-xs font-semibold uppercase tracking-[0.08em] text-[#1f4eff] py-2.5 rounded-full bg-[#eef2ff] border border-[#1f4eff]/30">
            Resolving Incident...
          </div>
        )}
      </div>
    </div>
  );
};

export default IncidentSimulator;
