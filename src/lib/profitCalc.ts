export interface CategoryPreset {
  id: string;
  group: string;
  name: string;
  /** Commission rate BEFORE VAT (e.g. 14.5 means 14.5%) */
  commissionExVatPct: number;
  /** Default Sales Tax Withholding % (0% for exempt groceries/staples) */
  salesTaxWhtPct: number;
  isCustom?: boolean;
}

/**
 * General Daraz Pakistan marketplace category commission rates (before VAT).
 * Sellers can edit any rate manually or save custom categories offline.
 */
export const DARAZ_CATEGORIES: CategoryPreset[] = [
  // Electronics & Mobiles
  { id: 'laptops', group: 'Electronics', name: 'Laptops & Computers', commissionExVatPct: 2.0, salesTaxWhtPct: 2 },
  { id: 'mobiles', group: 'Electronics', name: 'Mobiles & Smartphones', commissionExVatPct: 3.0, salesTaxWhtPct: 2 },
  { id: 'televisions', group: 'Electronics', name: 'Televisions & Displays', commissionExVatPct: 4.0, salesTaxWhtPct: 2 },
  { id: 'tablets', group: 'Electronics', name: 'Tablets, Storage & Wearables', commissionExVatPct: 5.0, salesTaxWhtPct: 2 },
  { id: 'audio', group: 'Electronics', name: 'Audio & Earbuds', commissionExVatPct: 8.6, salesTaxWhtPct: 2 },
  { id: 'kitchen_appliances', group: 'Electronics', name: 'Small Kitchen Appliances', commissionExVatPct: 8.9, salesTaxWhtPct: 2 },
  { id: 'mobile_accessories', group: 'Electronics', name: 'Mobile & Computer Accessories', commissionExVatPct: 12.9, salesTaxWhtPct: 2 },
  { id: 'electronic_toys', group: 'Electronics', name: 'Electronic Toys & Gadgets', commissionExVatPct: 16.65, salesTaxWhtPct: 2 },

  // Groceries & Essentials
  { id: 'beverages', group: 'Groceries', name: 'Beverages & Drinks', commissionExVatPct: 4.44, salesTaxWhtPct: 0 },
  { id: 'snacks', group: 'Groceries', name: 'Snacks & Confectionery', commissionExVatPct: 7.04, salesTaxWhtPct: 0 },
  { id: 'groceries', group: 'Groceries', name: 'Groceries & Fresh Food', commissionExVatPct: 8.54, salesTaxWhtPct: 0 },
  { id: 'pet_supplies', group: 'Groceries', name: 'Pet Supplies & Food', commissionExVatPct: 10.5, salesTaxWhtPct: 2 },

  // Health & Beauty
  { id: 'personal_care', group: 'Health & Beauty', name: 'Personal & Oral Care', commissionExVatPct: 13.5, salesTaxWhtPct: 2 },
  { id: 'makeup', group: 'Health & Beauty', name: 'Makeup & Cosmetics', commissionExVatPct: 14.44, salesTaxWhtPct: 2 },
  { id: 'skincare', group: 'Health & Beauty', name: 'Skin Care & Hair Care', commissionExVatPct: 14.54, salesTaxWhtPct: 2 },
  { id: 'fragrances', group: 'Health & Beauty', name: 'Fragrances & Perfumes', commissionExVatPct: 15.04, salesTaxWhtPct: 2 },
  { id: 'beauty_tools', group: 'Health & Beauty', name: 'Beauty Tools & Accessories', commissionExVatPct: 16.0, salesTaxWhtPct: 2 },

  // Home, Living & Furniture
  { id: 'furniture', group: 'Home & Living', name: 'Furniture', commissionExVatPct: 11.1, salesTaxWhtPct: 2 },
  { id: 'home_decor', group: 'Home & Living', name: 'Home Decor & Lighting', commissionExVatPct: 14.8, salesTaxWhtPct: 2 },
  { id: 'kitchen_dining', group: 'Home & Living', name: 'Kitchen, Cookware & Dining', commissionExVatPct: 15.5, salesTaxWhtPct: 2 },
  { id: 'bedding_bath', group: 'Home & Living', name: 'Bedding & Bath', commissionExVatPct: 16.65, salesTaxWhtPct: 2 },
  { id: 'tools_diy', group: 'Home & Living', name: 'Tools, Hardware & DIY', commissionExVatPct: 11.5, salesTaxWhtPct: 2 },

  // Fashion, Bags & Watches
  { id: 'mens_fashion', group: 'Fashion', name: "Men's Clothing & Shoes", commissionExVatPct: 18.5, salesTaxWhtPct: 2 },
  { id: 'womens_fashion', group: 'Fashion', name: "Women's Clothing & Shoes", commissionExVatPct: 19.1, salesTaxWhtPct: 2 },
  { id: 'bags_travel', group: 'Fashion', name: 'Bags, Wallets & Travel Luggage', commissionExVatPct: 16.0, salesTaxWhtPct: 2 },
  { id: 'jewellery_watches', group: 'Fashion', name: 'Jewellery & Watches', commissionExVatPct: 20.0, salesTaxWhtPct: 2 },

  // Kids, Stationery, Sports & Auto
  { id: 'stationery', group: 'Lifestyle', name: 'Stationery, Books & Craft', commissionExVatPct: 6.7, salesTaxWhtPct: 2 },
  { id: 'automotive', group: 'Lifestyle', name: 'Automotive & Motorcycle Parts', commissionExVatPct: 9.55, salesTaxWhtPct: 2 },
  { id: 'mother_baby', group: 'Lifestyle', name: 'Mother & Baby Products', commissionExVatPct: 11.5, salesTaxWhtPct: 2 },
  { id: 'sports_outdoors', group: 'Lifestyle', name: 'Sports & Outdoors', commissionExVatPct: 13.0, salesTaxWhtPct: 2 },
  { id: 'toys_games', group: 'Lifestyle', name: 'Toys, Board Games & Kids', commissionExVatPct: 14.0, salesTaxWhtPct: 2 },
];

