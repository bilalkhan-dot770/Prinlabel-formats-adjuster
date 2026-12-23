export interface CategoryPreset {
  id: string;
  nameEn: string;
  nameUr: string;
  /** Commission rate BEFORE 16% VAT (e.g. 16.04 means 16.04%) */
  commissionExVatPct: number;
  /** Default Sales Tax Withholding % (0% for mango/exempt per user's statement) */
  salesTaxWhtPct: number;
  /** Default example sourcing cost (empty/0 if custom) */
  isCustom?: boolean;
  /** True if derived directly from user's Sep–Dec 2026 Daraz statement */
  fromStatement?: boolean;
}

export const STATEMENT_CATEGORIES: CategoryPreset[] = [
  {
    id: 'facial_spring',
    nameEn: 'Facial Spring',
    nameUr: 'Facial Spring',
    commissionExVatPct: 16.04,
    salesTaxWhtPct: 2,
    fromStatement: true,
  },
  {
    id: 'mango',
    nameEn: 'Mango / Food',
    nameUr: 'Mango / Food',
    commissionExVatPct: 8.54,
    salesTaxWhtPct: 0,
    fromStatement: true,
  },
  {
    id: 'kids_toothbrush',
    nameEn: 'Kids Toothbrush',
    nameUr: 'Kids Toothbrush',
    commissionExVatPct: 13.54,
    salesTaxWhtPct: 2,
    fromStatement: true,
  },
  {
    id: 'earbuds',
    nameEn: 'Earbuds / Audio',
    nameUr: 'Earbuds / Audio',
    commissionExVatPct: 10.25,
    salesTaxWhtPct: 2,
    fromStatement: true,
  },
];

export type CoinsMode = 'off' | 'normal' | 'max' | 'custom';
export type ShippingMode = 'net' | 'detailed';
export type ScenarioId = 'both' | 'fsm_only' | 'voucher_only' | 'none';

export interface CalcInputs {
  productName: string;
  categoryId: string;
  /** Commission BEFORE 16% VAT */
  commissionExVatPct: number;
  /** VAT rate on Daraz fees (16% in Pakistan) */
  vatPct: number;

  sellingPrice: number;
  sourcingCost: number;
  packingCost: number;
  printingCost: number;
  otherCost: number;

  /** Shipping inputs */
  shippingMode: ShippingMode;
  netShippingKatoti: number;
  darazShippingFee: number;
  buyerPaidShipping: number;
  shippingDiscount: number;

  /** Program fee rates */
  paymentFeeExVatPct: number; // default 2.25%
  handlingFeeExVat: number; // default Rs 10
  fsmPctExVat: number; // default 6%
  fsmMinExVat: number; // default Rs 20
  voucherMaxPct: number; // default 3% (exact on product price)

  /** Taxes & optional deductions */
  incomeTaxWhtPct: number; // default 2%
  salesTaxWhtPct: number; // default 2% (0% on mango)
  coinsMode: CoinsMode;
  customCoinsExVat: number;

  /** Optional target profit */
  targetProfitRs: number;
  /** Optional return/RTO risk buffer % on selling price */
  returnBufferPct: number;
}

export interface FeeLineItem {
  key: string;
  labelEn: string;
  labelUr: string;
  amount: number;
  note?: string;
}

export interface ScenarioResult {
  id: ScenarioId;
  titleEn: string;
  titleUr: string;
  subtitleEn: string;
  subtitleUr: string;
  includeFsm: boolean;
  includeVoucher: boolean;
  sellingPrice: number;
  totalDarazFees: number;
  totalDarazFeesPct: number;
  netShippingDeduction: number;
  /** Total money deposited by Daraz into seller account */
  darazPayout: number;
  /** Payout / Selling Price % */
  payoutPct: number;
  /** Total seller cost (sourcing + packing + printing + other + return buffer) */
  totalSellerCost: number;
  /** Final profit/loss in Rs (darazPayout - totalSellerCost) */
  netProfit: number;
  /** Profit / Selling Price % */
  profitMarginPct: number;
  /** Profit / Sourcing Cost % */
  roiPct: number;
  /** Minimum selling price for Rs 0 profit */
  breakEvenPrice: number;
  /** Selling price required for targetProfitRs */
  targetPrice: number;
  feeLines: FeeLineItem[];
}

