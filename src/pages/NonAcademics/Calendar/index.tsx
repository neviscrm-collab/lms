import React, { useEffect, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { db } from '../../../db';
import { nanoid } from '../../../utils/id';
import type { CalendarEvent } from '../../../types';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const TYPE_COLORS: Record<string, string> = { exam: '#ef4444', assignment: '#1a73e8', holiday: '#8b5cf6', event: '#10b981', class: '#f59e0b' };

export function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', date: '', type: 'event' as const, description: '' });

  const load = () => db.calendarEvents.toArray().then(setEvents);
  useEffect(() => { load(); }, []);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay   = new Date(year, month, 1).getDay();
  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const dateStr = (day: number) => `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const dayEvents = (day: number) => events.filter(e => e.date === dateStr(day));
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const selectedEvents = events.filter(e => e.date === selectedDate);

  const prev = () => { if(month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1); };
  const next = () => { if(month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1); };

  const save = async () => {
    await db.calendarEvents.add({ id: nanoid(), ...form, color: TYPE_COLORS[form.type] || '#10b981' });
    setShowForm(false); load();
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Calendar" breadcrumb={['Non-Academics', 'Calendar']}
        actions={<button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Add Event</button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,260px] gap-5">
        {/* Calendar grid */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
            <button onClick={prev} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"><ChevronLeft size={15} /></button>
            <h3 className="text-base font-semibold text-gray-900">{MONTHS[month]} {year}</h3>
            <button onClick={next} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"><ChevronRight size={15} /></button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(d => <div key={d} className="text-center text-[11px] font-semibold text-gray-400 uppercase tracking-wide py-1">{d}</div>)}
          </div>

          {/* Cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;
              const ds = dateStr(day);
              const de = dayEvents(day);
              const isToday = ds === todayStr;
              const isSel = ds === selectedDate;
              return (
                <div key={i} onClick={() => setSelectedDate(ds)}
                  className={`min-h-16 rounded-lg p-1.5 cursor-pointer transition-all border
                    ${isSel ? 'border-brand-blue bg-blue-50' : isToday ? 'border-emerald-300 bg-emerald-50' : 'border-transparent hover:border-gray-200 hover:bg-gray-50'}`}
                >
                  <p className={`text-center text-xs font-medium mb-0.5 ${isToday ? 'text-emerald-700 font-bold' : 'text-gray-600'}`}>{day}</p>
                  {de.slice(0, 2).map(ev => (
                    <div key={ev.id} className="text-[9px] rounded px-1 py-0.5 mb-0.5 text-white truncate leading-tight" style={{ background: ev.color || '#1a73e8' }}>
                      {ev.title}
                    </div>
                  ))}
                  {de.length > 2 && <p className="text-[9px] text-gray-400">+{de.length-2}</p>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Legend */}
          <div className="card p-4">
            <p className="text-xs font-semibold text-gray-700 mb-3">Event Types</p>
            {Object.entries(TYPE_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-2 mb-2 last:mb-0">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                <span className="text-xs text-gray-500 capitalize">{type}</span>
              </div>
            ))}
          </div>

          {/* Selected day */}
          {selectedDate && (
            <div className="card p-4 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-700">
                  {new Date(selectedDate + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
                </p>
                <button onClick={() => setSelectedDate('')} className="text-gray-300 hover:text-gray-500"><X size={14} /></button>
              </div>
              {selectedEvents.length === 0
                ? <p className="text-xs text-gray-400 text-center py-3">No events</p>
                : selectedEvents.map(ev => (
                  <div key={ev.id} className="flex gap-2 py-2 border-b border-gray-50 last:border-0">
                    <div className="w-1 rounded-full flex-shrink-0" style={{ background: ev.color }} />
                    <div>
                      <p className="text-xs font-medium text-gray-800">{ev.title}</p>
                      <p className="text-[11px] text-gray-400">{ev.description || ev.type}</p>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Upcoming */}
          <div className="card p-4">
            <p className="text-xs font-semibold text-gray-700 mb-3">Upcoming Events</p>
            {events.filter(e => e.date >= todayStr).slice(0, 6).map(ev => (
              <div key={ev.id} className="flex gap-2.5 mb-2.5 last:mb-0">
                <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ background: ev.color }} />
                <div>
                  <p className="text-xs font-medium text-gray-800">{ev.title}</p>
                  <p className="text-[11px] text-gray-400">{new Date(ev.date+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showForm && (
        <Modal open title="Add Event" onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Add Event</button>
          </>}
        >
          <div className="space-y-4">
            <div><label className="label">Title</label><input className="input" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Date</label><input type="date" className="input" value={form.date} onChange={e => setForm(f=>({...f,date:e.target.value}))} /></div>
              <div><label className="label">Type</label>
                <select className="input" value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value as any}))}>
                  {Object.keys(TYPE_COLORS).map(t=><option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div><label className="label">Description</label><textarea className="input resize-none" rows={2} value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} /></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
