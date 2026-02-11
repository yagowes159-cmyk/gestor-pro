import { GoogleGenAI } from "@google/genai";
import { Quote, Transaction } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuoteMessage = async (quote: Quote, clientName: string): Promise<string> => {
  try {
    const prompt = `
      Você é um assistente pessoal profissional e educado.
      Escreva uma mensagem curta e cordial de WhatsApp para enviar este orçamento para o cliente ${clientName}.
      Detalhes do orçamento:
      Total: R$ ${quote.total.toFixed(2)}
      Itens: ${quote.items.map(i => i.name).join(', ')}.
      
      A mensagem deve ser amigável, profissional e pedir confirmação. Não use placeholders.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Olá! Segue o orçamento solicitado. Fico no aguardo.";
  } catch (error) {
    console.error("Erro ao gerar mensagem com IA:", error);
    return "Olá! Segue o orçamento conforme combinado.";
  }
};

export const analyzeFinance = async (transactions: Transaction[]): Promise<string> => {
  try {
    const summary = JSON.stringify(transactions.slice(-20)); // Analyze last 20
    const prompt = `
      Analise estas transações financeiras (JSON) de um pequeno negócio:
      ${summary}
      
      Dê um feedback curto (máximo 2 parágrafos) sobre a saúde financeira, apontando se estamos gastando muito ou se o fluxo está saudável. Fale em Português do Brasil.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Não foi possível analisar os dados no momento.";
  } catch (error) {
    console.error("Erro ao analisar finanças:", error);
    return "Erro ao conectar com o consultor IA.";
  }
};
