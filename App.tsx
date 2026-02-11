import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Clients } from './pages/Clients';
import { Quotes } from './pages/Quotes';
import { Finance } from './pages/Finance';
import { Schedule } from './pages/Schedule';
import { Settings } from './pages/Settings';
import { Client, ProductService, Quote, Transaction, ViewState, Visit } from './types';
import { Button } from './components/Button';
import { Package, Plus } from 'lucide-react';

// Default Mock Data for first-time load
const INITIAL_CLIENTS: Client[] = [
  { id: '1', name: 'João Silva', phone: '11999998888', address: 'Rua das Flores, 123' },
  { id: '2', name: 'Maria Santos', phone: '11988887777', address: 'Av. Paulista, 1000' }
];
const INITIAL_PRODUCTS: ProductService[] = [
  { id: '1', name: 'Mão de Obra (Hora)', price: 150.00, type: 'service' },
  { id: '2', name: 'Instalação Padrão', price: 300.00, type: 'service' },
  { id: '3', name: 'Cabo Elétrico 10m', price: 45.00, type: 'product' },
  { id: '4', name: 'Suporte de Fixação', price: 80.00, type: 'product' },
];
const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', description: 'Pagamento Instalação João', amount: 450.00, type: 'income', date: new Date().toISOString(), category: 'Serviços' },
  { id: '2', description: 'Compra de Material', amount: 120.00, type: 'expense', date: new Date().toISOString(), category: 'Material' }
];
const INITIAL_VISITS: Visit[] = [
  { id: '1', clientId: '1', clientName: 'João Silva', date: new Date().toISOString().split('T')[0], time: '14:00', notes: 'Avaliação técnica', completed: false }
];

// Helper to load state from localStorage with fallback
function loadState<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    console.error("Error loading state", e);
    return fallback;
  }
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  // Load state from local storage or use defaults
  const [clients, setClients] = useState<Client[]>(() => loadState('gp_clients', INITIAL_CLIENTS));
  const [products, setProducts] = useState<ProductService[]>(() => loadState('gp_products', INITIAL_PRODUCTS));
  const [quotes, setQuotes] = useState<Quote[]>(() => loadState('gp_quotes', []));
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadState('gp_transactions', INITIAL_TRANSACTIONS));
  const [visits, setVisits] = useState<Visit[]>(() => loadState('gp_visits', INITIAL_VISITS));

  // Persist state changes to local storage
  useEffect(() => { localStorage.setItem('gp_clients', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('gp_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('gp_quotes', JSON.stringify(quotes)); }, [quotes]);
  useEffect(() => { localStorage.setItem('gp_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('gp_visits', JSON.stringify(visits)); }, [visits]);

  // Handle Backup Import
  const handleImportData = (data: any) => {
    if(data.clients) setClients(data.clients);
    if(data.products) setProducts(data.products);
    if(data.quotes) setQuotes(data.quotes);
    if(data.transactions) setTransactions(data.transactions);
    if(data.visits) setVisits(data.visits);
  };

  // Handle Reset
  const handleResetData = () => {
    localStorage.clear();
    window.location.reload();
  };

  // Products Page Logic
  const ProductsPage = () => {
    const [newItem, setNewItem] = useState<Partial<ProductService>>({ type: 'service' });

    const handleAdd = (e: React.FormEvent) => {
      e.preventDefault();
      if(newItem.name && newItem.price) {
        setProducts([...products, { id: crypto.randomUUID(), name: newItem.name, price: Number(newItem.price), type: newItem.type as any }]);
        setNewItem({ type: 'service' });
      }
    };

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-800">Itens e Serviços Predefinidos</h2>
        <div className="bg-white p-6 rounded-xl border border-slate-200">
           <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-4 items-end">
             <div className="flex-1 w-full">
               <label className="text-sm font-medium">Nome do Item</label>
               <input required className="w-full mt-1 border rounded-lg px-3 py-2" value={newItem.name || ''} onChange={e => setNewItem({...newItem, name: e.target.value})} />
             </div>
             <div className="w-32">
               <label className="text-sm font-medium">Preço (R$)</label>
               <input required type="number" step="0.01" className="w-full mt-1 border rounded-lg px-3 py-2" value={newItem.price || ''} onChange={e => setNewItem({...newItem, price: parseFloat(e.target.value)})} />
             </div>
             <div className="w-40">
               <label className="text-sm font-medium">Tipo</label>
               <select className="w-full mt-1 border rounded-lg px-3 py-2" value={newItem.type} onChange={e => setNewItem({...newItem, type: e.target.value as any})}>
                 <option value="service">Serviço</option>
                 <option value="product">Produto</option>
               </select>
             </div>
             <Button type="submit"><Plus size={20} /> Adicionar</Button>
           </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p.id} className="bg-white p-4 rounded-lg border border-slate-200 flex justify-between items-center group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded">
                  <Package size={20} />
                </div>
                <div>
                  <p className="font-bold text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-500 uppercase">{p.type === 'service' ? 'Serviço' : 'Produto'}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">R$ {p.price.toFixed(2)}</p>
                <button 
                  onClick={() => setProducts(products.filter(i => i.id !== p.id))}
                  className="text-slate-400 hover:text-red-500 text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  Remover
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard visits={visits} quotes={quotes} transactions={transactions} onChangeView={setCurrentView} />;
      case 'clients':
        return <Clients clients={clients} setClients={setClients} />;
      case 'quotes':
        return <Quotes quotes={quotes} setQuotes={setQuotes} clients={clients} products={products} />;
      case 'finance':
        return <Finance transactions={transactions} setTransactions={setTransactions} />;
      case 'schedule':
        return <Schedule visits={visits} setVisits={setVisits} clients={clients} />;
      case 'products':
        return <ProductsPage />;
      case 'settings':
        return <Settings 
          data={{ clients, products, quotes, transactions, visits }} 
          onImport={handleImportData}
          onReset={handleResetData}
        />;
      default:
        return <Dashboard visits={visits} quotes={quotes} transactions={transactions} onChangeView={setCurrentView} />;
    }
  };

  return (
    <Layout currentView={currentView} onChangeView={setCurrentView}>
      {renderContent()}
    </Layout>
  );
};

export default App;