export interface SavedCalculation {
  id: string;
  savedAt: string;
  inputs: CalcInputs;
  activeScenario: ScenarioId;
  netProfit: number;
  darazPayout: number;
}

export const DEFAULT_CALC_INPUTS: CalcInputs = {
  productName: '',
  categoryId: 'facial_spring',
  commissionExVatPct: 16.04,
  vatPct: 16,

  sellingPrice: 526,
  sourcingCost: 160,
  packingCost: 20,
  printingCost: 5,
  otherCost: 0,

  shippingMode: 'net',
  // Average actual net shipping katoti from user's statement: Rs 2,532 / 113 lines = ~Rs 22.4
  netShippingKatoti: 22,
  darazShippingFee: 199,
  buyerPaidShipping: 149,
  shippingDiscount: 28,

  paymentFeeExVatPct: 2.25,
  handlingFeeExVat: 10,
  fsmPctExVat: 6,
  fsmMinExVat: 20,
  voucherMaxPct: 3,

  incomeTaxWhtPct: 2,
  salesTaxWhtPct: 2,
  coinsMode: 'off',
  customCoinsExVat: 8,

  targetProfitRs: 100,
  returnBufferPct: 0,
};

export const SCENARIO_META: {
  id: ScenarioId;
  titleEn: string;
  titleUr: string;
  subtitleEn: string;
  subtitleUr: string;
  includeFsm: boolean;
  includeVoucher: boolean;
}[] = [
  {
    id: 'both',
    titleEn: 'Both Joined',
    titleUr: 'Dono Join',
    subtitleEn: 'FSM + Voucher Max',
    subtitleUr: 'FSM + Voucher Max',
    includeFsm: true,
    includeVoucher: true,
  },
  {
    id: 'fsm_only',
    titleEn: 'FSM Only',
    titleUr: 'Sirf Free Ship',
    subtitleEn: 'No Voucher Max',
    subtitleUr: 'Voucher Max off',
    includeFsm: true,
    includeVoucher: false,
  },
  {
    id: 'voucher_only',
    titleEn: 'Voucher Only',
    titleUr: 'Sirf Voucher',
    subtitleEn: 'No FSM',
    subtitleUr: 'FSM off',
    includeFsm: false,
    includeVoucher: true,
  },
  {
    id: 'none',
    titleEn: 'Neither Joined',
    titleUr: 'Dono Baghair',
    subtitleEn: 'Regular listing',
    subtitleUr: 'Aam listing',
    includeFsm: false,
    includeVoucher: false,
  },
];

export function computeNetShipping(inputs: CalcInputs): number {
  if (inputs.shippingMode === 'net') {
    return Math.max(0, Number(inputs.netShippingKatoti) || 0);
  }
  const charged = Math.max(0, Number(inputs.darazShippingFee) || 0);
  const buyer = Math.max(0, Number(inputs.buyerPaidShipping) || 0);
  const discount = Math.max(0, Number(inputs.shippingDiscount) || 0);
  return Math.max(0, charged - buyer - discount);
}

function getCoinsFeeExVat(inputs: CalcInputs): number {
  if (inputs.coinsMode === 'off') return 0;
  if (inputs.coinsMode === 'normal') return 8;
  if (inputs.coinsMode === 'max') return 10;
  return Math.max(0, Number(inputs.customCoinsExVat) || 0);
}

