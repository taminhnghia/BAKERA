import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bot, Cpu, Layers, RefreshCw, Send } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../domain/i18n.ts';
import { authFetch } from '../lib/firebase.ts';

interface AnalyticsResponse {
  kpis: {
    gmvVnd: number;
    collectedVnd: number;
    avgOrderValueVnd: number;
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
    activeOrganizations: number;
    activeProducts: number;
    lowStockCount: number;
    expiringSoonCount: number;
    avgGrossMarginPct: number;
    activeManufacturingOrders: number;
    productionYieldPct: number;
    wasteUnits: number;
    avgEquipmentUtilizationPct: number;
  };
  revenueByChannel: Array<{ channel: string; revenueVnd: number; orders: number }>;
  intelligenceEngines: Array<{ code: string; name: string; mode: string; status: string }>;
  integrations: Array<{ id: string; name: string; useCase: string; status: string }>;
  metricDefinitions: Array<{ metric: string; formula: string }>;
}

interface CopilotMessage {
  role: 'user' | 'assistant';
  text: string;
  source?: string;
}

export const WorkspaceDashboardPage: React.FC = () => {
  const { locale, t } = useApp();
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      role: 'assistant',
      text: 'Xin chào! Tôi là BAKERA AI Business Copilot. Bạn có thể hỏi về biên lợi nhuận công thức, tồn kho FEFO sắp hết hạn, công suất lò hoặc cách tối ưu đơn hàng từ dữ liệu PostgreSQL trực tiếp.',
      source: 'system',
    },
  ]);

  const loadAnalytics = () => {
    setLoading(true);
    authFetch('/api/analytics/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setData(d);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const askCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || asking) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setQuestion('');
    setAsking(true);
    try {
      const res = await authFetch('/api/ai/copilot', {
        method: 'POST',
        body: JSON.stringify({ question: q, locale }),
      });
      const json = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: json.reply || json.error || 'Không có phản hồi từ Copilot.',
          source: json.source,
        },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Lỗi kết nối BAKERA AI Copilot.' }]);
    } finally {
      setAsking(false);
    }
  };

  if (loading || !data) {
    return <div className="py-20 text-center text-sm text-[#543724]/60">{t.loading}</div>;
  }

  const k = data.kpis;

  return (
    <div className="space-y-8">
      {/* Header action bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-[#543724] sm:text-3xl">{t.analyticsTitle}</h1>
          <p className="mt-1 text-xs text-[#543724]/70">
            Toàn bộ chỉ số dưới đây được tính trực tiếp từ Cloud SQL PostgreSQL (không dùng số giả lập tĩnh).
          </p>
        </div>
        <button
          type="button"
          onClick={loadAnalytics}
          className="inline-flex items-center gap-1.5 rounded-sm border border-[#543724]/25 bg-[#FFFDF8] px-3 py-2 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Làm mới dữ liệu thực
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Tổng doanh thu (GMV)', value: formatVnd(k.gmvVnd, locale), sub: `Đã thu: ${formatVnd(k.collectedVnd, locale)}` },
          { label: 'Đơn hàng / AOV', value: `${k.totalOrders} đơn`, sub: `AOV: ${formatVnd(k.avgOrderValueVnd, locale)} · Chờ xử lý: ${k.pendingOrders}` },
          { label: 'Biên gộp TB & Hiệu suất xưởng', value: `${k.avgGrossMarginPct}%`, sub: `Yield: ${k.productionYieldPct}% · Công suất lò: ${k.avgEquipmentUtilizationPct}%` },
          { label: 'Cảnh báo kho FEFO', value: `${k.lowStockCount} tồn thấp`, sub: `${k.expiringSoonCount} lô sắp hết hạn · ${k.activeManufacturingOrders} lệnh SX mở` },
        ].map((card) => (
          <div key={card.label} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
            <div className="text-xs text-[#543724]/65">{card.label}</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#543724]">{card.value}</div>
            <div className="mt-1 text-[11px] text-[#543724]/70">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Split: Revenue Chart + BAKERA AI Copilot */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-[#543724]">Doanh thu theo kênh bán hàng (VND)</h2>
              <p className="text-xs text-[#543724]/65">Tổng hợp thực tế từ bảng orders (Marketplace, POS, Custom Cake, Wholesale, Rescue)</p>
            </div>
            <Link to="/workspace/orders" className="text-xs font-medium text-[#B98246] underline">
              Xem sổ đơn →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueByChannel} margin={{ top: 8, right: 12, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#5437241A" />
                <XAxis dataKey="channel" tick={{ fontSize: 11, fill: '#543724' }} />
                <YAxis tick={{ fontSize: 11, fill: '#543724' }} tickFormatter={(v) => `${Math.round(v / 1000000)}M`} />
                <Tooltip formatter={(val) => formatVnd(Number(val ?? 0), locale)} />
                <Bar dataKey="revenueVnd" fill="#543724" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-5 border-t border-[#543724]/10 pt-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#543724]/70">Định nghĩa công thức KPI minh bạch</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.metricDefinitions.map((m) => (
                <div key={m.metric} className="rounded-sm bg-[#F5EDE1]/60 p-2.5 text-[11px]">
                  <strong className="text-[#543724]">{m.metric}:</strong> <span className="text-[#543724]/80">{m.formula}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live BAKERA AI Business Copilot */}
        <div className="flex flex-col rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#543724]/10 pb-3">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#B98246]" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#543724]">{t.copilotTitle}</h2>
                <div className="text-[11px] text-[#543724]/65">Server-side Gemini Interactions API · Rule Fallback</div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex-1 space-y-3 overflow-y-auto max-h-72 pr-1">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-sm p-3 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-8 bg-[#543724] text-[#FFFDF8]'
                    : 'mr-4 border border-[#543724]/15 bg-[#F5EDE1]/70 text-[#543724]'
                }`}
              >
                <div className="whitespace-pre-line">{m.text}</div>
                {m.source && m.role === 'assistant' && m.source !== 'system' && (
                  <div className="mt-1.5 font-mono text-[10px] uppercase text-[#543724]/60">
                    Nguồn phản hồi: {m.source}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {['Phân tích biên lợi nhuận và tồn kho hiện tại', 'Đề xuất lịch lò tối ưu ca sáng'].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setQuestion(prompt)}
                className="rounded-sm border border-[#543724]/20 px-2 py-1 text-[11px] text-[#543724]/80 hover:bg-[#F5EDE1]"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={askCopilot} className="mt-3 flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t.copilotPlaceholder}
              className="flex-1 rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-xs text-[#543724]"
            />
            <button
              type="submit"
              disabled={asking}
              className="inline-flex items-center gap-1 rounded-sm bg-[#543724] px-3.5 py-2 text-xs font-medium text-[#FFFDF8] hover:bg-[#3d281a] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" /> {asking ? '...' : t.copilotSend}
            </button>
          </form>
        </div>
      </div>

      {/* 16 Intelligence Engines Grid */}
      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#B98246]" />
            <div>
              <h2 className="font-serif text-lg font-medium text-[#543724]">16 Động cơ trí tuệ BAKERA Intelligence (bao gồm BAKERA LINGUA)</h2>
              <p className="text-xs text-[#543724]/65">Mỗi động cơ ghi rõ cơ chế vận hành thực tế (thuật toán xác định hoặc AI server-side có dự phòng)</p>
            </div>
          </div>
          <Link to="/workspace/analytics" className="text-xs font-medium text-[#B98246] underline">
            Chạy thử động cơ →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.intelligenceEngines.map((eng) => (
            <div key={eng.code} className="rounded-sm border border-[#543724]/12 bg-[#F5EDE1]/40 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-[#543724]">{eng.code}</span>
                <span className="font-mono text-[10px] uppercase text-[#35483D]">{eng.status}</span>
              </div>
              <div className="mt-1 font-medium text-[#543724]">{eng.name}</div>
              <div className="mt-0.5 text-[11px] text-[#543724]/70">{eng.mode}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Integration Ecosystem Adapters */}
      <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#B98246]" />
          <div>
            <h2 className="font-serif text-lg font-medium text-[#543724]">Hệ sinh thái tích hợp đối tác (Integration Adapters)</h2>
            <p className="text-xs text-[#543724]/65">Phân biệt trung thực giữa trạng thái demo_mode, mock_adapter, disconnected và unavailable</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
                <th className="py-2">Đối tác</th>
                <th className="py-2">Mục đích kết nối</th>
                <th className="py-2 text-right">Trạng thái cấu hình</th>
              </tr>
            </thead>
            <tbody>
              {data.integrations.map((ad) => (
                <tr key={ad.id} className="border-b border-[#543724]/10">
                  <td className="py-2 font-medium text-[#543724]">{ad.name}</td>
                  <td className="py-2 text-[#543724]/80">{ad.useCase}</td>
                  <td className="py-2 text-right font-mono uppercase text-[#B98246]">{ad.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
