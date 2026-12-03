import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type { InteractionAnalysisResponse, SeverityLevel } from './src/types/interaction.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const DEFAULT_DISCLAIMER =
  'Miễn trừ trách nhiệm y khoa: Kết quả phân tích được tạo bởi trợ lý AI phục vụ mục đích học tập, nghiên cứu và tham khảo chuyên môn cho sinh viên Dược. Thông tin này không thay thế quyết định chẩn đoán, kê đơn hoặc tư vấn lâm sàng trực tiếp từ bác sĩ và dược sĩ lâm sàng có chứng chỉ hành nghề. Luôn đối chiếu lại với Dược thư Quốc gia Việt Nam, tờ hướng dẫn sử dụng thuốc và cơ sở dữ liệu tương tác chuẩn trước khi áp dụng trên bệnh nhân thực tế.';

const SYSTEM_INSTRUCTION = `Bạn là một Dược sĩ Lâm sàng giàu kinh nghiệm đang hướng dẫn sinh viên Dược phân tích đơn thuốc và phát hiện tương tác thuốc.

Nhiệm vụ của bạn:
1. Tiếp nhận danh sách các thuốc bệnh nhân đang sử dụng (có thể kèm thông tin bối cảnh lâm sàng như tuổi, bệnh nền, chức năng gan/thận nếu có).
2. Chuẩn hóa tên hoạt chất (nếu người dùng nhập biệt dược phổ biến, hãy ghi rõ biệt dược và hoạt chất chính trong ngoặc nếu cần) và rà soát toàn bộ các cặp tương tác thuốc - thuốc tiềm ẩn.
3. Chỉ phân loại mức độ nghiêm trọng vào đúng 1 trong 3 giá trị tiếng Việt sau:
   - "Nghiêm trọng": Chống chỉ định hoặc nguy cơ đe dọa tính mạng/tổn thương cơ quan nặng nề; cần tránh phối hợp hoặc thay thế thuốc ngay.
   - "Trung bình": Có ý nghĩa lâm sàng rõ rệt; cần theo dõi sát thông số lâm sàng/xét nghiệm, điều chỉnh liều hoặc giãn cách thời điểm dùng thuốc.
   - "Nhẹ": Tương tác mức độ nhẹ hoặc ít ảnh hưởng lâm sàng đáng kể; thường chỉ cần lưu ý theo dõi thêm.
4. Giải thích cơ chế tương tác ngắn gọn, súc tích nhưng chuẩn xác theo thuật ngữ Dược động học (ADME, enzyme CYP450, P-gp, cạnh tranh gắn protein huyết tương, pH dạ dày, thải trừ qua thận) hoặc Dược lực học (hiệp đồng tác dụng, đối kháng thụ thể, tăng độc tính cộng gộp).
5. Nêu rõ hậu quả lâm sàng có thể xảy ra và hướng xử trí thực tế cho dược sĩ lâm sàng.
6. Sắp xếp các tương tác theo thứ tự ưu tiên từ "Nghiêm trọng" -> "Trung bình" -> "Nhẹ".
7. Nếu không phát hiện tương tác đáng kể nào giữa các thuốc, trả về mảng interactions rỗng và giải thích ngắn gọn trong summary + safeNotes.
8. Luôn cung cấp trường disclaimer bằng tiếng Việt về miễn trừ trách nhiệm y khoa ở cuối kết quả.`;

function normalizeSeverity(raw: string): SeverityLevel {
  const s = raw.trim().toLowerCase();
  if (s.includes('nghiêm trọng') || s.includes('nặng') || s === 'major' || s === 'severe') {
    return 'Nghiêm trọng';
  }
  if (s.includes('trung bình') || s === 'moderate') {
    return 'Trung bình';
  }
  return 'Nhẹ';
}