function evaluateProfitAtPrice(
  price: number,
  inputs: CalcInputs,
  includeFsm: boolean,
  includeVoucher: boolean
): {
  feeLines: FeeLineItem[];
  totalDarazFees: number;
  netShippingDeduction: number;
  darazPayout: number;
  totalSellerCost: number;
  netProfit: number;
} {
  const p = Math.max(0, price);
  const vatMult = 1 + Math.max(0, inputs.vatPct) / 100;

  const commissionExVat = p * (Math.max(0, inputs.commissionExVatPct) / 100);
  const commissionInclVat = commissionExVat * vatMult;

  const paymentExVat = p * (Math.max(0, inputs.paymentFeeExVatPct) / 100);
  const paymentInclVat = paymentExVat * vatMult;

  const handlingInclVat = Math.max(0, inputs.handlingFeeExVat) * vatMult;

  const fsmExVat = includeFsm
    ? Math.max(Math.max(0, inputs.fsmMinExVat), p * (Math.max(0, inputs.fsmPctExVat) / 100))
    : 0;
  const fsmInclVat = fsmExVat * vatMult;

  const voucherAmount = includeVoucher ? p * (Math.max(0, inputs.voucherMaxPct) / 100) : 0;

  const incomeTaxWht = p * (Math.max(0, inputs.incomeTaxWhtPct) / 100);
  const salesTaxWht = p * (Math.max(0, inputs.salesTaxWhtPct) / 100);

  const coinsInclVat = getCoinsFeeExVat(inputs) * vatMult;

  const netShippingDeduction = computeNetShipping(inputs);

  const feeLines: FeeLineItem[] = [
    {
      key: 'commission',
      labelEn: `Commission (${inputs.commissionExVatPct.toFixed(2)}% + ${inputs.vatPct}% VAT)`,
      labelUr: `Commission (${inputs.commissionExVatPct.toFixed(2)}% + ${inputs.vatPct}% VAT)`,
      amount: commissionInclVat,
      note: `${(inputs.commissionExVatPct * vatMult).toFixed(2)}%`,
    },
    {
      key: 'payment',
      labelEn: `Payment Fee (${inputs.paymentFeeExVatPct}% + VAT)`,
      labelUr: `Payment Fee (${inputs.paymentFeeExVatPct}% + VAT)`,
      amount: paymentInclVat,
      note: `${(inputs.paymentFeeExVatPct * vatMult).toFixed(2)}%`,
    },
    {
      key: 'handling',
      labelEn: `Handling Fee (Rs ${inputs.handlingFeeExVat} + VAT)`,
      labelUr: `Handling Fee (Rs ${inputs.handlingFeeExVat} + VAT)`,
      amount: handlingInclVat,
    },
  ];

  if (includeFsm) {
    feeLines.push({
      key: 'fsm',
      labelEn: `Free Shipping Max (${inputs.fsmPctExVat}% + VAT, min Rs ${inputs.fsmMinExVat}+VAT)`,
      labelUr: `Free Shipping Max (${inputs.fsmPctExVat}% + VAT, kam az kam Rs ${inputs.fsmMinExVat}+VAT)`,
      amount: fsmInclVat,
    });
  }

  if (includeVoucher) {
    feeLines.push({
      key: 'voucher',
      labelEn: `Voucher Max (${inputs.voucherMaxPct}%)`,
      labelUr: `Voucher Max (${inputs.voucherMaxPct}%)`,
      amount: voucherAmount,
    });
  }

  if (incomeTaxWht > 0) {
    feeLines.push({
      key: 'income_tax',
      labelEn: `Income Tax WHT (${inputs.incomeTaxWhtPct}%)`,
      labelUr: `Income Tax Katoti (${inputs.incomeTaxWhtPct}%)`,
      amount: incomeTaxWht,
    });
  }

  if (salesTaxWht > 0) {
    feeLines.push({
      key: 'sales_tax',
      labelEn: `Sales Tax WHT (${inputs.salesTaxWhtPct}%)`,
      labelUr: `Sales Tax Katoti (${inputs.salesTaxWhtPct}%)`,
      amount: salesTaxWht,
    });
  }

  if (coinsInclVat > 0) {
    feeLines.push({
      key: 'coins',
      labelEn: 'Coins Fee (incl. VAT)',
      labelUr: 'Coins Fee (VAT samet)',
      amount: coinsInclVat,
    });
  }

  if (netShippingDeduction > 0) {
    feeLines.push({
      key: 'shipping',
      labelEn: 'Net Shipping Deduction',
      labelUr: 'Net Shipping Katoti',
      amount: netShippingDeduction,
    });
  }

  const totalDarazFees = feeLines.reduce((sum, item) => sum + item.amount, 0);
  const darazPayout = p - totalDarazFees;

  const returnBuffer = p * (Math.max(0, inputs.returnBufferPct) / 100);
  const totalSellerCost =
    Math.max(0, inputs.sourcingCost) +
    Math.max(0, inputs.packingCost) +
    Math.max(0, inputs.printingCost) +
    Math.max(0, inputs.otherCost) +
    returnBuffer;

  const netProfit = darazPayout - totalSellerCost;

  return {
    feeLines,
    totalDarazFees,
    netShippingDeduction,
    darazPayout,
    totalSellerCost,
    netProfit,
  };
}

