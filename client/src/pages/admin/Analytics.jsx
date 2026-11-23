import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../lib/api';
import { CATEGORIES, STATUSES, STATUS_TONE, ticketNo } from '../../lib/constants';
import { EASE } from '../../lib/motion';
import { PageHeader, PageLoader, StatCard, Stars } from '../../components/ui';

/** Read the live token values so charts follow light and dark themes. */
function useTokens() {
  const read = () => {
    const s = getComputedStyle(document.documentElement);
    const v = (n) => s.getPropertyValue(n).trim();
    return { accent: v('--c-accent'), text3: v('--c-text-3'), line: v('--c-line'), lineStrong: v('--c-line-strong'), surface: v('--c-surface'), text1: v('--c-text-1') };
  };
  const [t, setT] = useState(read);
  useEffect(() => {
    // Charts read colours from the theme tokens, so redraw when the theme changes.
    const on = () => requestAnimationFrame(() => setT(read()));
    window.addEventListener('c360-theme', on);
    return () => window.removeEventListener('c360-theme', on);
  }, []);
  return t;
}

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[10px] border border-line bg-surface px-3 py-2 text-xs" style={{ boxShadow: 'var(--shadow-float)' }}>
      <p className="mono text-muted">Week of {label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="mt-1 flex justify-between gap-6">
          <span className="text-secondary">{p.name}</span>
          <span className="mono text-primary">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

/** A ranked list with thin bars: the secondary data blocks. */
function BarList({ rows, max, format = (v) => v, tone }) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((r, i) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-4 text-[13px]">
            <span className="truncate text-primary">{r.label}</span>
            <span className="mono text-xs text-secondary">{format(r.value)}</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-raised">
            <motion.div
              className="h-full origin-left rounded-full"
              style={{ background: i === 0 ? tone || 'var(--c-accent)' : 'var(--c-line-strong)' }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: r.value / top }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.1 + i * 0.04 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Panel({ title, meta, children, className = '' }) {
  return (
    <section className={`card p-6 ${className}`}>
      <div className="mb-5">
        <h2 className="text-[15px]">{title}</h2>
        {meta && <p className="mt-0.5 text-xs text-muted">{meta}</p>}
      </div>
      {children}
    </section>
  );
}

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const t = useTokens();

  useEffect(() => {
    setData(null);
    api.get(`/analytics/overview?days=${days}`).then((r) => setData(r.data));
  }, [days]);

  const totalAll = data ? Object.values(data.byStatus).reduce((a, b) => a + b, 0) : 0;
  const raisedInRange = data ? data.weeklyTrend.reduce((a, w) => a + w.raised, 0) : 0;
  const resolvedInRange = data ? data.weeklyTrend.reduce((a, w) => a + w.resolved, 0) : 0;

  return (
    <div>
      <PageHeader
        title="Analytics"
        meta={`last ${days} days`}
        action={
          <select className="input w-40" aria-label="Range" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last year</option>
          </select>
        }
      />
      {!data ? (
        <PageLoader />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Open requests" value={data.kpis.open} hint={`${data.byStatus.raised} waiting to be assigned`} />
            <StatCard label="Average time to resolve" value={data.kpis.avgResolutionHours} decimals={1} suffix="h" hint={`across ${data.kpis.resolvedCount} resolved`} />
            <StatCard
              label="Past the deadline"
              value={data.kpis.slaBreachesOpen}
              tone={data.kpis.slaBreachesOpen ? 'var(--c-danger)' : undefined}
              hint={`open now · ${data.kpis.slaBreachesResolvedLate} resolved late`}
            />
            <StatCard label="Average rating" value={data.kpis.avgRating} decimals={2} hint={`out of 5 · ${data.kpis.ratingsCount} ratings`} />
          </div>

          {/* The main chart */}
          <section className="card p-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[15px]">Raised and resolved, by week <span className="text-muted">· last 8 weeks</span></h2>
                <p className="num mt-2 text-[28px] leading-none">
                  {raisedInRange} <span className="text-base text-muted">raised</span> <span className="text-muted">·</span> {resolvedInRange}{' '}
                  <span className="text-base text-muted">resolved</span>
                </p>
              </div>
              <div className="flex gap-4 text-xs text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3 rounded-full bg-accent" /> Raised
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3 rounded-full bg-line-strong" style={{ background: t.text3 }} /> Resolved
                </span>
              </div>
            </div>
            <div className="h-[320px]">
              <ResponsiveContainer>
                <AreaChart data={data.weeklyTrend} margin={{ left: -24, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="raisedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={t.accent} stopOpacity={0.16} />
                      <stop offset="100%" stopColor={t.accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={t.line} vertical={false} />
                  <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={48} />
                  <Tooltip content={<TrendTooltip />} cursor={{ stroke: t.lineStrong }} />
                  <Area type="monotone" dataKey="resolved" name="Resolved" stroke={t.text3} strokeWidth={1.5} strokeDasharray="4 4" fill="transparent" dot={false} animationDuration={900} />
                  <Area type="monotone" dataKey="raised" name="Raised" stroke={t.accent} strokeWidth={2} fill="url(#raisedFill)" dot={false} activeDot={{ r: 4, fill: t.accent, stroke: t.surface, strokeWidth: 2 }} animationDuration={900} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title="By category" meta={`last ${data.rangeDays} days`}>
              <BarList rows={[...data.byCategory].sort((a, b) => b.count - a.count).map((c) => ({ label: CATEGORIES[c.category], value: c.count }))} />
            </Panel>
            <Panel title="Open load by department" meta="high priority first">
              {data.departmentLoad.length === 0 ? (
                <p className="text-sm text-muted">No open requests</p>
              ) : (
                <ul className="space-y-3">
                  {[...data.departmentLoad]
                    .sort((a, b) => b.high - a.high || b.high + b.medium + b.low - (a.high + a.medium + a.low))
                    .map((d) => {
                      const total = d.high + d.medium + d.low;
                      return (
                        <li key={d.department}>
                          <div className="flex items-baseline justify-between gap-4 text-[13px]">
                            <span className="truncate text-primary">{d.department}</span>
                            <span className="mono text-xs text-secondary">
                              {total}
                              {d.high ? <span className="text-danger"> · {d.high} high</span> : null}
                            </span>
                          </div>
                          <div className="mt-1.5 flex h-1 gap-0.5 overflow-hidden rounded-full">
                            {d.high > 0 && <span style={{ flex: d.high, background: 'var(--c-danger)' }} />}
                            {d.medium > 0 && <span style={{ flex: d.medium, background: 'var(--c-text-3)' }} />}
                            {d.low > 0 && <span style={{ flex: d.low, background: 'var(--c-line-strong)' }} />}
                          </div>
                        </li>
                      );
                    })}
                </ul>
              )}
            </Panel>
            <Panel title="Rating by department" meta="out of 5">
              {data.ratingsByDepartment.length === 0 ? (
                <p className="text-sm text-muted">No ratings yet</p>
              ) : (
                <BarList rows={data.ratingsByDepartment.map((r) => ({ label: r.department, value: r.avg }))} max={5} format={(v) => v.toFixed(2)} tone="var(--c-star)" />
              )}
            </Panel>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <Panel title="All requests by status" meta={`${totalAll} total · ${data.kpis.bookings} bookings in range`}>
              <div className="mb-4 flex h-2 gap-0.5 overflow-hidden rounded-full">
                {Object.keys(STATUSES).map((k) =>
                  data.byStatus[k] ? <motion.span key={k} initial={{ flexGrow: 0 }} animate={{ flexGrow: data.byStatus[k] }} transition={{ duration: 0.7, ease: EASE }} style={{ background: STATUS_TONE[k], flexBasis: 0 }} /> : null
                )}
              </div>
              <ul className="space-y-2">
                {Object.entries(STATUSES).map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between text-[13px]">
                    <span className="tag">
                      <span className="dot" style={{ background: STATUS_TONE[k] }} />
                      {v}
                    </span>
                    <span className="mono text-xs text-secondary">{data.byStatus[k]}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Low ratings to review" meta="2 stars or less">
              {data.flagged.length === 0 ? (
                <p className="text-sm text-muted">Nothing to review</p>
              ) : (
                <ul className="-mx-6 divide-y divide-line">
                  {data.flagged.map((r) => (
                    <li key={r._id}>
                      <Link to={`/requests/${r._id}`} className="grid gap-1 px-6 py-3 transition-colors hover:bg-raised sm:grid-cols-[96px_1fr_auto] sm:items-center sm:gap-4">
                        <span className="mono text-xs text-muted">{ticketNo(r._id)}</span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm text-primary">{r.title}</span>
                          <span className="block truncate text-[13px] text-secondary">
                            {r.department?.name} · {r.assignedTo?.name}
                            {r.rating.comment ? ` · “${r.rating.comment}”` : ''}
                          </span>
                        </span>
                        <Stars value={r.rating.stars} size={14} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/requests?flagged=true" className="mt-4 inline-block text-[13px] text-secondary hover:text-primary">
                All low ratings
              </Link>
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
