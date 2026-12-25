import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calculator, Clock, Flame, Newspaper, Scale, Search, ShoppingBag } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useApp } from '../context/AppContext.tsx';
import { CONTENT_COMMERCE_ARTICLES } from '../domain/commerceGraph.ts';
import { formatVnd } from '../domain/i18n.ts';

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

// JournalPage consumes CONTENT_COMMERCE_ARTICLES from src/domain/commerceGraph.ts

export const JournalPage: React.FC = () => {
  const { t, locale, addToCart } = useApp();
  const [activeCat, setActiveCat] = useState('all');
  const [selectedId, setSelectedId] = useState(CONTENT_COMMERCE_ARTICLES[0].id);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);

  const cats = ['all', ...Array.from(new Set(CONTENT_COMMERCE_ARTICLES.map((a) => a.category)))];
  const visible = activeCat === 'all' ? CONTENT_COMMERCE_ARTICLES : CONTENT_COMMERCE_ARTICLES.filter((a) => a.category === activeCat);
  const current = visible.find((a) => a.id === selectedId) ?? visible[0];

  useEffect(() => {
    if (!current) return;
    const cat = current.relatedCategories[0] || '';
    fetch(`/api/products?category=${encodeURIComponent(cat)}&limit=4&audience=consumer`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setRelatedProducts(d?.products || []))
      .catch(() => setRelatedProducts([]));
  }, [current]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 pb-24">
      <SeoHead
        title="Tạp chí & Cẩm nang bánh — BAKERA Journal"
        description="Cẩm nang chọn bánh sinh nhật, tổ chức Tea Break văn phòng, kỹ thuật làm bánh và truy xuất Food Passport QR gắn liền sản phẩm thật."
        canonicalPath="/journal"
      />
      <div className="border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">BAKERA Journal · Content Commerce</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.journalTitle}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
          Chuyên san kiến thức chọn bánh, tổ chức tiệc, kỹ thuật lên men và an toàn thực phẩm — kết nối trực tiếp tới sản phẩm, dịp lễ và công cụ nghề bánh.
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
              className={`block w-full rounded-xl border p-5 text-left transition cursor-pointer ${
                current?.id === a.id ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono opacity-80">
                <span>{a.category}</span>
                <span>{a.date} · {a.readMinutes} phút đọc</span>
              </div>
              <h2 className="mt-2 font-serif text-lg font-medium">{a.titleVi}</h2>
              <p className="mt-2 text-xs opacity-80 line-clamp-2">{a.excerpt}</p>
            </button>
          ))}
        </div>

        <article className="rounded-xl border border-[#543724]/15 bg-[#FFFDF8] p-7 space-y-6 lg:col-span-7">
          {current && (
            <>
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#F5EDE1]">
                <SafeImage src={current.imageUrl} alt={current.titleVi} />
              </div>
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#B98246]">
                <Newspaper className="h-4 w-4" /> {current.category} · {current.date}
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#543724] sm:text-3xl">{current.titleVi}</h2>
              <div className="text-xs text-[#543724]/65 border-b border-[#543724]/10 pb-4">
                {current.author} · Thời gian đọc: {current.readMinutes} phút
              </div>
              <p className="text-sm font-medium leading-relaxed text-[#543724]">{current.excerpt}</p>
              <div className="space-y-4 text-sm leading-relaxed text-[#543724]/85">
                {current.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Shop the Story: Related Products */}
              {relatedProducts.length > 0 && (
                <div className="pt-5 border-t border-[#543724]/12 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-semibold text-[#2A1C12]">Sản phẩm liên quan trong bài viết</h3>
                    <Link
                      to={`/market/${encodeURIComponent(current.relatedCategories[0] || '')}`}
                      className="text-xs font-semibold text-[#8A5A19] underline"
                    >
                      Xem cả danh mục →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relatedProducts.map((p) => (
                      <div key={p.slug} className="flex items-center gap-3 p-2.5 rounded-lg border border-[#543724]/12 bg-white">
                        <Link to={`/products/${p.slug}`} className="w-16 h-16 rounded-lg overflow-hidden bg-[#F5EDE1] shrink-0">
                          <SafeImage src={p.imageUrl} alt={p.name} />
                        </Link>
                        <div className="min-w-0 flex-1 space-y-1">
                          <Link to={`/products/${p.slug}`} className="text-xs font-semibold text-[#2A1C12] line-clamp-1 hover:text-[#B88635]">
                            {p.name}
                          </Link>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-[#543724]">{formatVnd(p.priceVnd, locale)}</span>
                            <button
                              type="button"
                              onClick={() =>
                                addToCart({
                                  productId: p.id,
                                  organizationId: p.organizationId,
                                  name: p.name,
                                  bakeryName: p.bakeryName,
                                  variantSummary: 'Từ bài viết Journal',
                                  unitPriceVnd: p.priceVnd,
                                  imageUrl: p.imageUrl,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#543724] text-white text-[11px] font-medium cursor-pointer"
                            >
                              <ShoppingBag className="w-3 h-3" /> Thêm
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 border-t border-[#543724]/10 pt-5 text-xs">
                {current.relatedOccasions.map((occ) => (
                  <Link key={occ} to={`/moments/${occ}`} className="px-3 py-1.5 rounded-lg bg-[#FFF6E5] text-[#543724] font-medium">
                    Dịp: {occ}
                  </Link>
                ))}
                {current.relatedStudioTemplate && (
                  <Link to={current.relatedStudioTemplate} className="px-3 py-1.5 rounded-lg bg-[#543724] text-[#FFFDF8] font-medium">
                    Mở Cake Studio 3D
                  </Link>
                )}
                <Link to={current.relatedToolsPath || '/tools'} className="inline-flex items-center gap-1.5 rounded-lg border border-[#543724]/25 px-3 py-1.5 font-medium text-[#543724]">
                  <BookOpen className="h-3.5 w-3.5" /> Mở công cụ liên quan
                </Link>
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
};
