'use client';

import { useEffect, useMemo, useState } from 'react';
import { EVENTS, type FestEvent, type EventCategory } from '@/lib/events-data';
import { EventDrawer } from './event-drawer';

const CATEGORIES: Array<EventCategory | 'All'> = ['All', 'technical', 'cultural', 'other'];
const FEE_FILTERS = ['All', 'Free', 'Paid'] as const;

export function EventsExplorer() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<EventCategory | 'All'>('All');
  const [fee, setFee] = useState<(typeof FEE_FILTERS)[number]>('All');
  const [open, setOpen] = useState<FestEvent | null>(null);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return EVENTS.filter((e) => {
      if (cat !== 'All' && e.category !== cat) return false;
      if (fee === 'Free' && e.inHouse > 0) return false;
      if (fee === 'Paid' && e.inHouse === 0) return false;
      const hay = `${e.name} ${e.venueName} ${e.desc}`.toLowerCase();
      if (needle && !hay.includes(needle)) return false;
      return true;
    });
  }, [q, cat, fee]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search events, tags, venues…"
          aria-label="Search events"
          className="w-full rounded-full border border-white/10 bg-ink/60 px-5 py-3 text-sm text-paper placeholder:text-paper/40 backdrop-blur-md focus:border-acid focus:outline-none sm:w-72"
        />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                cat === c ? 'border-acid bg-acid/15 text-acid' : 'border-white/10 text-paper/60 hover:border-acid hover:text-acid'
              }`}
            >
              {c === 'All' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          {FEE_FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={fee === f} onClick={() => setFee(f)}
              className={`rounded-full border px-3 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.16em] transition ${fee === f ? 'border-turquoise bg-turquoise/15 text-turquoise' : 'border-white/10 text-paper/60 hover:border-turquoise hover:text-turquoise'}`}>{f}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <p className="font-display text-2xl text-paper">No events match your filters.</p>
          <button type="button" onClick={() => { setQ(''); setCat('All'); setFee('All'); }} className="mt-4 rounded-full border border-acid px-5 py-2 font-accent text-[10px] font-bold uppercase tracking-[0.18em] text-acid">Clear filters</button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e) => {
            const free = e.inHouse === 0;
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => setOpen(e)}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink/60 p-6 text-left backdrop-blur-md transition-all hover:border-acid/50 hover:bg-ink/80"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-0.5 font-accent text-[9px] font-bold uppercase tracking-[0.16em] text-paper/70">{e.tag}</span>
                  <span className={`rounded-full px-2.5 py-0.5 font-accent text-[9px] font-bold uppercase tracking-[0.16em] ${free ? 'border-turquoise/40 bg-turquoise/10 text-turquoise' : 'border-riso-orange/40 bg-riso-orange/10 text-riso-orange'}`}>
                    {free ? 'Free' : `₹${e.inHouse}`}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl leading-tight text-paper group-hover:text-acid transition-colors">{e.name}</h3>
                <p className="mt-2 font-accent text-[10px] uppercase tracking-[0.16em] text-paper/50">{e.day} · {e.venueName}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-paper/70">{e.desc}</p>
                <div className="mt-auto pt-4">
                  <span className="inline-flex items-center gap-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.16em] text-acid opacity-0 transition-opacity group-hover:opacity-100">
                    View details <span aria-hidden="true">→</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {open && (
        <EventDrawer
          event={open}
          registration={null}
          onClose={() => setOpen(null)}
          onSaved={() => {}}
        />
      )}
    </div>
  );
}