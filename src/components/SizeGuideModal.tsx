import React, { useEffect, useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types/store';

type GuideTabKey = 'thobe' | 'kurta-panjabi' | 'abaya' | 'hijab';
type MeasurementUnit = 'in' | 'cm';

interface SizeRow {
  size: string;
  measurementsIn: number[];
  fitNote: string;
}

interface GuideCategorySpec {
  key: GuideTabKey;
  label: string;
  description: string;
  columns: string[];
  rows: SizeRow[];
  measuringTips: { title: string; detail: string }[];
}

const GUIDE_SPECS: GuideCategorySpec[] = [
  {
    key: 'thobe',
    label: "Men's Thobe",
    description:
      'Relaxed ankle-length tailored drape crafted for ease of movement during daily wear and prayer.',
    columns: ['Chest', 'Shoulder', 'Sleeve', 'Length'],
    rows: [
      { size: 'S', measurementsIn: [40, 17.5, 24, 54], fitNote: '5\'5" – 5\'7"' },
      { size: 'M', measurementsIn: [42, 18.2, 24.5, 56], fitNote: '5\'7" – 5\'9"' },
      { size: 'L', measurementsIn: [44, 19, 25, 58], fitNote: '5\'9" – 5\'11"' },
      { size: 'XL', measurementsIn: [47, 19.8, 25.5, 60], fitNote: '5\'11" – 6\'1"' },
      { size: 'XXL', measurementsIn: [50, 20.5, 26, 62], fitNote: '6\'1" – 6\'3"' },
    ],
    measuringTips: [
      {
        title: 'Chest Circumference',
        detail:
          'Measure horizontally across the fullest part of the chest; allow 4–5 inches of ease for a traditional modest drape.',
      },
      {
        title: 'Garment Length',
        detail:
          'Measured from the base of the mandarin collar at the shoulder down to the bottom hem just above the ankle.',
      },
    ],
  },
  {
    key: 'kurta-panjabi',
    label: "Men's Kurta & Panjabi",
    description:
      'Knee-length breathable cotton and linen-blend tunics cut with comfortable side vents.',
    columns: ['Chest', 'Shoulder', 'Sleeve', 'Tunic Length'],
    rows: [
      { size: 'S', measurementsIn: [40, 17.5, 24, 39], fitNote: '36–38" chest' },
      { size: 'M', measurementsIn: [42, 18.2, 24.5, 40.5], fitNote: '38–40" chest' },
      { size: 'L', measurementsIn: [44, 19, 25, 42], fitNote: '40–42" chest' },
      { size: 'XL', measurementsIn: [47, 19.8, 25.5, 43.5], fitNote: '42–45" chest' },
      { size: 'XXL', measurementsIn: [50, 20.5, 26, 45], fitNote: '45–48" chest' },
    ],
    measuringTips: [
      {
        title: 'Between Sizes?',
        detail:
          'Choose one size up if you prefer a looser, airy drape over trousers or an undershirt.',
      },
      {
        title: 'Shoulder Seam',
        detail:
          'Measure straight across the upper back from one shoulder bone tip to the other.',
      },
    ],
  },
  {
    key: 'abaya',
    label: "Women's Abaya",
    description:
      'Traditional full-length sizes (52–60) based on vertical garment length from shoulder to ankle.',
    columns: ['Abaya Length', 'Bust / Chest', 'Sleeve (from Neck)', 'Hip Ease'],
    rows: [
      { size: '52', measurementsIn: [52, 44, 27.5, 48], fitNote: '5\'0" – 5\'2"' },
      { size: '54', measurementsIn: [54, 46, 28.5, 50], fitNote: '5\'3" – 5\'4"' },
      { size: '56', measurementsIn: [56, 48, 29.5, 52], fitNote: '5\'5" – 5\'6"' },
      { size: '58', measurementsIn: [58, 50, 30.5, 54], fitNote: '5\'7" – 5\'9"' },
      { size: '60', measurementsIn: [60, 52, 31.5, 56], fitNote: '5\'10" – 6\'0"' },
    ],
    measuringTips: [
      {
        title: 'Heel Allowance',
        detail:
          'If you frequently wear block heels or platform sandals, consider sizing up by 2 inches in length (e.g., 54 to 56).',
      },
      {
        title: 'Fluid Silhouette',
        detail:
          'Our Korean Nida crepe abayas feature a generous cut across the bust and hip for effortless movement.',
      },
    ],
  },
  {
    key: 'hijab',
    label: "Women's Hijab",
    description:
      'Lightweight crepe-chiffon and modal wraps measured flat for versatile styling and full chest coverage.',
    columns: ['Width', 'Length'],
    rows: [
      {
        size: 'Standard',
        measurementsIn: [29.5, 72.8],
        fitNote: 'Classic everyday wrap & pinless drape',
      },
      {
        size: 'Maxi',
        measurementsIn: [33.5, 80.7],
        fitNote: 'Extended shoulder & chest coverage',
      },
    ],
    measuringTips: [
      {
        title: 'Standard vs. Maxi',
        detail:
          'Standard (185×75 cm) suits sleek single-loop wraps; Maxi (205×85 cm) provides extra length for layered drapes.',
      },
      {
        title: 'Included Undercap',
        detail:
          'Each set pairs with a breathable stretch modal undercap that comfortably fits all head circumferences.',
      },
    ],
  },
];

function mapCategoryToGuideTab(category?: ProductCategory): GuideTabKey {
  switch (category) {
    case ProductCategory.MENS_KURTA:
    case ProductCategory.MENS_PANJABI:
      return 'kurta-panjabi';
    case ProductCategory.WOMENS_ABAYA:
      return 'abaya';
    case ProductCategory.WOMENS_HIJAB:
      return 'hijab';
    case ProductCategory.MENS_THOBE:
    default:
      return 'thobe';
  }
}

function formatMeasurement(inches: number, unit: MeasurementUnit): string {
  if (unit === 'in') {
    return `${inches % 1 === 0 ? inches : inches.toFixed(1)}"`;
  }
  const cm = Math.round(inches * 2.54);
  return `${cm} cm`;
}

export const SizeGuideModal: React.FC = () => {
  const { isSizeGuideOpen, sizeGuideCategory, closeSizeGuide } = useStore();
  const [activeTab, setActiveTab] = useState<GuideTabKey>('thobe');
  const [unit, setUnit] = useState<MeasurementUnit>('in');

  useEffect(() => {
    if (isSizeGuideOpen) {
      setActiveTab(mapCategoryToGuideTab(sizeGuideCategory));
    }
  }, [isSizeGuideOpen, sizeGuideCategory]);

  useEffect(() => {
    if (!isSizeGuideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSizeGuide();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSizeGuideOpen, closeSizeGuide]);

  if (!isSizeGuideOpen) return null;

  const currentSpec =
    GUIDE_SPECS.find((spec) => spec.key === activeTab) || GUIDE_SPECS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Clothing Size Guide"
    >
      <div className="absolute inset-0" onClick={closeSizeGuide} />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FAF8F3] rounded-2xl border border-[#E6E0D2] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E6E0D2] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#F3EFE4] border border-[#E6E0D2] flex items-center justify-center shrink-0">
              <Ruler className="w-4 h-4 text-[#133D2D]" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#14261E]">
                Size &amp; Fit Guide
              </h2>
              <p className="text-xs text-[#5A655E]">
                Garment measurements across our modest wear categories.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeSizeGuide}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A655E] hover:bg-[#F3EFE4] hover:text-[#14261E] transition-colors cursor-pointer"
            aria-label="Close size guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Category Tabs & Unit Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div
              role="tablist"
              aria-label="Clothing categories"
              className="flex flex-wrap items-center gap-1.5"
            >
              {GUIDE_SPECS.map((spec) => {
                const active = spec.key === activeTab;
                return (
                  <button
                    key={spec.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(spec.key)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#133D2D] text-[#FAF8F3]'
                        : 'bg-white border border-[#E6E0D2] text-[#3D4B43] hover:border-[#133D2D]/50 hover:text-[#14261E]'
                    }`}
                  >
                    {spec.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Measurement unit"
              className="inline-flex items-center p-1 bg-white border border-[#E6E0D2] rounded-lg self-start sm:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setUnit('in')}
                aria-pressed={unit === 'in'}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  unit === 'in'
                    ? 'bg-[#133D2D] text-white'
                    : 'text-[#5A655E] hover:text-[#14261E]'
                }`}
              >
                Inches (in)
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                aria-pressed={unit === 'cm'}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  unit === 'cm'
                    ? 'bg-[#133D2D] text-white'
                    : 'text-[#5A655E] hover:text-[#14261E]'
                }`}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>

          <p className="text-sm text-[#3D4B43]">{currentSpec.description}</p>

          {/* Measurement Table */}
          <div className="bg-white rounded-xl border border-[#E6E0D2] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F3EFE4] border-b border-[#E6E0D2] text-xs font-semibold text-[#14261E]">
                    <th className="py-3 px-4 whitespace-nowrap">Size</th>
                    {currentSpec.columns.map((col) => (
                      <th key={col} className="py-3 px-4 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                    <th className="py-3 px-4 whitespace-nowrap">
                      Recommended Fit
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE1] tabular-nums">
                  {currentSpec.rows.map((row) => (
                    <tr
                      key={row.size}
                      className="hover:bg-[#FAF8F3] transition-colors"
                    >
                      <td className="py-3 px-4 font-serif font-bold text-[#14261E] whitespace-nowrap">
                        {row.size}
                      </td>
                      {row.measurementsIn.map((val, idx) => (
                        <td
                          key={idx}
                          className="py-3 px-4 text-[#14261E] whitespace-nowrap"
                        >
                          {formatMeasurement(val, unit)}
                        </td>
                      ))}
                      <td className="py-3 px-4 text-xs text-[#5A655E] whitespace-nowrap">
                        {row.fitNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* How to Measure Tips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentSpec.measuringTips.map((tip) => (
              <div
                key={tip.title}
                className="bg-white rounded-xl border border-[#E6E0D2] p-4 space-y-1"
              >
                <h3 className="font-serif text-sm font-bold text-[#14261E]">
                  {tip.title}
                </h3>
                <p className="text-xs text-[#5A655E] leading-relaxed">
                  {tip.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
