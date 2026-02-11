import React, { useRef } from 'react';
import { Button } from '../components/Button';
import { Download, Upload, Trash2, Database, Save } from 'lucide-react';
import { Client, ProductService, Quote, Transaction, Visit } from '../types';

interface SettingsProps {
  data: {
    clients: Client[];
    products: ProductService[];
    quotes: Quote[];
    transactions: Transaction[];
    visits: Visit[];
  };
  onImport: (data: any) => void;
  onReset: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ data, onImport, onReset }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = `gestorpro_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        
        // Basic validation check
        if (!parsed.clients || !parsed.transactions) {
          throw new Error("Formato inválido");
        }
        
        onImport(parsed);
        alert('Dados restaurados com sucesso!');
      } catch (err) {
        alert('Erro ao ler arquivo. Certifique-se que é um backup válido do GestorPro.');
      }
    };
    reader.readAsText(file);
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-3 mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Dados e Configurações</h2>
       </div>
       
       <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center gap-3 text-blue-800 mb-6">
         <Database size={24} />
         <div>
           <p className="font-semibold">Salvamento Automático Ativo</p>
           <p className="text-sm opacity-80">Seus dados estão sendo salvos automaticamente na memória deste dispositivo.</p>
         </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {/* Export Section */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <div className="flex items-center gap-3 mb-4">
             <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
               <Download size={24} />
             </div>
             <h3 className="font-bold text-lg text-slate-800">Backup (Baixar Dados)</h3>
           </div>
           <p className="text-slate-600 mb-6 text-sm leading-relaxed">
             Gere um arquivo de segurança com todos os seus clientes, orçamentos e financeiro. 
             Ideal para trocar de dispositivo ou garantir que você nunca perca nada.
           </p>
           <Button onClick={handleExport} className="w-full">
             <Save size={18} className="mr-2" /> Baixar Backup Agora
           </Button>
         </div>

         {/* Import Section */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
           <div className="flex items-center gap-3 mb-4">
             <div className="p-2 bg-green-50 text-green-600 rounded-lg">
               <Upload size={24} />
             </div>
             <h3 className="font-bold text-lg text-slate-800">Restaurar Dados</h3>
           </div>
           <p className="text-slate-600 mb-6 text-sm leading-relaxed">
             Tem um arquivo de backup? Carregue-o aqui para recuperar todas as suas informações.
             <br />
             <span className="text-orange-600 font-medium">Atenção: Isso substituirá os dados atuais.</span>
           </p>
           <input 
             type="file" 
             accept=".json" 
             ref={fileInputRef}
             className="hidden"
             onChange={handleFileChange}
           />
           <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="w-full">
             <Upload size={18} className="mr-2" /> Carregar Arquivo de Backup
           </Button>
         </div>

         {/* Reset Section */}
         <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm md:col-span-2 opacity-80 hover:opacity-100 transition-opacity">
           <div className="flex items-center gap-3 mb-4">
             <div className="p-2 bg-red-50 text-red-600 rounded-lg">
               <Trash2 size={24} />
             </div>
             <h3 className="font-bold text-lg text-slate-800">Zona de Perigo</h3>
           </div>
           <div className="flex flex-col md:flex-row items-center justify-between gap-4">
             <p className="text-slate-600 text-sm">
               Deseja começar do zero? Esta opção apagará todos os clientes, transações e orçamentos do aplicativo neste dispositivo.
             </p>
             <Button variant="danger" onClick={() => {
               if(confirm('Tem certeza absoluta? Esta ação não pode ser desfeita e apagará TODOS os seus dados.')) onReset();
             }}>
               Apagar Tudo e Resetar
             </Button>
           </div>
         </div>
       </div>
    </div>
  );
};