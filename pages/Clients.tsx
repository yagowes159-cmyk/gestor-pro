import React, { useState } from 'react';
import { Client } from '../types';
import { Button } from '../components/Button';
import { Plus, Trash2, Phone, MapPin, Search } from 'lucide-react';

interface ClientsProps {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
}

export const Clients: React.FC<ClientsProps> = ({ clients, setClients }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newClient, setNewClient] = useState<Partial<Client>>({});

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name || !newClient.phone) return;

    const client: Client = {
      id: crypto.randomUUID(),
      name: newClient.name,
      phone: newClient.phone,
      address: newClient.address || '',
      email: newClient.email || '',
    };

    setClients([...clients, client]);
    setNewClient({});
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja remover este cliente?')) {
      setClients(clients.filter(c => c.id !== id));
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Clientes</h2>
        <Button onClick={() => setIsAdding(!isAdding)}>
          <Plus size={20} /> Novo Cliente
        </Button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-semibold mb-4">Adicionar Novo Cliente</h3>
          <form onSubmit={handleAddClient} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo *</label>
              <input
                required
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                value={newClient.name || ''}
                onChange={e => setNewClient({ ...newClient, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Telefone/WhatsApp *</label>
              <input
                required
                type="tel"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                value={newClient.phone || ''}
                onChange={e => setNewClient({ ...newClient, phone: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Endereço</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                value={newClient.address || ''}
                onChange={e => setNewClient({ ...newClient, address: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 md:col-span-2 mt-2">
              <Button type="button" variant="ghost" onClick={() => setIsAdding(false)}>Cancelar</Button>
              <Button type="submit">Salvar Cliente</Button>
            </div>
          </form>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Buscar por nome ou telefone..."
          className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClients.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-100 border-dashed">
            Nenhum cliente encontrado.
          </div>
        ) : (
          filteredClients.map(client => (
            <div key={client.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
                  {client.name.charAt(0).toUpperCase()}
                </div>
                <button 
                  onClick={() => handleDelete(client.id)}
                  className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <h3 className="font-bold text-slate-800 text-lg truncate">{client.name}</h3>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-slate-600 text-sm">
                  <Phone size={16} />
                  <span>{client.phone}</span>
                </div>
                {client.address && (
                  <div className="flex items-center gap-2 text-slate-600 text-sm">
                    <MapPin size={16} />
                    <span className="truncate">{client.address}</span>
                  </div>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                <a 
                   href={`https://wa.me/55${client.phone.replace(/\D/g, '')}`} 
                   target="_blank" 
                   rel="noreferrer"
                   className="flex-1 text-center py-1.5 rounded bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
