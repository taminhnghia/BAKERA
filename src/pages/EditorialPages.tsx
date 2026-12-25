import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calculator, Clock, Flame, Newspaper, Scale, Search } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

interface PublicRecipe {
  id: number;
  code: string;
  name: string;
  category: string;
  version: number;
  yieldQty: number;
  yieldUnit: string;
  laborMinutes: number;
  ingredients: Array<{ name: string; quantity: number; unit: string; isFlour?: boolean }>;
}

// ============================================================
// 1. PUBLIC RECIPE LIBRARY (/recipes — Non-confidential)
// ============================================================
export const RecipeLibraryPage: React.FC = () => {
  const { t } = useApp();
  const [recipes, setRecipes] = useState<PublicRecipe[]>([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [scaleMultiplier, setScaleMultiplier] = useState(1);

  useEffect(() => {
    fetch('/api/public/recipes')
      .then((r) => r.json())
      .then((d) => {
        const list = d.recipes ?? [];
        setRecipes(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const filtered = recipes.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
  });

  const active = filtered.find((r) => r.id === selectedId) ?? filtered[0] ?? null;
  const totalFlour = active
    ? active.ingredients.filter((i) => i.isFlour).reduce((s, i) => s + i.quantity, 0) || active.ingredients[0]?.quantity || 100
    : 100;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#543724]/15 pb-6">
        <div>
          <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">Open Artisan Formulas · Baker’s Percentage</div>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.recipeLibraryTitle}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
            Thư viện công thức bánh công khai theo chuẩn tỷ lệ Baker’s % — hoàn toàn tách biệt với dữ liệu giá vốn nội bộ của từng tiệm bánh.
          </p>
        </div>
        <Link to="/tools" className="inline-flex items-center gap-1.5 rounded-sm bg-[#543724] px-4 py-2 text-xs font-medium text-[#FFFDF8]">
          <Calculator className="h-3.5 w-3.5" /> Mở 40 công cụ nghề bánh
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#543724]/45" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm công thức Sourdough, Croissant, Choux..."
          className="w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] py-2 pl-9 pr-3 text-sm"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {filtered.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setSelectedId(r.id);
                setScaleMultiplier(1);
              }}
              className={`block w-full rounded-sm border p-4 text-left text-xs transition cursor-pointer ${
                active?.id === r.id ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724]'
              }`}
            >
              <div className="font-mono text-[11px] uppercase opacity-75">{r.category} · {r.code}</div>
              <div className="mt-1 font-serif text-lg font-medium">{r.name}</div>
              <div className="mt-1.5 flex items-center gap-3 font-mono text-[11px] opacity-85">
                <span className="inline-flex items-center gap-1"><Scale className="h-3 w-3" /> {r.yieldQty} {r.yieldUnit}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {r.laborMinutes} phút</span>
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {active ? (
            <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#543724]/10 pb-4">
                <div>
                  <div className="font-mono text-xs uppercase text-[#B98246]">{active.category} · v{active.version}</div>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#543724]">{active.name}</h2>
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <span>Hệ số nhân mẻ:</span>
                  <input
                    type="number"
                    min={0.5}
                    max={20}
                    step={0.5}
                    value={scaleMultiplier}
                    onChange={(e) => setScaleMultiplier(Math.max(0.5, Number(e.target.value)))}
                    className="w-20 rounded-sm border border-[#543724]/25 px-2 py-1 font-mono text-xs"
                  />
                  <span className="font-mono font-semibold text-[#543724]">
                    = {Math.round(active.yieldQty * scaleMultiplier)} {active.yieldUnit}
                  </span>
                </label>
              </div>

              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
                    <th className="py-2">Nguyên liệu</th>
                    <th className="py-2 text-right">Định lượng mẻ gốc</th>
                    <th className="py-2 text-right">Định lượng quy đổi (×{scaleMultiplier})</th>
                    <th className="py-2 text-right">Baker’s %</th>
                  </tr>
                </thead>
                <tbody>
                  {active.ingredients.map((ing) => (
                    <tr key={ing.name} className="border-b border-[#543724]/10">
                      <td className="py-2.5 font-medium text-[#543724]">{ing.name}</td>
                      <td className="py-2.5 text-right font-mono">{ing.quantity} {ing.unit}</td>
                      <td className="py-2.5 text-right font-mono font-semibold text-[#B98246]">
                        {Number((ing.quantity * scaleMultiplier).toFixed(1))} {ing.unit}
                      </td>
                      <td className="py-2.5 text-right font-mono">
                        {Number(((ing.quantity / totalFlour) * 100).toFixed(1))}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="rounded-sm bg-[#F5EDE1]/70 p-4 text-xs text-[#543724]/80 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#B98246]" /> Muốn tính giá vốn COGS, hao hụt & biên lợi nhuận riêng cho tiệm?
                </span>
                <Link to="/workspace/recipes" className="font-semibold text-[#543724] underline shrink-0">
                  Mở ERP Công thức →
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-10 text-center text-xs text-[#543724]/65">
              Chưa có công thức phù hợp với từ khóa tìm kiếm.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 2. BAKERY INDUSTRY JOURNAL (/journal)
// ============================================================
const JOURNAL_ARTICLES = [
  {
    id: 'art-sourdough-tropics',
    category: 'Kỹ thuật lên men',
    title: 'Kiểm soát nhiệt độ bột (DDT) và độ ẩm 80% khi làm Sourdough tại khí hậu Việt Nam',
    readMinutes: 7,
    author: 'Bếp trưởng Nguyễn Quốc Bảo · BAKERA Editorial',
    date: '2026-12-18',
    excerpt: 'Tại TP.HCM và Hà Nội mùa hè, nhiệt độ phòng 30–33°C khiến quá trình lên men tăng tốc gấp 2.4 lần. Cách tính nước đá theo công thức DDT giúp ổn định cấu trúc ruột bánh.',
    body: [
      'Khi nhiệt độ môi trường vượt 29°C, men tự nhiên (Levain) phát triển acid acetic và lactic nhanh hơn tốc độ thủy phân tinh bột, dễ gây tình trạng vỏ nhạt màu nhưng ruột quá chua.',
      'Giải pháp chuẩn hóa trong xưởng BAKERA là cố định nhiệt độ bột mục tiêu (DDT) ở mức 24–25°C thông qua công thức 3 hệ số hoặc 4 hệ số (tính thêm nhiệt ma sát của máy trộn xoắn ốc).',
      'Kết hợp tủ ủ lạnh Retarder-Proofer ở 4°C trong 14–16 giờ giúp tăng độ phức hợp hương vị và chủ động lịch nướng ca sáng 5:00 AM mà không cần nhân sự trực đêm.',
    ],
  },
  {
    id: 'art-cogs-margin',
    category: 'Quản trị giá vốn',
    title: 'Phân biệt Gross Margin và Markup: Vì sao nhiều tiệm bánh bán chạy nhưng cuối tháng vẫn lỗ?',
    readMinutes: 6,
    author: 'Lê Thảo Nguyên · Chuyên gia Tài chính F&B',
    date: '2026-12-12',
    excerpt: 'Nhầm lẫn giữa cộng thêm 60% giá vốn (Markup) với biên lợi nhuận gộp 60% (Gross Margin) có thể làm hụt hơn 22% dòng tiền ròng mỗi tháng.',
    body: [
      'Nếu giá vốn một ổ bánh là 100.000₫, cộng thêm 60% Markup cho ra giá bán 160.000₫ — tương đương biên gộp thực tế chỉ đạt 37.5%, không đủ bù chi phí mặt bằng, điện lò và hao hụt cuối ngày.',
      'Để đạt đúng Gross Margin 60%, giá bán trước thuế phải bằng Giá vốn / (1 - 0.60) = 250.000₫ (tương đương 150% Markup).',
      'Ngoài nguyên liệu trực tiếp, xưởng bánh chuyên nghiệp luôn hạch toán đủ 5 cấu phần: Nguyên liệu BOM, nhân công theo phút, điện lò/tủ lạnh, bao bì và tỷ lệ hao hụt dự phòng 4–8%.',
    ],
  },
  {
    id: 'art-fefo-food-passport',
    category: 'An toàn thực phẩm',
    title: 'Triển khai kho FEFO & Mã QR Food Passport giúp giảm 38% hủy nguyên liệu bơ sữa',
    readMinutes: 5,
    author: 'Đội ngũ QA/QC BAKERA',
    date: '2026-12-05',
    excerpt: 'Quản lý theo lô hạn sử dụng (FEFO) thay vì nhập trước xuất trước (FIFO) là chìa khóa bảo vệ chất lượng kem tươi và kích hoạt thu hồi lô trong chưa đầy 60 giây.',
    body: [
      'Hai lô Whipping Cream nhập cách nhau 1 ngày hoàn toàn có thể có hạn sử dụng lệch nhau tới 10 ngày tùy chuyến bay nhập khẩu. Xuất kho theo FIFO dễ bỏ sót lô hết hạn sớm.',
      'Hệ thống kho FEFO tự động ưu tiên xuất lô có hạn gần nhất, đồng thời gắn mã lô nguyên liệu vào Food Passport QR của từng mẻ bánh thành phẩm.',
      'Khi xảy ra sự cố chuỗi lạnh từ nhà cung cấp, tiệm bánh có thể khoanh vùng chính xác mẻ bánh bị ảnh hưởng và hiển thị cảnh báo thu hồi công khai ngay lập tức.',
    ],
  },
];

export const JournalPage: React.FC = () => {
  const { t } = useApp();
  const [activeCat, setActiveCat] = useState('all');
  const [selectedId, setSelectedId] = useState(JOURNAL_ARTICLES[0].id);

  const cats = ['all', ...Array.from(new Set(JOURNAL_ARTICLES.map((a) => a.category)))];
  const visible = activeCat === 'all' ? JOURNAL_ARTICLES : JOURNAL_ARTICLES.filter((a) => a.category === activeCat);
  const current = visible.find((a) => a.id === selectedId) ?? visible[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">BAKERA Industry Journal · Research & Craft</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.journalTitle}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
          Chuyên san phân tích chuyên sâu về kỹ thuật làm bánh, quản trị tài chính xưởng bánh, chuỗi cung ứng lạnh và tiêu chuẩn an toàn thực phẩm.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setActiveCat(c)}
            className={`rounded-sm px-3 py-1.5 font-medium cursor-pointer ${
              activeCat === c ? 'bg-[#543724] text-[#FFFDF8]' : 'border border-[#543724]/20 bg-[#FFFDF8] text-[#543724]'
            }`}
          >
            {c === 'all' ? t.filterAll : c}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {visible.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelectedId(a.id)}
              className={`block w-full rounded-sm border p-5 text-left transition cursor-pointer ${
                current?.id === a.id ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono opacity-80">
                <span>{a.category}</span>
                <span>{a.date} · {a.readMinutes} phút đọc</span>
              </div>
              <h2 className="mt-2 font-serif text-lg font-medium">{a.title}</h2>
              <p className="mt-2 text-xs opacity-80 line-clamp-2">{a.excerpt}</p>
            </button>
          ))}
        </div>

        <article className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-7 space-y-5 lg:col-span-7">
          {current && (
            <>
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#B98246]">
                <Newspaper className="h-4 w-4" /> {current.category} · {current.date}
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#543724] sm:text-3xl">{current.title}</h2>
              <div className="text-xs text-[#543724]/65 border-b border-[#543724]/10 pb-4">
                {current.author} · Thời gian đọc: {current.readMinutes} phút
              </div>
              <p className="text-sm font-medium leading-relaxed text-[#543724]">{current.excerpt}</p>
              <div className="space-y-4 text-sm leading-relaxed text-[#543724]/85">
                {current.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 border-t border-[#543724]/10 pt-5 text-xs">
                <Link to="/tools" className="inline-flex items-center gap-1.5 rounded-sm bg-[#543724] px-3.5 py-2 font-medium text-[#FFFDF8]">
                  <BookOpen className="h-3.5 w-3.5" /> Thực hành ngay với 40 công cụ BAKERA
                </Link>
                <Link to="/community" className="rounded-sm border border-[#543724]/25 px-3.5 py-2 font-medium text-[#543724]">
                  Thảo luận trong Cộng đồng
                </Link>
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
};
