import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, Check, Heart, MessageSquare, Send, Shield, Sparkles, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd, LOCALE_OPTIONS } from '../domain/i18n.ts';
import { BAKERA_ROLES } from '../domain/roles.ts';
import { authFetch } from '../lib/firebase.ts';
import { SafeImage } from '../components/SafeImage.tsx';

// ============================================================
// BAKERA ACADEMY & WORKSHOPS
// ============================================================
interface CourseRow {
  id: number;
  slug: string;
  title: string;
  instructorName: string;
  category: string;
  level: string;
  format: string;
  durationHours: number;
  priceVnd: number;
  certificateIncluded: boolean;
  enrolledCount: number;
  imageUrl: string;
  syllabus: string[];
}

export const AcademyPage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolledIds, setEnrolledIds] = useState<number[]>([]);

  useEffect(() => {
    fetch('/api/courses')
      .then((r) => r.json())
      .then((d) => setCourses(d.courses ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">BAKERA Academy · Workshops · Certificates</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.academyTitle}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
          Khóa học nghề bánh thực hành, quản trị vận hành xưởng bánh, HACCP và kỹ thuật lên men Sourdough cùng các bếp trưởng giàu kinh nghiệm.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#543724]/60">{t.loading}</div>
      ) : (
        <div className="grid gap-8 md:grid-cols-3">
          {courses.map((c) => {
            const enrolled = enrolledIds.includes(c.id);
            return (
              <article key={c.id} className="flex flex-col overflow-hidden rounded-sm border border-[#543724]/15 bg-[#FFFDF8]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5EDE1]">
                  <SafeImage src={c.imageUrl} alt={c.title} className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="text-[11px] uppercase tracking-wider text-[#B98246]">
                    {c.category} · {c.level} · {c.format}
                  </div>
                  <h2 className="mt-1.5 font-serif text-xl font-medium text-[#543724]">{c.title}</h2>
                  <div className="mt-1 text-xs text-[#543724]/70">
                    Giảng viên: {c.instructorName} · {c.durationHours} giờ · {c.enrolledCount} học viên
                  </div>
                  <ul className="mt-4 flex-1 space-y-1.5 border-t border-[#543724]/10 pt-3 text-xs text-[#543724]/80">
                    {c.syllabus.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B98246]" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-center justify-between border-t border-[#543724]/10 pt-4">
                    <div>
                      <div className="font-mono text-lg font-semibold text-[#543724]">{formatVnd(c.priceVnd, locale)}</div>
                      {c.certificateIncluded && <div className="text-[11px] text-[#35483D]">Kèm chứng nhận hoàn thành BAKERA</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEnrolledIds((prev) => (prev.includes(c.id) ? prev : [...prev, c.id]));
                        showToast(`Đã ghi danh demo khóa "${c.title}".`, 'success');
                      }}
                      className={`rounded-sm px-4 py-2 text-xs font-medium ${
                        enrolled ? 'bg-[#35483D] text-[#FFFDF8]' : 'bg-[#543724] text-[#FFFDF8] hover:bg-[#3d281a]'
                      }`}
                    >
                      {enrolled ? 'Đã đăng ký (Demo)' : 'Đăng ký học'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================
// BAKERA COMMUNITY, RECIPES & INDUSTRY JOURNAL
// ============================================================
interface CommunityPostRow {
  id: number;
  authorName: string;
  authorRole: string;
  bakeryName: string;
  category: string;
  title: string;
  body: string;
  likesCount: number;
  createdAt: string;
}

export const CommunityPage: React.FC = () => {
  const { t, profile, showToast } = useApp();
  const [posts, setPosts] = useState<CommunityPostRow[]>([]);
  const [category, setCategory] = useState('all');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [postCat, setPostCat] = useState<'showcase' | 'recipe' | 'event' | 'competition' | 'job'>('showcase');
  const [submitting, setSubmitting] = useState(false);

  const loadPosts = () => {
    fetch('/api/community')
      .then((r) => r.json())
      .then((d) => setPosts(d.posts ?? []));
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4 || body.trim().length < 10) {
      showToast('Vui lòng nhập tiêu đề (>=4 ký tự) và nội dung (>=10 ký tự).', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/community', {
        method: 'POST',
        body: JSON.stringify({
          authorName: profile?.fullName || 'Nghệ nhân BAKERA',
          authorRole: profile?.activeRole || 'pastry_chef',
          bakeryName: 'BAKERA Community Member',
          category: postCat,
          title: title.trim(),
          body: body.trim(),
        }),
      });
      if (res.ok) {
        setTitle('');
        setBody('');
        showToast('Đã đăng bài lên Cộng đồng BAKERA!', 'success');
        loadPosts();
      } else {
        const err = await res.json();
        showToast(err.error || 'Không thể đăng bài.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = category === 'all' ? posts : posts.filter((p) => p.category === category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">BAKERA Community · Recipes · Jobs & Events</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.communityTitle}</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              ['all', 'Tất cả'],
              ['showcase', 'Tác phẩm bánh'],
              ['recipe', 'Công thức & Kỹ thuật'],
              ['event', 'Sự kiện ngành'],
              ['competition', 'Cuộc thi'],
              ['job', 'Tuyển dụng thợ bánh'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCategory(id)}
                className={`rounded-sm px-3 py-1.5 font-medium ${
                  category === id ? 'bg-[#543724] text-[#FFFDF8]' : 'border border-[#543724]/15 bg-[#FFFDF8] text-[#543724]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filtered.map((p) => (
            <article key={p.id} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#543724]/65">
                <span>
                  <strong className="text-[#543724]">{p.authorName}</strong> · {p.authorRole} · {p.bakeryName}
                </span>
                <span className="font-mono uppercase text-[#B98246]">{p.category}</span>
              </div>
              <h2 className="mt-2 font-serif text-xl font-medium text-[#543724]">{p.title}</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#543724]/85">{p.body}</p>
              <div className="mt-4 flex items-center gap-4 border-t border-[#543724]/10 pt-3 text-xs text-[#543724]/70">
                <span className="inline-flex items-center gap-1"><Heart className="h-3.5 w-3.5 text-[#B98246]" /> {p.likesCount} lượt yêu thích</span>
                <span className="inline-flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> Thảo luận chuyên môn</span>
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <form onSubmit={handlePublish} className="rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 space-y-3">
            <h3 className="font-serif text-lg font-medium text-[#543724]">Chia sẻ với cộng đồng ngành bánh</h3>
            <label className="block text-xs">
              <span>Chuyên mục</span>
              <select
                value={postCat}
                onChange={(e) => setPostCat(e.target.value as typeof postCat)}
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"
              >
                <option value="showcase">Tác phẩm bánh</option>
                <option value="recipe">Công thức & Kỹ thuật</option>
                <option value="event">Sự kiện ngành</option>
                <option value="competition">Cuộc thi</option>
                <option value="job">Tuyển dụng thợ bánh</option>
              </select>
            </label>
            <label className="block text-xs">
              <span>Tiêu đề</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Kinh nghiệm kiểm soát nhiệt lò đối lưu..."
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs">
              <span>Nội dung chia sẻ</span>
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Mô tả kỹ thuật, kết quả mẻ nướng hoặc câu hỏi thảo luận..."
                className="mt-1 w-full rounded-sm border border-[#543724]/20 bg-[#FFFDF8] px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#543724] px-4 py-2.5 text-sm font-medium text-[#FFFDF8] hover:bg-[#3d281a] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Đang đăng...' : 'Đăng bài vào PostgreSQL'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};

// ============================================================
// CONFIGURABLE 7-PLAN PRICING PAGE
// ============================================================
const PRICING_PLANS = [
  {
    id: 'free',
    name: 'Free',
    priceVnd: 0,
    audience: 'Người yêu bánh & học viên',
    features: ['Khám phá Chợ bánh, Bản đồ GEO & Cứu bánh tươi', '40 công cụ tính toán nghề bánh miễn phí', 'Thiết kế bánh 3D & gửi yêu cầu báo giá trực tiếp'],
  },
  {
    id: 'home_baker',
    name: 'Home Baker',
    priceVnd: 199000,
    audience: 'Thợ bánh tại gia & bếp cá nhân',
    features: ['Gian hàng cá nhân có bảo vệ địa chỉ riêng tư', 'Quản lý công thức, tính giá vốn COGS & báo giá bánh', 'Nhận đơn hàng đặt trước và đặt cọc (Demo)'],
  },
  {
    id: 'starter_bakery',
    name: 'Starter Bakery',
    priceVnd: 590000,
    audience: 'Tiệm bánh 1 chi nhánh',
    features: ['POS bán hàng tại quầy + quản lý ca thu ngân', 'Quản lý kho FEFO theo lô hạn sử dụng & cảnh báo tồn thấp', 'Tạo mã QR Food Passport truy xuất nguồn gốc'],
  },
  {
    id: 'growth_bakery',
    name: 'Growth Bakery',
    priceVnd: 1490000,
    audience: 'Tiệm bánh quy mô vừa & đa kênh',
    highlighted: true,
    features: ['Đa chi nhánh + đồng bộ Chợ bánh, POS & Cứu bánh tươi', 'Lập lịch sản xuất 12 công đoạn & quản lý thiết bị lò', '16 Động cơ trí tuệ BAKERA + AI Copilot & BI trực tiếp'],
  },
  {
    id: 'factory_oem',
    name: 'Bakery Factory / OEM',
    priceVnd: 3900000,
    audience: 'Xưởng trung tâm & sản xuất sỉ B2B',
    features: ['Quản trị BOM đa cấp, định mức hao hụt & sản lượng ca', 'Bán sỉ B2B theo MOQ, hợp đồng & xuất khẩu lô hàng', 'Quy trình thu hồi lô (Recall) và kiểm toán HACCP/ISO'],
  },
  {
    id: 'supplier_b2b',
    name: 'Supplier / Distributor',
    priceVnd: 2490000,
    audience: 'Nhà cung cấp nguyên liệu & máy móc',
    features: ['Danh mục B2B nguyên liệu, bao bì & thiết bị chuyên ngành', 'Báo giá tự động khi tiệm bánh chạm ngưỡng tồn kho tối thiểu', 'Quản lý đại lý phân phối & đối soát công nợ'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise / Franchise',
    priceVnd: null,
    audience: 'Chuỗi tiệm bánh & tập đoàn nhượng quyền',
    features: ['Không giới hạn chi nhánh, phân quyền 30 vai trò tùy chỉnh', 'Tích hợp ERP/Kế toán NEXO, BIZBOX, PayOS chính thức', 'SLA riêng, triển khai hạ tầng & đào tạo vận hành'],
  },
];

export const PricingPage: React.FC = () => {
  const { locale, t, showToast } = useApp();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#543724]/15 pb-6">
        <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">Configurable Commercial Plans</div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#543724] sm:text-4xl">{t.pricingTitle}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#543724]/75">
          Một nền tảng BAKERA hợp nhất — mở rộng tính năng theo quy mô từ thợ bánh tại gia đến chuỗi nhà máy. Mức giá có thể cấu hình theo chu kỳ triển khai; chế độ hiện tại không phát sinh thu phí thật.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PRICING_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`flex flex-col justify-between rounded-sm border p-6 ${
              plan.highlighted ? 'border-[#543724] bg-[#543724] text-[#FFFDF8]' : 'border-[#543724]/15 bg-[#FFFDF8] text-[#543724]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium">{plan.name}</h2>
                {plan.highlighted && <span className="font-mono text-[11px] uppercase text-[#F5EDE1]">Phổ biến</span>}
              </div>
              <p className={`mt-1 text-xs ${plan.highlighted ? 'text-[#F5EDE1]/80' : 'text-[#543724]/70'}`}>{plan.audience}</p>
              <div className="mt-4 font-mono text-2xl font-semibold">
                {plan.priceVnd === null ? 'Liên hệ báo giá' : plan.priceVnd === 0 ? '0 ₫ / tháng' : `${formatVnd(plan.priceVnd, locale)} / tháng`}
              </div>
              <ul className="mt-5 space-y-2 border-t border-current/15 pt-4 text-xs">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B98246]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => showToast(`Đã ghi nhận quan tâm gói ${plan.name} (Chế độ Demo — chưa kích hoạt thu phí thật).`, 'info')}
              className={`mt-6 w-full rounded-sm px-4 py-2.5 text-xs font-medium cursor-pointer ${
                plan.highlighted
                  ? 'bg-[#B98246] text-[#FFFDF8] hover:bg-[#a67139]'
                  : 'border border-[#543724]/30 text-[#543724] hover:bg-[#F5EDE1]'
              }`}
            >
              Chọn gói (Chế độ Demo)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================
// CUSTOMER ACCOUNT, REAL FIREBASE AUTH & ORGANIZATION REGISTRATION
// ============================================================
export const AccountPage: React.FC = () => {
  const {
    t,
    locale,
    setLocale,
    firebaseUser,
    profile,
    memberships,
    activeRole,
    demoMode,
    explicitDemoRole,
    activateDemoRole,
    signIn,
    emailSignIn,
    emailRegister,
    sendVerifyEmail,
    resetPassword,
    signOut,
    refreshProfile,
    showToast,
  } = useApp();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<'bakery' | 'factory' | 'supplier' | 'home_baker' | 'franchise'>('bakery');
  const [orgCity, setOrgCity] = useState('TP. Hồ Chí Minh');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgPhone, setOrgPhone] = useState('');
  const [creatingOrg, setCreatingOrg] = useState(false);

  const [orders, setOrders] = useState<Array<{ id: number; orderNumber: string; channel: string; status: string; totalVnd: number; scheduledAt: string }>>([]);
  const [designs, setDesigns] = useState<Array<{ id: number; title: string; shape: string; tiers: number; sizeCm: number; estimatedPriceVnd: number; eventDate: string }>>([]);

  useEffect(() => {
    fetch('/api/cake-designs')
      .then((r) => r.json())
      .then((d) => setDesigns((d.designs ?? []).slice(0, 6)))
      .catch(() => {});

    if (firebaseUser || (demoMode && explicitDemoRole)) {
      authFetch('/api/orders')
        .then((r) => (r.ok ? r.json() : { orders: [] }))
        .then((o) => setOrders((o.orders ?? []).slice(0, 8)))
        .catch(() => setOrders([]));
    } else {
      setOrders([]);
    }
  }, [firebaseUser, demoMode, explicitDemoRole]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    try {
      if (authTab === 'login') {
        await emailSignIn(email, password);
      } else if (authTab === 'register') {
        await emailRegister(email, password, fullName);
      } else {
        await resetPassword(email);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegisterOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      showToast('Vui lòng đăng nhập tài khoản trước khi đăng ký tổ chức.', 'error');
      return;
    }
    setCreatingOrg(true);
    try {
      const res = await authFetch('/api/organizations/register', {
        method: 'POST',
        body: JSON.stringify({
          name: orgName.trim(),
          businessType: orgType,
          city: orgCity.trim(),
          address: orgAddress.trim(),
          phone: orgPhone.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Không thể đăng ký tổ chức.', 'error');
        return;
      }
      setOrgName('');
      setOrgAddress('');
      setOrgPhone('');
      await refreshProfile();
      showToast(`Đã tạo tổ chức "${json.organization.name}" và gán vai trò ${json.assignedRole}.`, 'success');
    } finally {
      setCreatingOrg(false);
    }
  };

  const handleAccountDeleteRequest = async () => {
    const res = await authFetch('/api/account/delete-request', {
      method: 'POST',
      body: JSON.stringify({ reason: 'User self-service deletion request from Account page' }),
    });
    const json = await res.json();
    if (res.ok) {
      showToast(json.message || 'Đã ghi nhận yêu cầu xóa tài khoản.', 'info');
    } else {
      showToast(json.error || 'Không thể gửi yêu cầu.', 'error');
    }
  };

  const roleDef = BAKERA_ROLES.find((r) => r.id === activeRole) ?? BAKERA_ROLES[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#543724]/15 pb-6">
        <div>
          <div className="text-xs font-medium uppercase tracking-widest text-[#B98246]">BAKERA Unified Identity · Firebase Auth</div>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#543724]">Tài khoản, Đơn hàng & Đăng ký Doanh nghiệp</h1>
        </div>
        {firebaseUser && (
          <button
            type="button"
            onClick={signOut}
            className="rounded-sm border border-[#543724]/25 px-4 py-2 text-xs font-medium text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
          >
            {t.navSignOut} ({firebaseUser.email})
          </button>
        )}
      </div>

      {firebaseUser && !firebaseUser.emailVerified && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#B98246]/40 bg-[#F5EDE1] px-4 py-3 text-xs text-[#543724]">
          <span>Email của bạn chưa được xác minh. Xác minh email để tăng bảo mật cho tài khoản tổ chức.</span>
          <button
            type="button"
            onClick={sendVerifyEmail}
            className="rounded-sm bg-[#543724] px-3 py-1.5 font-medium text-[#FFFDF8] cursor-pointer"
          >
            Gửi lại email xác minh
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Auth / Identity & Preferences */}
        <section className="space-y-5 lg:col-span-5">
          {!firebaseUser ? (
            <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-4">
              <div className="flex gap-2 border-b border-[#543724]/10 pb-3 text-xs">
                {[
                  ['login', 'Đăng nhập'],
                  ['register', 'Đăng ký mới'],
                  ['reset', 'Quên mật khẩu'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAuthTab(id as typeof authTab)}
                    className={`rounded-sm px-3 py-1.5 font-medium cursor-pointer ${
                      authTab === id ? 'bg-[#543724] text-[#FFFDF8]' : 'text-[#543724]/75 hover:bg-[#F5EDE1]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={signIn}
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#543724] px-4 py-2.5 text-xs font-medium text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer"
              >
                <UserCheck className="h-4 w-4" /> Tiếp tục với Google (Firebase Auth)
              </button>

              <form onSubmit={handleAuthSubmit} className="space-y-3 border-t border-[#543724]/10 pt-3">
                {authTab === 'register' && (
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Họ và tên"
                    className="w-full rounded-sm border border-[#543724]/20 bg-white px-3 py-2 text-xs"
                  />
                )}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Địa chỉ email"
                  className="w-full rounded-sm border border-[#543724]/20 bg-white px-3 py-2 text-xs"
                />
                {authTab !== 'reset' && (
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu (>= 6 ký tự)"
                    className="w-full rounded-sm border border-[#543724]/20 bg-white px-3 py-2 text-xs"
                  />
                )}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-sm border border-[#543724] py-2 text-xs font-semibold text-[#543724] hover:bg-[#F5EDE1] cursor-pointer"
                >
                  {authBusy
                    ? 'Đang xử lý...'
                    : authTab === 'login'
                      ? 'Đăng nhập bằng Email'
                      : authTab === 'register'
                        ? 'Tạo tài khoản (Vai trò mặc định: Người tiêu dùng)'
                        : 'Gửi liên kết đặt lại mật khẩu'}
                </button>
              </form>

              {demoMode && (
                <div className="rounded-sm border border-[#B98246]/35 bg-[#F5EDE1]/70 p-3 text-xs space-y-2">
                  <div className="font-semibold text-[#543724]">Chế độ Demo tách biệt (DEMO_MODE)</div>
                  <p className="text-[11px] text-[#543724]/75">
                    Trạng thái hiện tại: <strong className="font-mono">{explicitDemoRole || 'guest'}</strong>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => activateDemoRole('bakery_owner')}
                      className="flex-1 rounded-sm bg-[#B98246] px-2.5 py-1.5 text-[11px] font-medium text-[#FFFDF8] cursor-pointer"
                    >
                      Bật Demo Chủ tiệm
                    </button>
                    {explicitDemoRole && (
                      <button
                        type="button"
                        onClick={() => activateDemoRole(null)}
                        className="rounded-sm border border-[#543724]/25 px-2.5 py-1.5 text-[11px] text-[#543724] cursor-pointer"
                      >
                        Thoát Demo
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#543724] text-[#FFFDF8]">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-medium text-[#543724]">{profile?.fullName || firebaseUser.displayName || 'Thành viên BAKERA'}</div>
                  <div className="text-xs text-[#543724]/70">{profile?.email || firebaseUser.email}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-[#543724]/10 pt-4 text-xs">
                <div>
                  <div className="text-[#543724]/60">Vai trò máy chủ xác thực</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#543724]">{roleDef.labelVi}</div>
                </div>
                <div>
                  <div className="text-[#543724]/60">Điểm thành viên / Hạng</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#B98246]">
                    {profile?.loyaltyPoints ?? 0} pts · {(profile?.membershipTier ?? 'bronze').toUpperCase()}
                  </div>
                </div>
              </div>
              {memberships.length > 0 && (
                <div className="border-t border-[#543724]/10 pt-3 text-xs">
                  <div className="font-semibold text-[#543724]">Tổ chức đã tham gia ({memberships.length})</div>
                  <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-[#543724]/80">
                    {memberships.map((m, idx) => (
                      <li key={idx}>
                        Org #{m.organizationId} · {m.role} · {m.status}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-[#543724]/10 pt-3 text-xs">
                <Link to="/workspace/dashboard" className="font-semibold text-[#543724] underline">
                  Mở {t.navWorkspace} →
                </Link>
                <button type="button" onClick={handleAccountDeleteRequest} className="text-[#9E3C26] hover:underline cursor-pointer">
                  Yêu cầu xóa tài khoản
                </button>
              </div>
            </div>
          )}

          {/* 6-Language Preferences (Never alters role) */}
          <div className="rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/70 p-5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#543724]">
              <Shield className="h-3.5 w-3.5 text-[#B98246]" /> Ngôn ngữ hiển thị (6 ngôn ngữ thuần túy)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`rounded-sm px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    locale === opt.code ? 'bg-[#543724] text-[#FFFDF8]' : 'border border-[#543724]/20 bg-[#FFFDF8] text-[#543724]'
                  }`}
                >
                  {opt.nativeName}
                </button>
              ))}
            </div>
          </div>

          {/* Real Organization Registration (Server-Side Role Assignment) */}
          {firebaseUser && (
            <form onSubmit={handleRegisterOrg} className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#B98246]">Đăng ký Doanh nghiệp / Tiệm bánh mới</div>
              <p className="text-[11px] text-[#543724]/75">
                Tạo tổ chức thật trong PostgreSQL — máy chủ sẽ tự động cấp quyền chủ sở hữu tương ứng cho tổ chức của bạn.
              </p>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Tên tiệm bánh / nhà máy / nhà cung cấp"
                className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={orgType}
                  onChange={(e) => setOrgType(e.target.value as typeof orgType)}
                  className="rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
                >
                  <option value="bakery">Tiệm bánh (Bakery)</option>
                  <option value="home_baker">Thợ bánh tại gia</option>
                  <option value="factory">Nhà máy / Xưởng OEM</option>
                  <option value="supplier">Nhà cung cấp B2B</option>
                  <option value="franchise">Chuỗi nhượng quyền</option>
                </select>
                <input
                  type="text"
                  required
                  value={orgCity}
                  onChange={(e) => setOrgCity(e.target.value)}
                  placeholder="Thành phố"
                  className="rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={orgAddress}
                onChange={(e) => setOrgAddress(e.target.value)}
                placeholder="Địa chỉ chi nhánh đầu tiên"
                className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={orgPhone}
                onChange={(e) => setOrgPhone(e.target.value)}
                placeholder="Số điện thoại liên hệ"
                className="w-full rounded-sm border border-[#543724]/20 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={creatingOrg}
                className="w-full rounded-sm bg-[#543724] py-2.5 text-xs font-semibold text-[#FFFDF8] hover:bg-[#3d281a] cursor-pointer"
              >
                {creatingOrg ? 'Đang khởi tạo...' : 'Đăng ký tổ chức & Mở khóa ERP'}
              </button>
            </form>
          )}
        </section>

        {/* Right Column: Authenticated Orders & Saved Designs */}
        <section className="space-y-6 lg:col-span-7">
          <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium text-[#543724]">Đơn hàng của bạn (Xác thực máy chủ)</h2>
              <Link to="/market" className="text-xs font-medium text-[#B98246] underline">Đặt thêm bánh</Link>
            </div>
            {!firebaseUser && !explicitDemoRole ? (
              <p className="py-6 text-center text-xs text-[#543724]/65">
                Vui lòng đăng nhập để xem lịch sử đơn hàng được bảo vệ theo tài khoản.
              </p>
            ) : orders.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#543724]/65">Chưa có đơn hàng nào trong phạm vi tài khoản hiện tại.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#543724]/15 text-left text-[#543724]/60">
                      <th className="py-2">Mã đơn</th>
                      <th className="py-2">Kênh</th>
                      <th className="py-2">Trạng thái</th>
                      <th className="py-2 text-right">Tổng tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-[#543724]/10">
                        <td className="py-2.5 font-mono font-medium text-[#543724]">{o.orderNumber}</td>
                        <td className="py-2.5 uppercase">{o.channel}</td>
                        <td className="py-2.5 font-mono text-[#35483D]">{o.status}</td>
                        <td className="py-2.5 text-right font-mono font-semibold">{formatVnd(o.totalVnd, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-sm border border-[#543724]/15 bg-[#FFFDF8] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium text-[#543724]">{t.navCakeStudio} đã lưu</h2>
              <Link to="/cake-studio" className="inline-flex items-center gap-1 text-xs font-medium text-[#B98246] underline">
                <Sparkles className="h-3.5 w-3.5" /> Mở {t.navCakeStudio}
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {designs.map((d) => (
                <div key={d.id} className="rounded-sm border border-[#543724]/15 bg-[#F5EDE1]/45 p-3.5 text-xs">
                  <div className="font-medium text-[#543724]">{d.title}</div>
                  <div className="mt-1 text-[#543724]/70">
                    {d.shape} · {d.tiers} tầng · {d.sizeCm}cm · Sự kiện {d.eventDate}
                  </div>
                  <div className="mt-2 font-mono font-semibold text-[#543724]">{formatVnd(d.estimatedPriceVnd, locale)}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

