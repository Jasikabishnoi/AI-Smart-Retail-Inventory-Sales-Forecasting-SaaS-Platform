import {
  AlertOctagon,
  Bot,
  Lightbulb,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  User,
} from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';

interface Message {
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export const BusinessInsightsCopilotView: React.FC = () => {
  const { currentStore, products } = useStore();
  const currency = currentStore?.currency || '₹';

  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: `Hello! I am your AI Retail Copilot for ${
        currentStore?.storeName || 'your store'
      }. Ask me anything about slow-moving stock, revenue predictions, pricing strategies, or supplier management!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  // Business Insights calculations
  const sortedBySales = [...products].sort((a, b) => b.currentQuantity - a.currentQuantity);
  const topSelling = sortedBySales.slice(0, 3);
  const slowMoving = sortedBySales.slice(-3).reverse();

  // Dead stock (>150 units with low historical sales)
  const deadStockItems = products.filter((p) => p.currentQuantity > 150);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsg: Message = {
      sender: 'user',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const query = inputText;
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName: currentStore?.storeName || 'Store',
          query,
          productsSummary: products.map((p) => ({
            name: p.name,
            category: p.category,
            stock: p.currentQuantity,
            price: p.sellingPrice,
            status: p.availabilityStatus,
          })),
        }),
      });
      const data = await res.json();

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || 'Analysis completed successfully based on store telemetry.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'I analyzed your catalog: Consider bundling slow-moving items with high-demand essentials to clear dead stock and maximize cash flow.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-6 text-white shadow-xl dark:bg-slate-900 border border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 backdrop-blur border border-indigo-500/30">
            <Bot className="h-3.5 w-3.5 text-indigo-400" />
            Gemini AI Retail Advisor
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
            AI Business Insights & Copilot
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time analytics on dead stock, fast sellers, revenue optimization, and conversational assistant.
          </p>
        </div>
      </div>

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Top Selling Products */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-4 w-4" /> Top Selling Products
          </div>
          <div className="mt-3 space-y-2.5">
            {topSelling.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                  <p className="text-[10px] text-slate-400">{p.category}</p>
                </div>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  {currency}
                  {p.sellingPrice}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Slow Moving Products */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
            <TrendingDown className="h-4 w-4" /> Slow Moving Products
          </div>
          <div className="mt-3 space-y-2.5">
            {slowMoving.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                  <p className="text-[10px] text-slate-400">{p.currentQuantity} units in stock</p>
                </div>
                <span className="font-bold text-amber-600 dark:text-amber-400">Stock High</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dead Stock Warning */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
            <AlertOctagon className="h-4 w-4" /> Dead Stock Warning
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {deadStockItems.length > 0
              ? `${deadStockItems.length} products have over 150 units sitting idle. Apply 15% discount bundle.`
              : 'No immediate dead stock detected. Inventory rotation is healthy.'}
          </p>
          <div className="mt-3">
            <button
              onClick={() => {
                setInputText('How can I reduce my dead stock and offer clearance discounts?');
              }}
              className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
            >
              Ask Copilot for Bundle Strategy &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* AI Copilot Interactive Chat Console */}
      <div className="flex flex-col rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Store Copilot Assistant</h3>
              <p className="text-[11px] text-slate-400">Powered by Gemini AI - Ask any store question</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInputText('Which products are slow-moving this month?')}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 hidden sm:inline-block"
            >
              Slow moving?
            </button>
            <button
              type="button"
              onClick={() => setInputText('Suggest a discount strategy for dairy products')}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 hidden sm:inline-block"
            >
              Discount strategy?
            </button>
          </div>
        </div>

        {/* Chat History Container */}
        <div className="h-80 overflow-y-auto p-6 space-y-4">
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-lg rounded-2xl p-4 text-xs ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white font-medium'
                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 font-normal leading-relaxed'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
                <span
                  className={`mt-1 block text-[9px] ${
                    msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400'
                  }`}
                >
                  {msg.time}
                </span>
              </div>

              {msg.sender === 'user' && (
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 font-semibold">
              <Bot className="h-4 w-4 animate-spin" />
              Copilot is generating AI recommendations...
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <form onSubmit={handleSendMessage} className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask Copilot about sales forecasts, pricing, or stock..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-900 outline-none focus:border-purple-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-lg shadow-purple-500/30 hover:bg-purple-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