export type CampaignFeeType = 'fixed' | 'percent';

export interface CalcInputs {
  categoryId: string;
  /** Product pricing */
  sellingPrice: number;
  sourcingPrice: number;
  packingPrice: number;
  otherCost: number;

  /** Delivery / Shipping estimates */
  estimatedCustomerDelivery: number;
  darazActualShipping: number;

  /** Program checkboxes */
  enableVoucherMax: boolean;
  enableFreeShippingMax: boolean;
  enableCampaign: boolean;

  /** Editable tax & fee rates */
  commissionExVatPct: number;
  vatPct: number;
  paymentFeeExVatPct: number;
  handlingFeeExVat: number;
  incomeTaxWhtPct: number;
  salesTaxWhtPct: number;
  voucherMaxPct: number;
  fsmPctExVat: number;
  fsmMinExVat: number;
  campaignFeeType: CampaignFeeType;
  campaignFeeValue: number;

  /** Target profit for recommended listing price */
  targetProfitRs: number;
}

export interface FeeLineItem {
  key: string;
  labelEn: string;
  labelUr: string;
  amount: number;
}

export interface CalcResult {
  sellingPrice: number;
  totalProductCost: number;
  estimatedCustomerDelivery: number;
  darazActualShipping: number;
  netShippingDeduction: number;
  totalDarazFees: number;
  totalDarazFeesPct: number;
  darazPayout: number;
  payoutPct: number;
  netProfit: number;
  profitMarginPct: number;
  roiPct: number;
  breakEvenPrice: number;
  targetPrice: number;
  feeLines: FeeLineItem[];
}

export interface SavedPreset {
  id: string;
  name: string;
  savedAt: string;
  inputs: CalcInputs;
  netProfit: number;
  darazPayout: number;
}

export const DEFAULT_CALC_INPUTS: CalcInputs = {
  categoryId: 'mobile_accessories',
  sellingPrice: 1000,
  sourcingPrice: 400,
  packingPrice: 30,
  otherCost: 0,

  estimatedCustomerDelivery: 149,
  darazActualShipping: 149,

  enableVoucherMax: true,
  enableFreeShippingMax: true,
  enableCampaign: false,

  commissionExVatPct: 12.9,
  vatPct: 16,
  paymentFeeExVatPct: 2.25,
  handlingFeeExVat: 10,
  incomeTaxWhtPct: 2,
  salesTaxWhtPct: 2,
  voucherMaxPct: 3,
  fsmPctExVat: 6,
  fsmMinExVat: 20,
  campaignFeeType: 'fixed',
  campaignFeeValue: 8,

  targetProfitRs: 150,
};

