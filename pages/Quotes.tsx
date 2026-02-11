import React, { useState } from 'react';
import { Client, ProductService, Quote, QuoteItem } from '../types';
import { Button } from '../components/Button';
import { Plus, Trash2, Printer, Wand2, ArrowLeft } from 'lucide-react';
import { generateQuoteMessage } from '../services/geminiService';
import { format } from 'date-fns';

interface QuotesProps {
  quotes: Quote[];
  setQuotes: React.Dispatch<React.SetStateAction<Quote[]>>;
  clients: Client[];
  products: ProductService[];
}

export const Quotes: React.FC<QuotesProps> = ({ quotes, setQuotes, clients, products }) => {
  const [view, setView] = useState<'list' | 'create' | 'details'>('list');
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  
  // Create Form State
  const [selectedClientId, setSelectedClientId] = useState('');
  const [currentItems, setCurrentItems] = useState<QuoteItem[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [generatedMessage, setGeneratedMessage] = useState('');

  const calculateTotal = (items: QuoteItem[]) => items.reduce((acc, item) => acc + item.total, 0);

  const handleAddItem = (product: ProductService) => {
    const existing = currentItems.find(i => i.itemId === product.id);
    if (existing) {
      const updated = currentItems.map(i => 
        i.itemId === product.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unitPrice } : i
      );
      setCurrentItems(updated);
    } else {
      setCurrentItems([...currentItems, {
        itemId: product.id,
        name: product.name,
        quantity: 1,
        unitPrice: product.price,
        total: product.price
      }]);
    }
  };

  const updateQuantity = (itemId: string, qty: number) => {
    if (qty < 1) {
      setCurrentItems(currentItems.filter(i => i.itemId !== itemId));
      return;
    }
    setCurrentItems(currentItems.map(i => 
      i.itemId === itemId ? { ...i, quantity: qty, total: qty * i.unitPrice } : i
    ));
  };

  const handleCreateQuote = async () => {
    if (!selectedClientId || currentItems.length === 0) return;
    
    const client = clients.find(c => c.id === selectedClientId);
    if (!client) return;

    const newQuote: Quote = {
      id: crypto.randomUUID(),
      clientId: client.id,
      clientName: client.name,
      items: currentItems,
      total: calculateTotal(currentItems),
      date: new Date().toISOString(),
      status: 'draft'
    };

    setQuotes([newQuote, ...quotes]);
    setView('list');
    resetForm();
  };

  const resetForm = () => {
    setSelectedClientId('');
    setCurrentItems([]);
    setGeneratedMessage('');
  };

  const handleGenerateAiMessage = async (quote: Quote) => {
    setAiLoading(true);
    const msg = await generateQuoteMessage(quote, quote.clientName);
    setGeneratedMessage(msg);
    setAiLoading(false);
  };

  if (view === 'create') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => { setView('list'); resetForm(); }}>
            <ArrowLeft size={20} /> Voltar
          </Button>
          <h2 className="text-2xl font-bold">Novo Orçamento</h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Cliente</label>
            <select 
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              value={selectedClientId}
              onChange={e => setSelectedClientId(e.target.value)}
            >
              <option value="">Selecione um cliente...</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold mb-3 text-slate-700">Itens Disponíveis</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {products.map(p => (
                  <div key={p.id} className="flex justify-between items-center p-3 border border-slate-200 rounded-lg hover:border-primary cursor-pointer transition-colors"
                    onClick={() => handleAddItem(p)}>
                    <div>
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <p className="text-sm text-slate-500">{p.type === 'service' ? 'Serviço' : 'Produto'}</p>
                    </div>
                    <span className="font-bold text-primary">R$ {p.price}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col h-full">
              <h3 className="font-semibold mb-3 text-slate-700">Itens do Orçamento</h3>
              <div className="flex-1 space-y-3 mb-4">
                {currentItems.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-8">Nenhum item adicionado.</p>
                ) : (
                  currentItems.map(item => (
                    <div key={item.itemId} className="flex justify-between items-center bg-white p-2 rounded shadow-sm">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-slate-500">R$ {item.unitPrice} un.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <input 
                          type="number" 
                          min="0"
                          className="w-16 px-1 py-1 border rounded text-center text-sm"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.itemId, parseInt(e.target.value))}
                        />
                        <span className="text-sm font-bold w-16 text-right">
                          {(item.total).toFixed(2)}
                        </span>
                        <button onClick={() => updateQuantity(item.itemId, 0)} className="text-red-400 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              <div className="border-t border-slate-200 pt-4 mt-auto">
                <div className="flex justify-between items-center text-lg font-bold text-slate-900 mb-4">
                  <span>Total</span>
                  <span>R$ {calculateTotal(currentItems).toFixed(2)}</span>
                </div>
                <Button 
                  className="w-full" 
                  disabled={!selectedClientId || currentItems.length === 0}
                  onClick={handleCreateQuote}
                >
                  Salvar Orçamento
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'details' && selectedQuote) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4 no-print">
          <Button variant="ghost" onClick={() => setView('list')}>
            <ArrowLeft size={20} /> Voltar
          </Button>
          <div className="flex-1" />
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer size={20} /> Imprimir
          </Button>
        </div>

        {/* Printable Area */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 print:shadow-none print:border-none">
          <div className="flex justify-between items-start mb-8 border-b pb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">ORÇAMENTO</h1>
              <p className="text-slate-500 mt-1">#{selectedQuote.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg">GestorPro Serviços</p>
              <p className="text-slate-500">Data: {format(new Date(selectedQuote.date), 'dd/MM/yyyy')}</p>
            </div>
          </div>

          <div className="mb-8 bg-slate-50 p-4 rounded-lg">
            <p className="text-sm text-slate-500 uppercase font-bold tracking-wider mb-2">Cliente</p>
            <p className="text-xl font-medium text-slate-900">{selectedQuote.clientName}</p>
            {/* Mock address for demo since we only have ID in quote, need to lookup in real app or store in quote */}
            <p className="text-slate-600 mt-1">Contato: {clients.find(c => c.id === selectedQuote.clientId)?.phone}</p>
          </div>

          <table className="w-full mb-8">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="py-3 font-semibold text-slate-600">Item / Serviço</th>
                <th className="py-3 font-semibold text-slate-600 text-center">Qtd</th>
                <th className="py-3 font-semibold text-slate-600 text-right">Preço Un.</th>
                <th className="py-3 font-semibold text-slate-600 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {selectedQuote.items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-50">
                  <td className="py-3 text-slate-800">{item.name}</td>
                  <td className="py-3 text-slate-600 text-center">{item.quantity}</td>
                  <td className="py-3 text-slate-600 text-right">R$ {item.unitPrice.toFixed(2)}</td>
                  <td className="py-3 text-slate-900 font-medium text-right">R$ {item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-1/2 bg-primary/5 p-6 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-slate-700">Total Final</span>
                <span className="text-2xl font-bold text-primary">R$ {selectedQuote.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Assistant Section */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 no-print">
          <div className="flex items-center gap-2 mb-4">
            <Wand2 className="text-indigo-600" />
            <h3 className="font-bold text-indigo-900">Assistente IA</h3>
          </div>
          
          {!generatedMessage ? (
            <div className="text-center py-4">
              <p className="text-indigo-700 mb-3">Gere uma mensagem profissional para enviar este orçamento via WhatsApp.</p>
              <Button onClick={() => handleGenerateAiMessage(selectedQuote)} isLoading={aiLoading}>
                Gerar Mensagem
              </Button>
            </div>
          ) : (
            <div className="bg-white p-4 rounded-lg border border-indigo-100 shadow-sm">
              <textarea 
                className="w-full h-32 p-2 text-slate-700 text-sm focus:outline-none resize-none"
                value={generatedMessage}
                onChange={(e) => setGeneratedMessage(e.target.value)}
              />
              <div className="flex justify-end gap-2 mt-2">
                 <Button variant="secondary" onClick={() => navigator.clipboard.writeText(generatedMessage)}>Copiar</Button>
                 <a 
                   href={`https://wa.me/?text=${encodeURIComponent(generatedMessage)}`}
                   target="_blank"
                   rel="noreferrer"
                   className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center gap-2"
                 >
                   Enviar no WhatsApp
                 </a>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Orçamentos</h2>
        <Button onClick={() => setView('create')}>
          <Plus size={20} /> Novo Orçamento
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {quotes.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            Nenhum orçamento criado ainda.
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Cliente</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Data</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Total</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotes.map(quote => (
                <tr key={quote.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{quote.clientName}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {format(new Date(quote.date), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize
                      ${quote.status === 'approved' ? 'bg-green-100 text-green-700' : 
                        quote.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                        'bg-slate-100 text-slate-600'
                      }
                    `}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-700 text-right">
                    R$ {quote.total.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      className="text-primary hover:text-primary/80 text-sm font-medium"
                      onClick={() => { setSelectedQuote(quote); setView('details'); setGeneratedMessage(''); }}
                    >
                      Abrir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
