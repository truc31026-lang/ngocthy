import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Info,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ClinicalSampleCase } from '../data/sampleCases.ts';
import type {
  DrugInteractionItem,
  InteractionAnalysisResponse,
  SeverityLevel,
} from '../types/interaction.ts';

interface InteractionResultsPanelProps {
  result: InteractionAnalysisResponse | null;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  sampleCases: ClinicalSampleCase[];
  onSelectSampleCase: (sample: ClinicalSampleCase, autoAnalyze: boolean) => void;
}

type FilterOption = 'Tất cả' | SeverityLevel;

const SEVERITY_META: Record<
  SeverityLevel,
  {
    containerClass: string;
    badgeClass: string;
    label: string;
    glyph: string;
    description: string;
  }
> = {
  'Nghiêm trọng': {
    containerClass: 'border-rose-200 bg-white',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-800',
    label: 'Nghiêm trọng',
    glyph: '✖',
    description: 'Nguy cơ cao / Chống chỉ định',
  },
  'Trung bình': {
    containerClass: 'border-amber-200 bg-white',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    label: 'Trung bình',
    glyph: '▲',
    description: 'Cần theo dõi / Chỉnh liều',
  },
  'Nhẹ': {
    containerClass: 'border-emerald-200 bg-white',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    label: 'Nhẹ',
    glyph: '●',
    description: 'Ảnh hưởng ít / Lưu ý thêm',
  },
};

function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  const meta = SEVERITY_META[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${meta.badgeClass}`}
    >
      <span aria-hidden="true">{meta.glyph}</span>
      <span>{meta.label}</span>
    </span>
  );
}

function InteractionCard({ item }: { item: DrugInteractionItem }) {
  const meta = SEVERITY_META[item.severity];

  return (
    <article
      className={`rounded-xl border p-5 transition-colors ${meta.containerClass}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-slate-900">
            <span>{item.drugA}</span>
            <span className="mx-2 font-normal text-slate-400" aria-hidden="true">
              ×
            </span>
            <span>{item.drugB}</span>
          </h3>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {item.mechanismType}
          </p>
        </div>
        <SeverityBadge severity={item.severity} />
      </div>

      <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm leading-relaxed">
        <div>
          <dt className="text-xs font-semibold text-slate-700">
            Cơ chế tương tác
          </dt>
          <dd className="mt-0.5 text-slate-700">{item.mechanism}</dd>
        </div>
        <div className="grid gap-3 pt-1 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-slate-700">
              Hậu quả lâm sàng
            </dt>
            <dd className="mt-0.5 text-slate-600">{item.clinicalEffect}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-teal-800">
              Hướng xử trí & theo dõi
            </dt>
            <dd className="mt-0.5 text-slate-700">{item.management}</dd>
          </div>
        </div>
      </dl>
    </article>
  );
}

