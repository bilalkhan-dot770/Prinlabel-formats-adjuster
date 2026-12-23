import type { CopyDict } from '../lib/i18n';
import type { Language } from '../types';

interface PrintGuideProps {
  copy: CopyDict;
  lang: Language;
}

export function PrintGuide({ copy, lang }: PrintGuideProps) {
  const tips =
    lang === 'en'
      ? [
          {
            title: 'Use Actual Size (100%) on A4 paper',
            body: 'When printing the downloaded PDF from Chrome, Acrobat, or Windows, pick A4 paper and set Scale to 100% / Actual Size so barcodes stay crisp and accurately sized.',
          },
          {
            title: 'Black & White / Grayscale works best',
            body: 'Every label and coloring drawing is pure black-on-white line art. Standard black-and-white toner or inkjet draft mode saves ink and prints fast.',
          },
          {
            title: 'Mix Daraz Marketplace and Daraz Express PDFs freely',
            body: 'Upload single-label pages alongside 3-label DEX pages in any order. LabelPack crops every label tightly while keeping original vector sharpness for courier scanners.',
          },
          {
            title: 'Cut smoothly along the dashed guide lines',
            body: 'Each 4-up sheet includes light dashed crosshair lines dividing the page into 4 exact quarters for quick scissor or paper-cutter trimming.',
          },
        ]
      : [
          {
            title: 'A4 Paper aur 100% / Actual Size select karein',
            body: 'PDF download karne ke baad jab printer mein print dein to Paper Size A4 rakhein aur Scale ko 100% ya Actual Size par rakhein taake barcode saaf scan ho.',
          },
          {
            title: 'Black & White print sasta aur tez rehta hai',
            body: 'Labels aur coloring drawings pure black & white lines mein banti hain, is liye normal grayscale print mein ink bhi kam lagti hai.',
          },
          {
            title: 'Daraz Marketplace aur DEX files ikathi lagayein',
            body: '1 label wali file aur 3 label wali file dono ek sath drop kar dein. Tool har label ko alag detect kar ke ek page par 4 fit kar deta hai.',
          },
          {
            title: 'Dashed line se aasani se kaat lein',
            body: 'Page ke beech mein halki dotted cut line hoti hai jis se 4 labels kainchi ya cutter se barabar size mein kat jate hain.',
          },
        ];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-neutral-900">{copy.guideTitle}</h2>
        <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{copy.guideNote}</p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
        {tips.map((tip, i) => (
          <div key={i} className="p-5">
            <h3 className="text-sm font-semibold text-neutral-900">
              {i + 1}. {tip.title}
            </h3>
            <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{tip.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
