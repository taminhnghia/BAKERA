import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  FlaskConical,
  Layers,
  Play,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { useApp } from '../context/AppContext.tsx';
import {
  EXPERIENCE_ROLE_CARDS,
  UNLOCKED_EXPERIENCE_MODULES,
  type ExperienceMode,
  type ServiceConfigStatusItem,
  type SimulatedServiceName,
  type SimulationOutcome,
  type SimulationResult,
} from '../domain/experienceConfig.ts';

const SIM_SERVICES: SimulatedServiceName[] = [
  'payment', 'email', 'sms', 'push', 'delivery', 'ai', 'invoice', 'webhook', 'storage',
];

const SIM_OUTCOMES: Array<{ value: SimulationOutcome; label: string }> = [
  { value: 'success', label: 'Thành công' },
  { value: 'failure', label: 'Thất bại' },
  { value: 'timeout', label: 'Hết giờ chờ (Timeout)' },
  { value: 'cancel', label: 'Hủy bỏ' },
  { value: 'refund', label: 'Hoàn tiền' },
];

export const ExperienceCenterPage: React.FC = () => {
  const { activateDemoRole, activeRole, demoMode, firebaseUser, showToast } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<ExperienceMode>('EXPERIENCE');
  const [noteVi, setNoteVi] = useState('');
  const [allowSwitch, setAllowSwitch] = useState(false);

  const [simService, setSimService] = useState<SimulatedServiceName>('payment');
  const [simOutcome, setSimOutcome] = useState<SimulationOutcome>('success');
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const [configItems, setConfigItems] = useState<ServiceConfigStatusItem[]>([]);
  const [configSummary, setConfigSummary] = useState<{ configuredCount: number; simulatedCount: number; missingCount: number } | null>(null);

  useEffect(() => {
    fetch('/api/experience/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setMode(d.mode || 'EXPERIENCE');
          setNoteVi(d.noteVi || '');
          setAllowSwitch(Boolean(d.allowDemoRoleSwitch));
        }
      })
      .catch(() => {});

    fetch('/api/admin/system-config')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.services) {
          setConfigItems(d.services);
          setConfigSummary({
            configuredCount: d.configuredCount,
            simulatedCount: d.simulatedCount,
            missingCount: d.missingCount,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleEnterRole = (roleId: typeof EXPERIENCE_ROLE_CARDS[number]['roleId'], entryPath: string, titleVi: string) => {
    if (mode === 'PRODUCTION') {
      showToast('Chế độ PRODUCTION khóa chuyển đổi vai trò demo.', 'error');
      return;
    }
    if (demoMode && !firebaseUser) {
      activateDemoRole(roleId);
      showToast(`Đã kích hoạt vai trò Demo cô lập: ${titleVi}.`, 'success');
    } else {
      showToast(`Mở kịch bản ${titleVi} (giữ nguyên quyền xác thực hiện tại).`, 'info');
    }
    navigate(entryPath);
  };

  const handleRunSimulation = async () => {
    setSimLoading(true);
    try {
      const res = await fetch('/api/simulate/service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service: simService, outcome: simOutcome, amountVnd: 450000 }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Không thể chạy mô phỏng.', 'error');
        return;
      }
      setSimResult(data);
      showToast(`Đã chạy mô phỏng ${simService.toUpperCase()} (${simOutcome}).`, 'info');
    } catch {
      showToast('Lỗi kết nối trình mô phỏng.', 'error');
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12 pb-24">
      <SeoHead
        title="Trung tâm Trải nghiệm — BAKERA Experience Center"
        description="Mở khóa toàn bộ tính năng hệ sinh thái BAKERA trên dữ liệu demo cô lập kèm trình mô phỏng 9 dịch vụ và bảng trạng thái cấu hình."
        noIndex
      />

      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#2A1C12] via-[#3F281A] to-[#543724] text-[#FFF6E5] p-6 sm:p-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#EBD29B]">
            <Sparkles className="w-4 h-4" /> FULL EXPERIENCE BUILD · ZERO PAYWALL
          </span>
          <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#D4A657] text-[#2A1C12]">
            MODE: {mode}
          </span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold">
          Trung tâm Trải nghiệm BAKERA
        </h1>
        <p className="text-sm text-[#F5EDE1]/85 max-w-3xl leading-relaxed">
          {noteVi || 'Khám phá toàn bộ hệ sinh thái chợ bánh đa nhà bán, Cake Studio 3D, ERP/POS, Commerce Graph và Growth Workspace trên dữ liệu mẫu cô lập. Không phát sinh giao dịch thật và không cấp quyền quản trị production.'}
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs pt-2">
          <span className="px-3 py-1.5 rounded-lg bg-white/10">
            Vai trò hiện tại: <strong className="font-mono text-[#EBD29B]">{activeRole}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-white/10">
            Phân hệ mở khóa: <strong className="font-mono text-[#EBD29B]">{UNLOCKED_EXPERIENCE_MODULES.length}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-white/10 inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#EBD29B]" />
            {allowSwitch ? 'Hộp cát demo cô lập' : 'Bảo vệ quyền production'}
          </span>
        </div>
      </section>

      {/* 10 Role Experience Cards */}
      <section className="space-y-5">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2A1C12] flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-[#B88635]" /> Chọn vai trò & kịch bản trải nghiệm
          </h2>
          <p className="text-sm text-[#543724]/75 mt-1">
            Chuyển nhanh vào đúng hành trình nghiệp vụ. Chế độ Production thật luôn khóa quyền chuyển vai trò trái phép.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {EXPERIENCE_ROLE_CARDS.map((card) => (
            <div key={card.id} className="rounded-xl border border-[#543724]/15 bg-white p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <span className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded ${card.badgeColor}`}>
                  {card.titleVi}
                </span>
                <p className="text-xs text-[#543724]/85 leading-relaxed">{card.subtitleVi}</p>
                <ul className="space-y-1 text-[11px] text-[#543724]/75 pt-1">
                  {card.scenarios.map((s) => (
                    <li key={s} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#35483D] shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#543724]/10">
                <button
                  type="button"
                  onClick={() => handleEnterRole(card.roleId, card.entryPath, card.titleVi)}
                  className="w-full py-2 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold hover:bg-[#3F281A] cursor-pointer"
                >
                  Trải nghiệm vai trò này →
                </button>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {card.secondaryPaths.map((p) => (
                    <Link key={p.to} to={p.to} className="underline text-[#543724]/80 hover:text-[#B88635]">
                      {p.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Service Simulation Engine */}
      <section className="rounded-2xl border border-[#D4A657]/50 bg-[#FFFDF8] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B88635] inline-flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5" /> Service Simulation Engine
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12]">
              Mô phỏng 9 dịch vụ bên ngoài (không phát sinh chi phí thật)
            </h2>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded bg-[#FFF6E5] text-[#8A5A19] border border-[#D4A657]/40">
            Mọi phản hồi gắn nhãn MÔ PHỎNG
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <label className="text-xs space-y-1">
            <span className="font-semibold text-[#543724]">Dịch vụ cần kiểm thử</span>
            <select
              value={simService}
              onChange={(e) => setSimService(e.target.value as SimulatedServiceName)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#543724]/20 bg-white text-xs uppercase font-mono"
            >
              {SIM_SERVICES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="text-xs space-y-1">
            <span className="font-semibold text-[#543724]">Kịch bản kết quả</span>
            <select
              value={simOutcome}
              onChange={(e) => setSimOutcome(e.target.value as SimulationOutcome)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#543724]/20 bg-white text-xs"
            >
              {SIM_OUTCOMES.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={simLoading}
            onClick={handleRunSimulation}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#543724] text-[#FFFDF8] text-xs font-semibold hover:bg-[#3F281A] cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" /> {simLoading ? 'Đang mô phỏng...' : 'Chạy kiểm thử'}
          </button>
        </div>

        {simResult && (
          <div className="rounded-xl border border-[#543724]/15 bg-[#F5EDE1]/60 p-4 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-semibold text-[#2A1C12]">
                {simResult.referenceCode} · isSimulated: {String(simResult.isSimulated)} · {simResult.latencyMs}ms
              </span>
              <span className="uppercase font-mono text-[11px] font-semibold text-[#8A5A19]">
                {simResult.outcome}
              </span>
            </div>
            <p className="text-[#543724]">{simResult.messageVi}</p>
          </div>
        )}
      </section>

      {/* Centralized Production Config Status Center (Zero Secrets) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12] flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#B88635]" /> Trung tâm Cấu hình Production (Ẩn toàn bộ secret)
            </h2>
            <p className="text-xs text-[#543724]/75 mt-1">
              Kiểm tra 13 nhóm dịch vụ cần đấu nối trước khi thương mại hóa thật. Không bao giờ hiển thị giá trị khóa bí mật trên giao diện.
            </p>
          </div>
          {configSummary && (
            <div className="flex gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded bg-[#EDF3EE] text-[#35483D]">Đã cấu hình: {configSummary.configuredCount}</span>
              <span className="px-2.5 py-1 rounded bg-[#FFF6E5] text-[#8A5A19]">Mô phỏng: {configSummary.simulatedCount}</span>
              <span className="px-2.5 py-1 rounded bg-[#F5EDE1] text-[#8B261D]">Chưa gắn: {configSummary.missingCount}</span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto border border-[#543724]/15 rounded-xl bg-white">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5EDE1]/75 text-[#543724]">
              <tr>
                <th className="py-3 px-4">Nhóm dịch vụ</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4">Biến môi trường</th>
                <th className="py-3 px-4">Chế độ dự phòng miễn phí</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#543724]/10">
              {configItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-4 font-medium text-[#2A1C12]">
                    <div>{item.nameVi}</div>
                    <div className="text-[11px] text-[#543724]/60">{item.category}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                      item.status === 'configured'
                        ? 'bg-[#EDF3EE] text-[#35483D]'
                        : item.status === 'simulated'
                          ? 'bg-[#FFF6E5] text-[#8A5A19]'
                          : 'bg-[#8B261D]/10 text-[#8B261D]'
                    }`}>
                      {item.status === 'missing' && <AlertTriangle className="w-3 h-3" />}
                      {item.status === 'configured' ? 'Sẵn sàng' : item.status === 'simulated' ? 'Mô phỏng' : 'Chưa cấu hình'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#543724]/80">{item.envVars.join(', ')}</td>
                  <td className="py-3 px-4 text-[#543724]/80">{item.freeFirstFallbackVi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* All Unlocked Modules Matrix */}
      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-semibold text-[#2A1C12] flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#B88635]" /> Danh sách {UNLOCKED_EXPERIENCE_MODULES.length} phân hệ đã mở khóa (Không Paywall)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {UNLOCKED_EXPERIENCE_MODULES.map((m) => (
            <div key={m} className="px-3.5 py-2.5 rounded-lg bg-[#FFFDF8] border border-[#543724]/12 flex items-center gap-2 text-[#2A1C12]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#35483D] shrink-0" />
              <span>{m}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
