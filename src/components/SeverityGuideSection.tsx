const SEVERITY_TIERS = [
  {
    level: 'Nghiêm trọng',
    glyph: '✖',
    toneClass: 'border-rose-200 bg-rose-50/40 text-rose-900',
    criteria:
      'Chống chỉ định phối hợp hoặc nguy cơ gây biến cố bất lợi nghiêm trọng, đe dọa tính mạng, tổn thương cơ quan nặng.',
    action:
      'Tránh dùng đồng thời; đề xuất hoạt chất thay thế cùng nhóm ít tương tác hơn và trao đổi ngay với bác sĩ kê đơn.',
  },
  {
    level: 'Trung bình',
    glyph: '▲',
    toneClass: 'border-amber-200 bg-amber-50/40 text-amber-900',
    criteria:
      'Có thể làm thay đổi nồng độ thuốc hoặc hiệu quả điều trị ở mức có ý nghĩa lâm sàng, làm nặng thêm tình trạng bệnh lý.',
    action:
      'Theo dõi sát chỉ số lâm sàng/cận lâm sàng (INR, creatinin, điện giải đồ), hiệu chỉnh liều hoặc giãn cách thời điểm uống thuốc.',
  },
  {
    level: 'Nhẹ',
    glyph: '●',
    toneClass: 'border-emerald-200 bg-emerald-50/40 text-emerald-900',
    criteria:
      'Tác động dược động học hoặc dược lực học ở mức tối thiểu, thường không đòi hỏi thay đổi phác đồ điều trị.',
    action:
      'Ghi nhận để giáo dục bệnh nhân và tiếp tục theo dõi dung nạp thuốc thường quy.',
  },
];

export function SeverityGuideSection() {
  return (
    <section
      id="phan-loai-muc-do"
      aria-labelledby="severity-guide-heading"
      className="mt-12 border-t border-slate-200 pt-10"
    >
      <div className="max-w-2xl">
        <h2
          id="severity-guide-heading"
          className="font-display text-xl font-semibold text-slate-900"
        >
          Quy ước phân loại mức độ tương tác thuốc
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Hệ thống phân tầng cảnh báo tương tác dựa trên mức độ rủi ro lâm sàng và hành động can thiệp dược lâm sàng cần thiết.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {SEVERITY_TIERS.map((tier) => (
          <div
            key={tier.level}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${tier.toneClass}`}
            >
              <span aria-hidden="true">{tier.glyph}</span>
              <span>Mức độ {tier.level}</span>
            </div>
            <div className="mt-4 space-y-2.5 text-sm leading-relaxed">
              <div>
                <p className="text-xs font-semibold text-slate-700">Tiêu chí lâm sàng</p>
                <p className="mt-0.5 text-slate-600">{tier.criteria}</p>
              </div>
              <div className="border-t border-slate-100 pt-2.5">
                <p className="text-xs font-semibold text-slate-700">Can thiệp dược sĩ</p>
                <p className="mt-0.5 text-slate-600">{tier.action}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
