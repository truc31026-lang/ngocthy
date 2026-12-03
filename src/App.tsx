import { useMemo, useState } from 'react';
import { InteractionResultsPanel } from './components/InteractionResultsPanel.tsx';
import { MedicationInputPanel } from './components/MedicationInputPanel.tsx';
import { SeverityGuideSection } from './components/SeverityGuideSection.tsx';
import { TopBar } from './components/TopBar.tsx';
import { CLINICAL_SAMPLE_CASES, type ClinicalSampleCase } from './data/sampleCases.ts';
import type { InteractionAnalysisResponse } from './types/interaction.ts';

function parseMedicationInput(rawText: string): string[] {
  const tokens = rawText
    .split(/[\n,;]+/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/, '').trim())
    .filter((line) => line.length > 0);

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const token of tokens) {
    const key = token.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(token);
    }
  }
  return unique;
}

export default function App() {
  const [rawInput, setRawInput] = useState('');
  const [patientContext, setPatientContext] = useState('');
  const [result, setResult] = useState<InteractionAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const parsedMedications = useMemo(() => parseMedicationInput(rawInput), [rawInput]);

  const runAnalysis = async (medsToAnalyze: string[], contextToUse: string) => {
    if (medsToAnalyze.length < 2) {
      setValidationMessage('Vui lòng nhập ít nhất 2 loại thuốc để thực hiện kiểm tra tương tác.');
      return;
    }

    setValidationMessage(null);
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/analyze-interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          medications: medsToAnalyze,
          patientContext: contextToUse,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Máy chủ trả về lỗi khi phân tích tương tác thuốc.',
        );
      }

      setResult(data as InteractionAnalysisResponse);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Không thể kết nối tới dịch vụ phân tích. Vui lòng thử lại.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRawInputChange = (value: string) => {
    setRawInput(value);
    if (validationMessage) {
      setValidationMessage(null);
    }
  };

  const handleRemoveMedication = (medToRemove: string) => {
    const remaining = parsedMedications.filter(
      (med) => med.toLowerCase() !== medToRemove.toLowerCase(),
    );
    setRawInput(remaining.join('\n'));
  };

  const handleQuickAddMedication = (medToAdd: string) => {
    const exists = parsedMedications.some(
      (med) => med.toLowerCase() === medToAdd.toLowerCase(),
    );
    if (exists) return;
    const next = [...parsedMedications, medToAdd];
    setRawInput(next.join('\n'));
    if (validationMessage) {
      setValidationMessage(null);
    }
  };

  const handleSelectSampleCase = (sample: ClinicalSampleCase, autoAnalyze: boolean) => {
    const formattedMeds = sample.medications.join('\n');
    setRawInput(formattedMeds);
    setPatientContext(sample.patientContext);
    setValidationMessage(null);
    setErrorMessage(null);
    if (autoAnalyze) {
      void runAnalysis(sample.medications, sample.patientContext);
    }
  };

  const handleReset = () => {
    setRawInput('');
    setPatientContext('');
    setResult(null);
    setErrorMessage(null);
    setValidationMessage(null);
  };

  const hasContent = Boolean(
    rawInput.trim() || patientContext.trim() || result || errorMessage,
  );

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar onReset={handleReset} hasContent={hasContent} />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <p className="text-sm font-medium text-slate-700">
            <span>Sinh viên thực hiện: </span>
            <strong className="font-semibold text-slate-900">Nguyễn Ngọc Thy</strong>
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            <span>MSSV: </span>
            <span className="font-mono font-semibold tabular-nums text-teal-800">
              26250010
            </span>
          </p>

          <h1 className="mt-2.5 max-w-3xl font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Công cụ thực hành Dược lâm sàng dành cho sinh viên Dược: rà soát cặp tương tác tiềm ẩn, phân loại mức độ nghiêm trọng (Nhẹ, Trung bình, Nghiêm trọng) và giải thích cơ chế dược động học / dược lực học.
          </p>
        </header>

        <div
          id="tra-cuu"
          className="flex flex-col gap-6 lg:flex-row lg:items-start"
        >
          <div className="w-full lg:w-[400px] xl:w-[420px] lg:sticky lg:top-20 shrink-0">
            <MedicationInputPanel
              rawInput={rawInput}
              onRawInputChange={handleRawInputChange}
              parsedMedications={parsedMedications}
              onRemoveMedication={handleRemoveMedication}
              onQuickAddMedication={handleQuickAddMedication}
              patientContext={patientContext}
              onPatientContextChange={setPatientContext}
              onAnalyze={() => void runAnalysis(parsedMedications, patientContext)}
              isLoading={isLoading}
              validationMessage={validationMessage}
            />
          </div>

          <div className="min-w-0 flex-1">
            <InteractionResultsPanel
              result={result}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onRetry={() => void runAnalysis(parsedMedications, patientContext)}
              sampleCases={CLINICAL_SAMPLE_CASES}
              onSelectSampleCase={handleSelectSampleCase}
            />
          </div>
        </div>

        <SeverityGuideSection />
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <p>
            PharmCheck Lâm Sàng · Học liệu hỗ trợ tra cứu tương tác thuốc cho sinh viên Dược
          </p>
          <p>
            Nguyễn Ngọc Thy <span aria-hidden="true">·</span>{' '}
            <span className="font-mono tabular-nums">MSSV 26250010</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