function evaluateAtPrice(price: number, inputs: CalcInputs): CalcResult {
  const p = Math.max(0, price);
  const vatPct = Math.max(0, Number(inputs.vatPct) || 0);
  const vatMult = 1 + vatPct / 100;

  const commRate = Math.max(0, Number(inputs.commissionExVatPct) || 0);
  const commissionExVat = p * (commRate / 100);
  const commissionInclVat = commissionExVat * vatMult;

  const payRate = Math.max(0, Number(inputs.paymentFeeExVatPct) || 0);
  const paymentExVat = p * (payRate / 100);
  const paymentInclVat = paymentExVat * vatMult;

  const handlingExVat = Math.max(0, Number(inputs.handlingFeeExVat) || 0);
  const handlingInclVat = handlingExVat * vatMult;

  const incomeTaxRate = Math.max(0, Number(inputs.incomeTaxWhtPct) || 0);
  const incomeTaxWht = p * (incomeTaxRate / 100);

  const salesTaxRate = Math.max(0, Number(inputs.salesTaxWhtPct) || 0);
  const salesTaxWht = p * (salesTaxRate / 100);

  const voucherRate = Math.max(0, Number(inputs.voucherMaxPct) || 0);
  const voucherAmount = inputs.enableVoucherMax ? p * (voucherRate / 100) : 0;

  const fsmRate = Math.max(0, Number(inputs.fsmPctExVat) || 0);
  const fsmMin = Math.max(0, Number(inputs.fsmMinExVat) || 0);
  const fsmInclVat = inputs.enableFreeShippingMax ? Math.max(fsmMin, p * (fsmRate / 100)) * vatMult : 0;

  const campVal = Math.max(0, Number(inputs.campaignFeeValue) || 0);
  const campaignInclVat = inputs.enableCampaign
    ? (inputs.campaignFeeType === 'percent' ? p * (campVal / 100) : campVal) * vatMult
    : 0;

  const custDelivery = Math.max(0, Number(inputs.estimatedCustomerDelivery) || 0);
  const actualShip = Math.max(0, Number(inputs.darazActualShipping) || 0);
  const netShippingDeduction = Math.max(0, actualShip - custDelivery);

  const feeLines: FeeLineItem[] = [
    {
      key: 'commission',
      labelEn: `Commission (${commRate.toFixed(2)}% + ${vatPct}% VAT = ${(commRate * vatMult).toFixed(2)}%)`,
      labelUr: `Commission (${commRate.toFixed(2)}% + ${vatPct}% VAT = ${(commRate * vatMult).toFixed(2)}%)`,
      amount: commissionInclVat,
    },
    {
      key: 'payment',
      labelEn: `Payment Fee (${payRate}% + ${vatPct}% VAT = ${(payRate * vatMult).toFixed(2)}%)`,
      labelUr: `Payment Fee (${payRate}% + ${vatPct}% VAT = ${(payRate * vatMult).toFixed(2)}%)`,
      amount: paymentInclVat,
    },
    {
      key: 'handling',
      labelEn: `Handling Fee (Rs ${handlingExVat} + ${vatPct}% VAT)`,
      labelUr: `Handling Fee (Rs ${handlingExVat} + ${vatPct}% VAT)`,
      amount: handlingInclVat,
    },
  ];

  if (inputs.enableFreeShippingMax) {
    feeLines.push({
      key: 'fsm',
      labelEn: `Free Shipping Max (${fsmRate}% + ${vatPct}% VAT, min Rs ${fsmMin}+VAT)`,
      labelUr: `Free Shipping Max (${fsmRate}% + ${vatPct}% VAT, min Rs ${fsmMin}+VAT)`,
      amount: fsmInclVat,
    });
  }

  if (inputs.enableVoucherMax) {
    feeLines.push({
      key: 'voucher',
      labelEn: `Voucher Max (${voucherRate}%)`,
      labelUr: `Voucher Max (${voucherRate}%)`,
      amount: voucherAmount,
    });
  }

  if (inputs.enableCampaign && campaignInclVat > 0) {
    feeLines.push({
      key: 'campaign',
      labelEn:
        inputs.campaignFeeType === 'percent'
          ? `Campaign / Coins (${campVal}% + ${vatPct}% VAT)`
          : `Campaign / Coins (Rs ${campVal} + ${vatPct}% VAT)`,
      labelUr:
        inputs.campaignFeeType === 'percent'
          ? `Campaign / Coins (${campVal}% + ${vatPct}% VAT)`
          : `Campaign / Coins (Rs ${campVal} + ${vatPct}% VAT)`,
      amount: campaignInclVat,
    });
  }

  if (incomeTaxWht > 0) {
    feeLines.push({
      key: 'income_tax',
      labelEn: `Income Tax Withholding (${incomeTaxRate}%)`,
      labelUr: `Income Tax Withholding (${incomeTaxRate}%)`,
      amount: incomeTaxWht,
    });
  }

  if (salesTaxWht > 0) {
    feeLines.push({
      key: 'sales_tax',
      labelEn: `Sales Tax Withholding (${salesTaxRate}%)`,
      labelUr: `Sales Tax Withholding (${salesTaxRate}%)`,
      amount: salesTaxWht,
    });
  }

  if (netShippingDeduction > 0) {
    feeLines.push({
      key: 'shipping_diff',
      labelEn: `Shipping Difference (Actual Rs ${actualShip} − Customer Rs ${custDelivery})`,
      labelUr: `Shipping Fark (Actual Rs ${actualShip} − Customer Rs ${custDelivery})`,
      amount: netShippingDeduction,
    });
  }

  const totalDarazFees = feeLines.reduce((sum, f) => sum + f.amount, 0);
  const darazPayout = p - totalDarazFees;

  const sourcing = Math.max(0, Number(inputs.sourcingPrice) || 0);
  const packing = Math.max(0, Number(inputs.packingPrice) || 0);
  const other = Math.max(0, Number(inputs.otherCost) || 0);
  const totalProductCost = sourcing + packing + other;

  const netProfit = darazPayout - totalProductCost;

  return {
    sellingPrice: p,
    totalProductCost,
    estimatedCustomerDelivery: custDelivery,
    darazActualShipping: actualShip,
    netShippingDeduction,
    totalDarazFees,
    totalDarazFeesPct: p > 0 ? (totalDarazFees / p) * 100 : 0,
    darazPayout,
    payoutPct: p > 0 ? (darazPayout / p) * 100 : 0,
    netProfit,
    profitMarginPct: p > 0 ? (netProfit / p) * 100 : 0,
    roiPct: totalProductCost > 0 ? (netProfit / totalProductCost) * 100 : 0,
    breakEvenPrice: 0,
    targetPrice: 0,
    feeLines,
  };
}

