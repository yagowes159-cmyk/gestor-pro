import React, { useState } from 'react';
import { Visit, Client } from '../types';
import { Button } from '../components/Button';
import { Plus, CheckCircle2, Circle, Clock } from 'lucide-react';
import { format, parseISO, compareAsc } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ScheduleProps {
  visits: Visit[];
  setVisits: React.Dispatch<React.SetStateAction<Visit[]>>;
  clients: Client[];
}

export const Schedule: React.FC<ScheduleProps> = ({ visits, setVisits, clients }) => {
  const [showForm, setShowForm] = useState(false);
  const [newVisit, setNewVisit] = useState<Partial<Visit>>({
    date: new Date().toISOString().split('T')[0],
    time: '09:00'
  });

  const handleAddVisit = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === newVisit.clientId);
    if (!client || !newVisit.date || !newVisit.time) return;

    const visit: Visit = {
      id: crypto.randomUUID(),
      clientId: client.id,
      clientName: client.name,
      date: newVisit.date,
      time: newVisit.time,
      notes: newVisit.notes || '',
      completed: false
    };

    setVisits([...visits, visit].sort((a, b) => 
      compareAsc(parseISO(`${a.date}T${a.time}`), parseISO(`${b.date}T${b.time}`))
    ));
    setShowForm(false);
    setNewVisit({ date: new Date().toISOString().split('T')[0], time: '09:00' });
  };

  const toggleComplete = (id: string) => {
    setVisits(visits.map(v => v.id === id ? { ...v, completed: !v.completed } : v));
  };

  // Group visits by date
  const groupedVisits = visits.reduce((acc, visit) => {
    const date = visit.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(visit);
    return acc;
  }, {} as Record<string, Visit[]>);

  const sortedDates = Object.keys(groupedVisits).sort();

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Agenda de Visitas</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus size={20} /> Agendar Visita
        </Button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4">
          <h3 className="font-semibold mb-4">Nova Visita</h3>
          <form onSubmit={handleAddVisit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-sm text-slate-600">Cliente</label>
              <select 
                required
                className="w-full mt-1 px-3 py-2 border rounded-lg"
                value={newVisit.clientId || ''}
                onChange={e => setNewVisit({...newVisit, clientId: e.target.value})}
              >
                <option value="">Selecione...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-slate-600">Data</label>
              <input 
                required
                type="date"
                className="w-full mt-1 px-3 py-2 border rounded-lg"
                value={newVisit.date}
                onChange={e => setNewVisit({...newVisit, date: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Hora</label>
              <input 
                required
                type="time"
                className="w-full mt-1 px-3 py-2 border rounded-lg"
                value={newVisit.time}
                onChange={e => setNewVisit({...newVisit, time: e.target.value})}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-slate-600">Observações</label>
              <textarea 
                className="w-full mt-1 px-3 py-2 border rounded-lg"
                rows={2}
                value={newVisit.notes || ''}
                onChange={e => setNewVisit({...newVisit, notes: e.target.value})}
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2">
               <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
               <Button type="submit">Agendar</Button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-8">
        {sortedDates.length === 0 ? (
           <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-100 border-dashed">
            Nenhuma visita agendada.
          </div>
        ) : (
          sortedDates.map(date => (
            <div key={date}>
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-primary"></div>
                 {format(parseISO(date), "EEEE, d 'de' MMMM", { locale: ptBR })}
              </h3>
              <div className="grid gap-3">
                {groupedVisits[date].map(visit => (
                  <div key={visit.id} className={`
                    group bg-white p-4 rounded-xl border transition-all
                    ${visit.completed ? 'border-green-200 bg-green-50/30' : 'border-slate-200 hover:border-primary/50 hover:shadow-sm'}
                  `}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                           <div className="text-lg font-bold text-slate-700">{visit.time}</div>
                           <Clock size={14} className="text-slate-400 mt-1" />
                        </div>
                        <div>
                          <h4 className={`text-lg font-medium ${visit.completed ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                            {visit.clientName}
                          </h4>
                          <p className="text-slate-500 text-sm mt-1">{visit.notes || 'Sem observações'}</p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => toggleComplete(visit.id)}
                        className={`p-2 rounded-full transition-colors ${visit.completed ? 'text-green-600 bg-green-100' : 'text-slate-300 hover:text-green-500 hover:bg-green-50'}`}
                      >
                        {visit.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
