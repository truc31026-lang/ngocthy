import { RotateCcw } from 'lucide-react';

interface TopBarProps {
  onReset: () => void;
  hasContent: boolean;
}

export function TopBar({ onReset, hasContent }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          PharmCheck Lâm Sàng
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#tra-cuu"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            Tra cứu tương tác
          </a>
          <a
            href="#ca-lam-sang"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            Ca lâm sàng mẫu
          </a>
          <a
            href="#phan-loai-muc-do"
            className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            Phân loại mức độ
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasContent}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Làm mới đơn</span>
          </button>
        </div>
      </div>
    </header>
  );
}