function solveSellingPriceForProfit(targetProfit: number, inputs: CalcInputs): number {
  let lo = 1;
  let hi = 500000;
  if (evaluateAtPrice(hi, inputs).netProfit < targetProfit) hi = 2000000;
  for (let i = 0; i < 42; i++) {
    const mid = (lo + hi) / 2;
    if (evaluateAtPrice(mid, inputs).netProfit >= targetProfit) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi);
}

export function calculateDarazProfit(inputs: CalcInputs): CalcResult {
  const base = evaluateAtPrice(inputs.sellingPrice, inputs);
  const breakEvenPrice = solveSellingPriceForProfit(0, inputs);
  const targetPrice = solveSellingPriceForProfit(Math.max(0, Number(inputs.targetProfitRs) || 0), inputs);
  return {
    ...base,
    breakEvenPrice,
    targetPrice,
  };
}

export function calculateQuickComparison(inputs: CalcInputs): {
  labelEn: string;
  labelUr: string;
  enableVoucherMax: boolean;
  enableFreeShippingMax: boolean;
  enableCampaign: boolean;
  result: CalcResult;
}[] {
  const variants = [
    { labelEn: 'Voucher + FSM', labelUr: 'Voucher + FSM', v: true, f: true, c: false },
    { labelEn: 'FSM Only', labelUr: 'Sirf FSM', v: false, f: true, c: false },
    { labelEn: 'Voucher Only', labelUr: 'Sirf Voucher', v: true, f: false, c: false },
    { labelEn: 'All Three (+Campaign)', labelUr: 'Teeno (+Campaign)', v: true, f: true, c: true },
    { labelEn: 'Regular (None)', labelUr: 'Regular (Koi Nahi)', v: false, f: false, c: false },
  ];
  return variants.map((item) => ({
    labelEn: item.labelEn,
    labelUr: item.labelUr,
    enableVoucherMax: item.v,
    enableFreeShippingMax: item.f,
    enableCampaign: item.c,
    result: calculateDarazProfit({
      ...inputs,
      enableVoucherMax: item.v,
      enableFreeShippingMax: item.f,
      enableCampaign: item.c,
    }),
  }));
}

/* ── Offline Storage Helpers ── */
const CUSTOM_CATS_KEY = 'daraz_calc_custom_cats_v2';
const SAVED_PRESETS_KEY = 'daraz_calc_saved_v2';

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
    localStorage.setItem(CUSTOM_CATS_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore quota errors
  }
}

export function loadSavedPresets(): SavedPreset[] {
  try {
    const raw = localStorage.getItem(SAVED_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePresets(items: SavedPreset[]): void {
  try {
    localStorage.setItem(SAVED_PRESETS_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore quota errors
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
