import React, { useState } from 'react';
import { Transaction } from '../types';
import { Button } from '../components/Button';
import { Plus, ArrowDownCircle, ArrowUpCircle, BrainCircuit } from 'lucide-react';
import { analyzeFinance } from '../services/geminiService';
import { format } from 'date-fns';

interface FinanceProps {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
}

export const Finance: React.FC<FinanceProps> = ({ transactions, setTransactions }) => {
  const [showForm, setShowForm] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [newTrans, setNewTrans] = useState<Partial<Transaction>>({
    type: 'income',
    date: new Date().toISOString().split('T')[0]
  });

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrans.description || !newTrans.amount) return;

    const transaction: Transaction = {
      id: crypto.randomUUID(),
      description: newTrans.description,
      amount: Number(newTrans.amount),
      type: newTrans.type as 'income' | 'expense',
      date: newTrans.date || new Date().toISOString(),
      category: newTrans.category || 'Geral'
    };

    setTransactions([transaction, ...transactions]);
    setShowForm(false);
    setNewTrans({ type: 'income', date: new Date().toISOString().split('T')[0] });
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeFinance(transactions);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Fluxo de Caixa</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus size={20} /> Nova Transação
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-green-50 p-6 rounded-xl border border-green-100 flex items-center gap-4">
          <div className="p-3 bg-white rounded-full text-green-600 shadow-sm">
            <ArrowUpCircle size={32} />
          </div>
          <div>
            <p className="text-sm font-medium text-green-800">Entradas Totais</p>
            <p className="text-2xl font-bold text-green-700">R$ {income.toFixed(2)}</p>
          </div>
        </div>
        <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex items-center gap-4">
          <div className="p-3 bg-white rounded-full text-red-600 shadow-sm">
            <ArrowDownCircle size={32} />
          </div>
          <div>
            <p className="text-sm font-medium text-red-800">Saídas Totais</p>
            <p className="text-2xl font-bold text-red-700">R$ {expense.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4">
          <h3 className="font-semibold mb-4">Registrar Movimentação</h3>
          <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="lg:col-span-2">
              <label className="text-sm text-slate-600">Descrição</label>
              <input 
                required
                className="w-full mt-1 px-3 py-2 border rounded-lg"
                value={newTrans.description || ''}
                onChange={e => setNewTrans({...newTrans, description: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Valor (R$)</label>
              <input 
                required
                type="number"
                step="0.01"
                className="w-full mt-1 px-3 py-2 border rounded-lg"
                value={newTrans.amount || ''}
                onChange={e => setNewTrans({...newTrans, amount: parseFloat(e.target.value)})}
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Tipo</label>
              <select 
                className="w-full mt-1 px-3 py-2 border rounded-lg"
                value={newTrans.type}
                onChange={e => setNewTrans({...newTrans, type: e.target.value as any})}
              >
                <option value="income">Entrada</option>
                <option value="expense">Saída</option>
              </select>
            </div>
            <Button type="submit">Salvar</Button>
          </form>
        </div>
      )}

      {/* AI Analysis Section */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <BrainCircuit className="text-purple-400" size={24} />
            <h3 className="text-lg font-bold">Consultor Financeiro IA</h3>
          </div>
          <Button 
            variant="secondary" 
            className="text-xs py-1 h-8"
            onClick={handleAnalyze}
            isLoading={isAnalyzing}
          >
            Analisar Dados
          </Button>
        </div>
        
        {aiAnalysis ? (
          <div className="mt-4 p-4 bg-white/10 rounded-lg text-sm leading-relaxed border border-white/10 animate-in fade-in">
            {aiAnalysis}
          </div>
        ) : (
          <p className="mt-2 text-slate-400 text-sm">
            Clique em "Analisar Dados" para receber um feedback inteligente sobre a saúde financeira do seu negócio.
          </p>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Data</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Descrição</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Categoria</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Valor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map(t => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-500">
                   {format(new Date(t.date), 'dd/MM/yyyy')}
                </td>
                <td className="px-6 py-4 text-sm text-slate-900 font-medium">{t.description}</td>
                <td className="px-6 py-4 text-sm text-slate-500">
                  <span className="px-2 py-1 bg-slate-100 rounded text-xs">{t.category}</span>
                </td>
                <td className={`px-6 py-4 text-sm font-bold text-right ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                  {t.type === 'income' ? '+' : '-'} R$ {Math.abs(t.amount).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
