export interface ClinicalSampleCase {
  id: string;
  title: string;
  specialty: string;
  medications: string[];
  patientContext: string;
  learningFocus: string;
}

export const CLINICAL_SAMPLE_CASES: ClinicalSampleCase[] = [
  {
    id: 'cardio-anticoag',
    title: 'Đơn tim mạch & Kháng kết tập tiểu cầu',
    specialty: 'Tim mạch · Huyết học',
    medications: [
      'Warfarin 5mg',
      'Aspirin 81mg',
      'Clopidogrel 75mg',
      'Omeprazole 20mg',
      'Atorvastatin 20mg',
    ],
    patientContext: 'Bệnh nhân nam 68 tuổi, rung nhĩ kèm đặt stent mạch vành, tiền sử loét dạ dày.',
    learningFocus: 'Tương tác CYP2C19 (Clopidogrel–Omeprazole) và nguy cơ xuất huyết cộng gộp.',
  },
  {
    id: 'antibiotic-statin',
    title: 'Nhiễm khuẩn hô hấp trên nền rối loạn lipid',
    specialty: 'Truyền nhiễm · Nội tiết',
    medications: [
      'Clarithromycin 500mg',
      'Simvastatin 40mg',
      'Theophylline 200mg',
      'Ciprofloxacin 500mg',
    ],
    patientContext: 'Bệnh nhân nữ 62 tuổi, COPD bội nhiễm đang điều trị duy trì rối loạn lipid máu.',
    learningFocus: 'Ức chế mạnh CYP3A4 (Clarithromycin–Simvastatin) và ức chế CYP1A2.',
  },
  {
    id: 'diabetes-triple-whammy',
    title: 'Tăng huyết áp, Đái tháo đường & Giảm đau',
    specialty: 'Nội tổng quát · Thận',
    medications: [
      'Enalapril 10mg',
      'Furosemide 40mg',
      'Ibuprofen 400mg',
      'Metformin 850mg',
      'Spironolactone 25mg',
    ],
    patientContext: 'Bệnh nhân 71 tuổi, đau khớp gối kèm tăng huyết áp và đái tháo đường type 2.',
    learningFocus: 'Tổ hợp "Triple Whammy" gây suy thận cấp và nguy cơ tăng kali máu.',
  },
  {
    id: 'cns-serotonin',
    title: 'Trầm cảm & Kiểm soát đau sau phẫu thuật',
    specialty: 'Thần kinh · Giảm đau',
    medications: [
      'Fluoxetine 20mg',
      'Tramadol 50mg',
      'Diazepam 5mg',
      'Paracetamol 500mg',
    ],
    patientContext: 'Bệnh nhân 45 tuổi đang điều trị trầm cảm, được kê thêm thuốc giảm đau sau tiểu phẫu.',
    learningFocus: 'Nguy cơ hội chứng Serotonin và ức chế CYP2D6 làm giảm hoạt tính Tramadol.',
  },
];
