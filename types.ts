export interface Client {
  id: string;
  name: string;
  phone: string;
  address: string;
  email?: string;
}

export interface ProductService {
  id: string;
  name: string;
  price: number;
  type: 'service' | 'product';
  description?: string;
}

export interface QuoteItem {
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Quote {
  id: string;
  clientId: string;
  clientName: string;
  items: QuoteItem[];
  total: number;
  date: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected';
  notes?: string;
  aiMessage?: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  category: string;
}

export interface Visit {
  id: string;
  clientId: string;
  clientName: string;
  date: string; // ISO string
  time: string;
  notes: string;
  completed: boolean;
}

export type ViewState = 'dashboard' | 'schedule' | 'clients' | 'quotes' | 'finance' | 'products' | 'settings';
