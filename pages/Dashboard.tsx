import React from 'react';
import { Quote, Transaction, Visit } from '../types';
import { ArrowUpRight, ArrowDownRight, Calendar, DollarSign, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardProps {
  visits: Visit[];
  quotes: Quote[];
  transactions: Transaction[];
  onChangeView: (view: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ visits, quotes, transactions, onChangeView }) => {
  const today = new Date().toISOString().split('T')[0];
  const todaysVisits = visits.filter(v => v.date === today);
  
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);
    
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const balance = totalIncome - totalExpense;

  const pendingQuotes = quotes.filter(q => q.status === 'draft' || q.status === 'sent').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Visão Geral</h2>
        <p className="text-slate-500">Resumo das suas atividades hoje.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Saldo Atual</p>
              <h3 className={`text-2xl font-bold mt-1 ${balance >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
                R$ {balance.toFixed(2)}
              </h3>
            </div>
            <div className={`p-2 rounded-lg ${balance >= 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
              <DollarSign size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Entradas</p>
              <h3 className="text-2xl font-bold mt-1 text-green-600">
                R$ {totalIncome.toFixed(2)}
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-green-50 text-green-600">
              <ArrowUpRight size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Visitas Hoje</p>
              <h3 className="text-2xl font-bold mt-1 text-slate-900">
                {todaysVisits.length}
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Calendar size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Orçamentos Pendentes</p>
              <h3 className="text-2xl font-bold mt-1 text-orange-600">
                {pendingQuotes}
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
              <TrendingUp size={20} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Agenda de Hoje</h3>
            <button onClick={() => onChangeView('schedule')} className="text-sm text-primary font-medium hover:underline">Ver tudo</button>
          </div>
          <div className="p-6">
            {todaysVisits.length === 0 ? (
              <p className="text-slate-400 text-center py-4">Nenhuma visita agendada para hoje.</p>
            ) : (
              <div className="space-y-4">
                {todaysVisits.map(visit => (
                  <div key={visit.id} className="flex items-center gap-4 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex-shrink-0 w-12 h-12 bg-white rounded-full flex items-center justify-center border border-slate-200 font-bold text-slate-600">
                      {visit.time}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{visit.clientName}</p>
                      <p className="text-sm text-slate-500 truncate">{visit.notes || "Sem observações"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Quotes */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Orçamentos Recentes</h3>
            <button onClick={() => onChangeView('quotes')} className="text-sm text-primary font-medium hover:underline">Ver todos</button>
          </div>
          <div className="p-6">
             {quotes.length === 0 ? (
               <p className="text-slate-400 text-center py-4">Nenhum orçamento gerado ainda.</p>
             ) : (
               <div className="space-y-3">
                 {quotes.slice(0, 4).map(quote => (
                   <div key={quote.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer border-b border-slate-50 last:border-0">
                     <div>
                       <p className="font-medium text-slate-900">{quote.clientName}</p>
                       <p className="text-xs text-slate-500">
                         {format(new Date(quote.date), "d 'de' MMMM", { locale: ptBR })}
                       </p>
                     </div>
                     <div className="text-right">
                       <p className="font-bold text-slate-700">R$ {quote.total.toFixed(2)}</p>
                       <span className={`text-xs px-2 py-0.5 rounded-full capitalize
                         ${quote.status === 'approved' ? 'bg-green-100 text-green-700' : 
                           quote.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                           'bg-slate-100 text-slate-600'
                         }
                       `}>
                         {quote.status}
                       </span>
                     </div>
                   </div>
                 ))}
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};