export function InteractionResultsPanel({
  result,
  isLoading,
  errorMessage,
  onRetry,
  sampleCases,
  onSelectSampleCase,
}: InteractionResultsPanelProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Tất cả');
  const [copied, setCopied] = useState(false);

  const counts = useMemo(() => {
    if (!result) {
      return {
        total: 0,
        severe: 0,
        moderate: 0,
        mild: 0,
      };
    }
    let severe = 0;
    let moderate = 0;
    let mild = 0;
    for (const item of result.interactions) {
      if (item.severity === 'Nghiêm trọng') severe += 1;
      else if (item.severity === 'Trung bình') moderate += 1;
      else mild += 1;
    }
    return {
      total: result.interactions.length,
      severe,
      moderate,
      mild,
    };
  }, [result]);

  const filteredInteractions = useMemo(() => {
    if (!result) return [];
    if (activeFilter === 'Tất cả') return result.interactions;
    return result.interactions.filter((item) => item.severity === activeFilter);
  }, [result, activeFilter]);

  const handleCopyReport = async () => {
    if (!result) return;
    const lines = [
      'BÁO CÁO PHÂN TÍCH TƯƠNG TÁC THUỐC (DƯỢC LÂM SÀNG)',
      `Thuốc đang dùng: ${result.medications.join(', ')}`,
      `Nhận định chung: ${result.summary}`,
      '',
      ...result.interactions.map(
        (item, idx) =>
          `${idx + 1}. ${item.drugA} × ${item.drugB} [${item.severity}] (${item.mechanismType})\n` +
          `   - Cơ chế: ${item.mechanism}\n` +
          `   - Hậu quả: ${item.clinicalEffect}\n` +
          `   - Xử trí: ${item.management}`,
      ),
      '',
      result.disclaimer,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-white p-8"
      >
        <div className="flex items-start gap-3">
          <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Dược sĩ lâm sàng AI đang phân tích đơn thuốc
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Đang rà soát tương tác dược động học, dược lực học và phân loại mức độ nghiêm trọng cho các cặp thuốc.
            </p>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-32 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-32 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section
        role="alert"
        className="rounded-xl border border-rose-200 bg-white p-6"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Không thể hoàn tất phân tích
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              Thử phân tích lại
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        id="ca-lam-sang"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
      >
        <div className="border-b border-slate-100 pb-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
            <span>Sẵn sàng tra cứu lâm sàng</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-semibold text-slate-900">
            Kết quả đánh giá tương tác thuốc sẽ hiển thị tại đây
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Nhập danh sách thuốc ở khung bên trái và nhấn <strong className="font-semibold text-slate-900">Phân tích</strong>, hoặc chọn nhanh một ca lâm sàng thực hành bên dưới để xem cách Dược sĩ lâm sàng AI phân tích cơ chế và phân tầng cảnh báo.
          </p>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Ca lâm sàng mẫu cho sinh viên Dược
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {sampleCases.map((sample) => (
              <div
                key={sample.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-teal-300 hover:bg-white"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {sample.specialty} · {sample.medications.length} thuốc
                  </p>
                  <h4 className="mt-1 font-display text-sm font-semibold text-slate-900">
                    {sample.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {sample.medications.join(', ')}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Trọng tâm: {sample.learningFocus}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 pt-2 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => onSelectSampleCase(sample, true)}
                    className="rounded-md bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
                  >
                    Nạp & Phân tích
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSampleCase(sample, false)}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    Chỉ điền thuốc
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const filterButtons: Array<{ label: FilterOption; count: number }> = [
    { label: 'Tất cả', count: counts.total },
    { label: 'Nghiêm trọng', count: counts.severe },
    { label: 'Trung bình', count: counts.moderate },
    { label: 'Nhẹ', count: counts.mild },
  ];

  return (
    <div className="space-y-5">
      <section
        aria-label="Tổng quan phân tích tương tác"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Kết quả đánh giá của Dược sĩ lâm sàng AI ·{' '}
              <span className="font-mono tabular-nums">{result.medications.length}</span> thuốc
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-slate-900">
              Báo cáo Tương tác Thuốc Tiềm ẩn
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <ClipboardCheck className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sao chép kết quả</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-500">Cặp đã kiểm tra</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
              {result.totalPairsChecked}
            </p>
          </div>
          <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3.5">
            <p className="text-xs font-semibold text-rose-800">
              <span aria-hidden="true">✖ </span>Nghiêm trọng
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-rose-900">
              {counts.severe}
            </p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3.5">
            <p className="text-xs font-semibold text-amber-800">
              <span aria-hidden="true">▲ </span>Trung bình
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-900">
              {counts.moderate}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5">
            <p className="text-xs font-semibold text-emerald-800">
              <span aria-hidden="true">● </span>Nhẹ
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-900">
              {counts.mild}
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <h3 className="text-xs font-semibold text-slate-700">
            Nhận định tổng quan của Dược sĩ lâm sàng
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            {result.summary}
          </p>
        </div>
      </section>

      {result.interactions.length > 0 ? (
        <section aria-label="Chi tiết các cặp tương tác thuốc" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Lọc theo mức độ nghiêm trọng"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
            >
              {filterButtons.map((tab) => {
                const isActive = activeFilter === tab.label;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.label)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="ml-1.5 font-mono tabular-nums text-slate-400">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredInteractions.length > 0 ? (
            <div className="space-y-3">
              {filteredInteractions.map((item) => (
                <InteractionCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Không có tương tác nào thuộc mức độ <strong className="font-semibold">{activeFilter}</strong> trong đơn thuốc này.
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-semibold text-emerald-950">
                Không phát hiện tương tác thuốc đáng kể
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-emerald-900">
                Các cặp thuốc được kiểm tra không ghi nhận tương tác lâm sàng nổi bật theo dữ liệu dược lý phổ biến. Tiếp tục theo dõi đáp ứng điều trị thực tế của bệnh nhân.
              </p>
            </div>
          </div>
        </section>
      )}

      {result.safeNotes.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Info className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>Lưu ý bổ sung cho sinh viên Dược</span>
          </div>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
            {result.safeNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </section>
      )}

      <aside
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="rounded-xl border border-slate-300 bg-slate-100/90 p-5"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              <span>Cảnh báo miễn trừ trách nhiệm y khoa</span>
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              {result.disclaimer}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