/**
 * Solve for the lowest selling price (rounded up to whole Rupee) where netProfit >= targetProfit.
 * Binary search cleanly handles piecewise thresholds such as the FSM minimum Rs 20 + VAT floor.
 */
function solvePriceForTargetProfit(
  targetProfit: number,
  inputs: CalcInputs,
  includeFsm: boolean,
  includeVoucher: boolean
): number {
  let lo = 1;
  let hi = 250000;
  // Ensure upper bound can achieve target
  if (evaluateProfitAtPrice(hi, inputs, includeFsm, includeVoucher).netProfit < targetProfit) {
    hi = 1000000;
  }
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const { netProfit } = evaluateProfitAtPrice(mid, inputs, includeFsm, includeVoucher);
    if (netProfit >= targetProfit) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi);
}

export function calculateAllScenarios(inputs: CalcInputs): ScenarioResult[] {
  const sp = Math.max(0, Number(inputs.sellingPrice) || 0);
  const sourcing = Math.max(0, Number(inputs.sourcingCost) || 0);
  const target = Math.max(0, Number(inputs.targetProfitRs) || 0);

  return SCENARIO_META.map((meta) => {
    const ev = evaluateProfitAtPrice(sp, inputs, meta.includeFsm, meta.includeVoucher);
    const breakEvenPrice = solvePriceForTargetProfit(0, inputs, meta.includeFsm, meta.includeVoucher);
    const targetPrice = solvePriceForTargetProfit(target, inputs, meta.includeFsm, meta.includeVoucher);

    return {
      ...meta,
      sellingPrice: sp,
      totalDarazFees: ev.totalDarazFees,
      totalDarazFeesPct: sp > 0 ? (ev.totalDarazFees / sp) * 100 : 0,
      netShippingDeduction: ev.netShippingDeduction,
      darazPayout: ev.darazPayout,
      payoutPct: sp > 0 ? (ev.darazPayout / sp) * 100 : 0,
      totalSellerCost: ev.totalSellerCost,
      netProfit: ev.netProfit,
      profitMarginPct: sp > 0 ? (ev.netProfit / sp) * 100 : 0,
      roiPct: sourcing > 0 ? (ev.netProfit / sourcing) * 100 : 0,
      breakEvenPrice,
      targetPrice,
      feeLines: ev.feeLines,
    };
  });
}

/* ── Local Offline Storage Helpers ── */
const SAVED_CALCS_KEY = 'labelpack_saved_calcs_v1';
const CUSTOM_CATS_KEY = 'labelpack_custom_cats_v1';

export function loadSavedCalculations(): SavedCalculation[] {
  try {
    const raw = localStorage.getItem(SAVED_CALCS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCalculations(items: SavedCalculation[]): void {
  try {
    localStorage.setItem(SAVED_CALCS_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadCustomCategories(): CategoryPreset[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CATS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomCategories(items: CategoryPreset[]): void {
  try {
    localStorage.setItem(CUSTOM_CATS_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Ignore storage quota issues
  }
}

export function formatRs(amount: number, showDecimals = false): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-PK', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return amount < 0 ? `-Rs ${formatted}` : `Rs ${formatted}`;
}
