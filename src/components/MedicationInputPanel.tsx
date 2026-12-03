import { Loader2, Search, X, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface MedicationInputPanelProps {
  rawInput: string;
  onRawInputChange: (value: string) => void;
  parsedMedications: string[];
  onRemoveMedication: (medToRemove: string) => void;
  onQuickAddMedication: (medToAdd: string) => void;
  patientContext: string;
  onPatientContextChange: (value: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  validationMessage: string | null;
}

export function MedicationInputPanel({
  rawInput,
  onRawInputChange,
  parsedMedications,
  onRemoveMedication,
  onQuickAddMedication,
  patientContext,
  onPatientContextChange,
  onAnalyze,
  isLoading,
  validationMessage,
}: MedicationInputPanelProps) {
  const [singleDrugInput, setSingleDrugInput] = useState('');

  const pairCount =
    parsedMedications.length >= 2
      ? Math.floor((parsedMedications.length * (parsedMedications.length - 1)) / 2)
      : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  const handleAddSingleDrug = () => {
    const trimmed = singleDrugInput.trim();
    if (!trimmed) return;
    onQuickAddMedication(trimmed);
    setSingleDrugInput('');
  };

  return (
    <section
      aria-labelledby="medication-input-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-4">
        <h2
          id="medication-input-heading"
          className="font-display text-lg font-semibold text-slate-900"
        >
          Danh sách thuốc bệnh nhân đang dùng
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Nhập tên hoạt chất hoặc biệt dược, ngăn cách bằng dấu phẩy, dấu chấm phẩy hoặc xuống dòng.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="medications-textarea"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Nhập danh sách thuốc (tối thiểu 2 thuốc)
          </label>
          <textarea
            id="medications-textarea"
            rows={5}
            value={rawInput}
            onChange={(e) => onRawInputChange(e.target.value)}
            placeholder="Ví dụ:&#10;Warfarin 5mg&#10;Aspirin 81mg&#10;Omeprazole 20mg&#10;Clopidogrel 75mg"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono tabular-nums">
              Đã nhận diện {parsedMedications.length} thuốc
            </span>
            <span className="font-mono tabular-nums">
              {pairCount} cặp cần rà soát
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="quick-add-drug"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Thêm nhanh từng thuốc
          </label>
          <div className="flex gap-2">
            <input
              id="quick-add-drug"
              type="text"
              value={singleDrugInput}
              onChange={(e) => setSingleDrugInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSingleDrug();
                }
              }}
              placeholder="Ví dụ: Metformin 850mg"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            <button
              type="button"
              onClick={handleAddSingleDrug}
              disabled={!singleDrugInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thêm</span>
            </button>
          </div>
        </div>

        {parsedMedications.length > 0 && (
          <div className="border-t border-slate-100 pt-3">
            <p className="mb-2 text-xs font-medium text-slate-600">
              Thuốc trong đơn hiện tại
            </p>
            <div className="flex flex-wrap gap-1.5">
              {parsedMedications.map((med) => (
                <button
                  key={med}
                  type="button"
                  onClick={() => onRemoveMedication(med)}
                  title={`Xóa ${med}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 whitespace-nowrap"
                >
                  <span className="max-w-[180px] truncate">{med}</span>
                  <X className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-slate-100 pt-3">
          <label
            htmlFor="patient-context"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Thông tin lâm sàng bổ sung (tuỳ chọn)
          </label>
          <input
            id="patient-context"
            type="text"
            value={patientContext}
            onChange={(e) => onPatientContextChange(e.target.value)}
            placeholder="Ví dụ: Nam 70 tuổi, suy thận độ 3 (eGFR 45 mL/phút)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </div>

        {validationMessage && (
          <p
            role="alert"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
          >
            {validationMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Đang phân tích tương tác...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Phân tích</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