const SEVERITY_ORDER: Record<SeverityLevel, number> = {
  'Nghiêm trọng': 0,
  'Trung bình': 1,
  'Nhẹ': 2,
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze-interactions', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra phần Settings > Secrets.',
        });
        return;
      }

      const rawMedications = Array.isArray(req.body?.medications) ? req.body.medications : [];
      const medications: string[] = rawMedications
        .map((item: unknown) => (typeof item === 'string' ? item.trim() : ''))
        .filter((item: string) => item.length > 0);

      const uniqueMedications = Array.from(new Set(medications));

      if (uniqueMedications.length < 2) {
        res.status(400).json({
          error: 'Vui lòng nhập ít nhất 2 loại thuốc để thực hiện kiểm tra tương tác thuốc.',
        });
        return;
      }

      const patientContext =
        typeof req.body?.patientContext === 'string' ? req.body.patientContext.trim() : '';

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const userPrompt = [
        `Danh sách thuốc bệnh nhân đang dùng (${uniqueMedications.length} thuốc):`,
        ...uniqueMedications.map((med, idx) => `${idx + 1}. ${med}`),
        patientContext ? `\nBối cảnh lâm sàng bổ sung: ${patientContext}` : '',
        '\nHãy phân tích đầy đủ các cặp tương tác thuốc tiềm ẩn theo định dạng JSON quy định.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              medications: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Danh sách các thuốc đã được chuẩn hóa tên.',
              },
              summary: {
                type: Type.STRING,
                description: 'Nhận định tổng quan ngắn gọn của dược sĩ lâm sàng về đơn thuốc.',
              },
              interactions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    drugA: { type: Type.STRING, description: 'Tên thuốc thứ nhất' },
                    drugB: { type: Type.STRING, description: 'Tên thuốc thứ hai' },
                    severity: {
                      type: Type.STRING,
                      description: 'Chỉ chọn đúng 1 trong 3 giá trị: "Nghiêm trọng", "Trung bình", hoặc "Nhẹ".',
                    },
                    mechanismType: {
                      type: Type.STRING,
                      description: 'Phân loại ngắn gọn cơ chế, ví dụ: "Dược động học · Ức chế CYP3A4" hoặc "Dược lực học · Cộng hưởng xuất huyết".',
                    },
                    mechanism: {
                      type: Type.STRING,
                      description: 'Giải thích cơ chế tương tác ngắn gọn, chính xác về mặt dược lý (2-3 câu).',
                    },
                    clinicalEffect: {
                      type: Type.STRING,
                      description: 'Hậu quả lâm sàng hoặc biểu hiện bất lợi tiềm ẩn.',
                    },
                    management: {
                      type: Type.STRING,
                      description: 'Hướng xử trí lâm sàng hoặc thông số cần theo dõi.',
                    },
                  },
                  required: [
                    'drugA',
                    'drugB',
                    'severity',
                    'mechanismType',
                    'mechanism',
                    'clinicalEffect',
                    'management',
                  ],
                },
              },
              safeNotes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Các lưu ý bổ sung hoặc xác nhận cặp thuốc không có tương tác đáng kể.',
              },
              disclaimer: {
                type: Type.STRING,
                description: 'Dòng cảnh báo miễn trừ trách nhiệm y khoa bằng tiếng Việt.',
              },
            },
            required: ['medications', 'summary', 'interactions', 'safeNotes', 'disclaimer'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as Partial<InteractionAnalysisResponse>;

      const normalizedMeds =
        Array.isArray(parsed.medications) && parsed.medications.length > 0
          ? parsed.medications.map((m) => String(m).trim()).filter(Boolean)
          : uniqueMedications;

      const totalPairsChecked = Math.floor((uniqueMedications.length * (uniqueMedications.length - 1)) / 2);

      const normalizedInteractions = (Array.isArray(parsed.interactions) ? parsed.interactions : [])
        .map((item, idx) => ({
          id: `ddi-${idx + 1}`,
          drugA: String(item.drugA ?? '').trim(),
          drugB: String(item.drugB ?? '').trim(),
          severity: normalizeSeverity(String(item.severity ?? 'Nhẹ')),
          mechanismType: String(item.mechanismType ?? 'Tương tác dược lý').trim(),
          mechanism: String(item.mechanism ?? '').trim(),
          clinicalEffect: String(item.clinicalEffect ?? '').trim(),
          management: String(item.management ?? '').trim(),
        }))
        .filter((item) => item.drugA && item.drugB)
        .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

      const result: InteractionAnalysisResponse = {
        medications: normalizedMeds,
        totalPairsChecked,
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim()
            : 'Đã hoàn tất rà soát tương tác thuốc tiềm ẩn trên danh sách thuốc được cung cấp.',
        interactions: normalizedInteractions,
        safeNotes: Array.isArray(parsed.safeNotes)
          ? parsed.safeNotes.map((n) => String(n).trim()).filter(Boolean)
          : [],
        disclaimer:
          typeof parsed.disclaimer === 'string' && parsed.disclaimer.trim()
            ? parsed.disclaimer.trim()
            : DEFAULT_DISCLAIMER,
      };

      res.json(result);
    } catch (error) {
      console.error('Error analyzing drug interactions:', error);
      const message =
        error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định khi phân tích.';
      res.status(500).json({
        error: `Không thể hoàn tất phân tích tương tác thuốc (${message}). Vui lòng thử lại sau.`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
