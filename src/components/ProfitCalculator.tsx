import { useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronDown, ChevronUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  calculateAllScenarios,
  computeNetShipping,
  DEFAULT_CALC_INPUTS,
  formatRs,
  loadCustomCategories,
  loadSavedCalculations,
  saveCalculations,
  saveCustomCategories,
  STATEMENT_CATEGORIES,
  type CalcInputs,
  type CategoryPreset,
  type CoinsMode,
  type SavedCalculation,
  type ScenarioId,
} from '../lib/profitCalc';
import type { Language } from '../types';

interface ProfitCalculatorProps {
  lang: Language;
}

export function ProfitCalculator({ lang }: ProfitCalculatorProps) {
  const [inputs, setInputs] = useState<CalcInputs>(DEFAULT_CALC_INPUTS);
  const [activeScenario, setActiveScenario] = useState<ScenarioId>('both');
  const [customCats, setCustomCats] = useState<CategoryPreset[]>([]);
  const [savedItems, setSavedItems] = useState<SavedCalculation[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showStatementRef, setShowStatementRef] = useState(false);
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatComm, setNewCatComm] = useState('12');
  const [newCatStWht, setNewCatStWht] = useState('2');
  const [saveNotice, setSaveNotice] = useState(false);

  const isUr = lang === 'ur';

  useEffect(() => {
    setCustomCats(loadCustomCategories());
    setSavedItems(loadSavedCalculations());
  }, []);

  const allCategories = useMemo(
    () => [...STATEMENT_CATEGORIES, ...customCats],
    [customCats]
  );

  const scenarios = useMemo(() => calculateAllScenarios(inputs), [inputs]);
  const selected = scenarios.find((s) => s.id === activeScenario) ?? scenarios[0];
  const vatMult = 1 + Math.max(0, inputs.vatPct) / 100;
  const computedNetShip = computeNetShipping(inputs);

  const update = <K extends keyof CalcInputs>(key: K, value: CalcInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectCategory = (catId: string) => {
    const found = allCategories.find((c) => c.id === catId);
    if (!found) return;
    setInputs((prev) => ({
      ...prev,
      categoryId: found.id,
      commissionExVatPct: found.commissionExVatPct,
      salesTaxWhtPct: found.salesTaxWhtPct,
    }));
  };

  const handleAddCustomCategory = () => {
    const name = newCatName.trim();
    const comm = Number(newCatComm);
    const st = Number(newCatStWht);
    if (!name || Number.isNaN(comm) || comm < 0) return;
    const cat: CategoryPreset = {
      id: `custom_${Date.now().toString(36)}`,
      nameEn: name,
      nameUr: name,
      commissionExVatPct: comm,
      salesTaxWhtPct: Number.isNaN(st) ? 2 : Math.max(0, st),
      isCustom: true,
    };
    const next = [...customCats, cat];
    setCustomCats(next);
    saveCustomCategories(next);
    setInputs((prev) => ({
      ...prev,
      categoryId: cat.id,
      commissionExVatPct: cat.commissionExVatPct,
      salesTaxWhtPct: cat.salesTaxWhtPct,
    }));
    setNewCatName('');
    setShowAddCat(false);
  };

  const handleDeleteCustomCategory = (catId: string) => {
    const next = customCats.filter((c) => c.id !== catId);
    setCustomCats(next);
    saveCustomCategories(next);
    if (inputs.categoryId === catId) {
      handleSelectCategory(STATEMENT_CATEGORIES[0].id);
    }
  };

  const handleSaveCalculation = () => {
    const cat = allCategories.find((c) => c.id === inputs.categoryId);
    const label =
      inputs.productName.trim() ||
      (cat ? (isUr ? cat.nameUr : cat.nameEn) : 'Product');
    const entry: SavedCalculation = {
      id: `calc_${Date.now().toString(36)}`,
      savedAt: new Date().toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'short',
      }),
      inputs: { ...inputs, productName: label },
      activeScenario,
      netProfit: selected.netProfit,
      darazPayout: selected.darazPayout,
    };
    const next = [entry, ...savedItems].slice(0, 40);
    setSavedItems(next);
    saveCalculations(next);
    setSaveNotice(true);
    setTimeout(() => setSaveNotice(false), 1800);
  };

  const handleLoadSaved = (item: SavedCalculation) => {
    setInputs(item.inputs);
    setActiveScenario(item.activeScenario);
  };

  const handleDeleteSaved = (id: string) => {
    const next = savedItems.filter((s) => s.id !== id);
    setSavedItems(next);
    saveCalculations(next);
  };

  const handleReset = () => {
    setInputs(DEFAULT_CALC_INPUTS);
    setActiveScenario('both');
  };

  // Visual bar proportions relative to selling price
  const barDenom = Math.max(1, selected.sellingPrice);
  const feesShare = Math.min(100, Math.max(0, (selected.totalDarazFees / barDenom) * 100));
  const costShare = Math.min(100 - feesShare, Math.max(0, (selected.totalSellerCost / barDenom) * 100));
  const profitShare = selected.netProfit > 0 ? Math.max(0, 100 - feesShare - costShare) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
            {isUr ? 'Daraz Katoti aur Profit Calculator' : 'Daraz Profit & Return Calculator'}
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            {isUr
              ? 'Category, sourcing, selling price aur shipping daalen — real Daraz katoti ke baad exact return aur profit dekhein.'
              : 'Pick a category, enter sourcing, selling, and shipping costs to see your exact Daraz payout and net profit.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-200 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isUr ? 'Reset' : 'Reset'}</span>
          </button>
          <button
            type="button"
            onClick={handleSaveCalculation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>
              {saveNotice
                ? isUr
                  ? 'Save ho gaya'
                  : 'Saved'
                : isUr
                  ? 'Hisaab Save Karein'
                  : 'Save Product'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Split: Inputs | Results */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Left: Input Form */}
        <section className="bg-white border border-neutral-200 rounded-xl p-5 space-y-5">
          {/* Product Name */}
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1.5">
              {isUr ? 'Product ka naam (optional)' : 'Product name (optional)'}
            </label>
            <input
              type="text"
              value={inputs.productName}
              onChange={(e) => update('productName', e.target.value)}
              placeholder={isUr ? 'e.g. Facial Spring, 2kg Mango Pulp' : 'e.g. Facial Spring, Earbuds'}
              className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          {/* Category Selector */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-medium text-neutral-600">
                {isUr ? 'Product Category' : 'Product Category'}
              </label>
              <button
                type="button"
                onClick={() => setShowAddCat((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700 hover:text-orange-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isUr ? 'Nayi Category' : 'Add Custom'}</span>
              </button>
            </div>

            <select
              value={inputs.categoryId}
              onChange={(e) => handleSelectCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 cursor-pointer"
            >
              {allCategories.map((c) => {
                const eff = (c.commissionExVatPct * vatMult).toFixed(2);
                return (
                  <option key={c.id} value={c.id}>
                    {isUr ? c.nameUr : c.nameEn} — {c.commissionExVatPct}% ({eff}% incl. VAT)
                  </option>
                );
              })}
            </select>

            {customCats.some((c) => c.id === inputs.categoryId) && (
              <button
                type="button"
                onClick={() => handleDeleteCustomCategory(inputs.categoryId)}
                className="mt-1.5 text-[11px] font-medium text-red-600 hover:underline cursor-pointer"
              >
                {isUr ? 'Is custom category ko hatayein' : 'Delete selected custom category'}
              </button>
            )}

            {showAddCat && (
              <div className="mt-3 p-3 bg-neutral-50 border border-neutral-200 rounded-lg space-y-2.5">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder={isUr ? 'Category naam (e.g. Watch)' : 'Category name (e.g. Watch)'}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Commission % (ex VAT)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newCatComm}
                      onChange={(e) => setNewCatComm(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Sales Tax WHT %
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={newCatStWht}
                      onChange={(e) => setNewCatStWht(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddCat(false)}
                    className="px-2.5 py-1 text-xs font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
                  >
                    {isUr ? 'Cancel' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={handleAddCustomCategory}
                    className="px-3 py-1 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md cursor-pointer"
                  >
                    {isUr ? 'Add' : 'Save'}
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mt-2.5">
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">
                  Commission % (ex VAT)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={inputs.commissionExVatPct}
                  onChange={(e) => update('commissionExVatPct', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">
                  {isUr ? 'VAT ke baad rate' : 'With VAT'}
                </label>
                <div className="px-2.5 py-1.5 text-sm font-mono tabular-nums text-neutral-700 bg-neutral-100 border border-neutral-200 rounded-lg">
                  {(inputs.commissionExVatPct * vatMult).toFixed(2)}%
                </div>
              </div>
            </div>
          </div>

          {/* Core Prices */}
          <div className="space-y-3 pt-4 border-t border-neutral-200">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-900 mb-1">
                  {isUr ? 'Selling Price (Rs)' : 'Selling Price (Rs)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={inputs.sellingPrice}
                  onChange={(e) => update('sellingPrice', Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-base font-mono font-semibold tabular-nums bg-white border-2 border-orange-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-900 mb-1">
                  {isUr ? 'Sourcing Cost (Rs)' : 'Sourcing Cost (Rs)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={inputs.sourcingCost}
                  onChange={(e) => update('sourcingCost', Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-base font-mono font-semibold tabular-nums bg-neutral-50 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  {isUr ? 'Packing (Rs)' : 'Packing (Rs)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={inputs.packingCost}
                  onChange={(e) => update('packingCost', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  {isUr ? 'Printing (Rs)' : 'Printing (Rs)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={inputs.printingCost}
                  onChange={(e) => update('printingCost', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  {isUr ? 'Other (Rs)' : 'Other (Rs)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={inputs.otherCost}
                  onChange={(e) => update('otherCost', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
            </div>
          </div>

          {/* Shipping Section */}
          <div className="space-y-2.5 pt-4 border-t border-neutral-200">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-700">
                {isUr ? 'Shipping Katoti' : 'Shipping Deduction'}
              </span>
              <div className="flex items-center p-0.5 bg-neutral-100 rounded-md">
                <button
                  type="button"
                  onClick={() => update('shippingMode', 'net')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                    inputs.shippingMode === 'net' ? 'bg-white text-neutral-900 shadow-2xs' : 'text-neutral-600'
                  }`}
                >
                  {isUr ? 'Simple' : 'Simple'}
                </button>
                <button
                  type="button"
                  onClick={() => update('shippingMode', 'detailed')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
                    inputs.shippingMode === 'detailed' ? 'bg-white text-neutral-900 shadow-2xs' : 'text-neutral-600'
                  }`}
                >
                  {isUr ? 'Detail' : 'Detailed'}
                </button>
              </div>
            </div>

            {inputs.shippingMode === 'net' ? (
              <div>
                <input
                  type="number"
                  min="0"
                  value={inputs.netShippingKatoti}
                  onChange={(e) => update('netShippingKatoti', Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
                <p className="text-[11px] text-neutral-500 mt-1">
                  {isUr
                    ? 'Aapki 3-month statement ka average net shipping fark ~Rs 22 per order hai.'
                    : 'Your 3-month statement averaged ~Rs 22 net shipping deduction per order.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Daraz Fee
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={inputs.darazShippingFee}
                      onChange={(e) => update('darazShippingFee', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Buyer Paid
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={inputs.buyerPaidShipping}
                      onChange={(e) => update('buyerPaidShipping', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Subsidy
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={inputs.shippingDiscount}
                      onChange={(e) => update('shippingDiscount', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-neutral-600 font-mono tabular-nums">
                  {isUr ? 'Net shipping katoti:' : 'Net shipping deduction:'} {formatRs(computedNetShip)}
                </p>
              </div>
            )}
          </div>

          {/* Target Profit Input */}
          <div className="pt-4 border-t border-neutral-200">
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              {isUr ? 'Target Profit per order (Rs)' : 'Target profit per order (Rs)'}
            </label>
            <input
              type="number"
              min="0"
              value={inputs.targetProfitRs}
              onChange={(e) => update('targetProfitRs', Number(e.target.value) || 0)}
              className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          {/* Collapsible Advanced Fee Settings */}
          <div className="pt-3 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-semibold text-neutral-700 hover:text-neutral-900 cursor-pointer py-1"
            >
              <span>
                {isUr ? 'Taxes, Coins aur Fees Adjust Karein' : 'Fees, Taxes & Coins Settings'}
              </span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAdvanced && (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      VAT on fees %
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={inputs.vatPct}
                      onChange={(e) => update('vatPct', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Payment Fee % (ex VAT)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      value={inputs.paymentFeeExVatPct}
                      onChange={(e) => update('paymentFeeExVatPct', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Handling Rs (ex VAT)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={inputs.handlingFeeExVat}
                      onChange={(e) => update('handlingFeeExVat', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Voucher Max %
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={inputs.voucherMaxPct}
                      onChange={(e) => update('voucherMaxPct', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      FSM % (ex VAT)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={inputs.fsmPctExVat}
                      onChange={(e) => update('fsmPctExVat', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      FSM Min Rs (ex VAT)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={inputs.fsmMinExVat}
                      onChange={(e) => update('fsmMinExVat', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Income Tax WHT %
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={inputs.incomeTaxWhtPct}
                      onChange={(e) => update('incomeTaxWhtPct', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 mb-0.5">
                      Sales Tax WHT %
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={inputs.salesTaxWhtPct}
                      onChange={(e) => update('salesTaxWhtPct', Number(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  </div>
                </div>

                {/* Coins Fee */}
                <div>
                  <label className="block text-[10px] text-neutral-500 mb-1">
                    Coins Fee (incl. VAT)
                  </label>
                  <div className="grid grid-cols-4 gap-1 p-0.5 bg-neutral-100 rounded-md">
                    {(
                      [
                        ['off', 'Off'],
                        ['normal', 'Rs 8+'],
                        ['max', 'Rs 10+'],
                        ['custom', 'Custom'],
                      ] as [CoinsMode, string][]
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => update('coinsMode', val)}
                        className={`py-1 text-[11px] font-medium rounded cursor-pointer ${
                          inputs.coinsMode === val
                            ? 'bg-white text-neutral-900 shadow-2xs'
                            : 'text-neutral-600'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {inputs.coinsMode === 'custom' && (
                    <input
                      type="number"
                      min="0"
                      value={inputs.customCoinsExVat}
                      onChange={(e) => update('customCoinsExVat', Number(e.target.value) || 0)}
                      className="mt-1.5 w-full px-2 py-1 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                    />
                  )}
                </div>

                {/* Return / RTO Buffer */}
                <div>
                  <label className="block text-[10px] text-neutral-500 mb-0.5">
                    {isUr ? 'Return / RTO Risk Buffer % (optional)' : 'Return / RTO risk buffer % (optional)'}
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="50"
                    value={inputs.returnBufferPct}
                    onChange={(e) => update('returnBufferPct', Number(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-md"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Results, 4-Scenario Comparison & Exact Breakdown */}
        <section className="space-y-5 min-w-0">
          {/* Primary Return Headline Card */}
          <div className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-neutral-100">
              <div className="text-xs text-neutral-500">
                {isUr ? 'Active Scenario:' : 'Active Scenario:'}{' '}
                <span className="font-semibold text-neutral-900">
                  {isUr ? selected.titleUr : selected.titleEn}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{isUr ? selected.subtitleUr : selected.subtitleEn}</span>
              </div>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                {isUr ? 'Selling:' : 'Selling:'} {formatRs(selected.sellingPrice)}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
              <div>
                <span className="block text-xs text-neutral-500">
                  {isUr ? 'Daraz Se Total Return' : 'Daraz Net Payout'}
                </span>
                <span className="block font-mono text-2xl font-bold tabular-nums text-neutral-900 mt-1">
                  {formatRs(selected.darazPayout, true)}
                </span>
                <span className="block text-[11px] font-mono text-neutral-500 tabular-nums mt-0.5">
                  {selected.payoutPct.toFixed(1)}% {isUr ? 'of price' : 'of selling price'}
                </span>
              </div>

              <div>
                <span className="block text-xs text-neutral-500">
                  {selected.netProfit >= 0
                    ? isUr
                      ? 'Net Profit (Bachat)'
                      : 'Net Profit'
                    : isUr
                      ? 'Net Loss (Nuqsan)'
                      : 'Net Loss'}
                </span>
                <span
                  className={`block font-mono text-2xl font-bold tabular-nums mt-1 ${
                    selected.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {formatRs(selected.netProfit, true)}
                </span>
                <span className="block text-[11px] font-mono text-neutral-500 tabular-nums mt-0.5">
                  {selected.profitMarginPct.toFixed(1)}% margin · {selected.roiPct.toFixed(0)}% ROI
                </span>
              </div>

              <div>
                <span className="block text-xs text-neutral-500">
                  {isUr ? 'Break-Even Price' : 'Break-Even Price'}
                </span>
                <span className="block font-mono text-xl font-semibold tabular-nums text-neutral-900 mt-1.5">
                  {formatRs(selected.breakEvenPrice)}
                </span>
                <span className="block text-[11px] text-neutral-500 mt-0.5">
                  {isUr ? 'No profit / no loss' : 'Zero profit floor'}
                </span>
              </div>

              <div>
                <span className="block text-xs text-neutral-500">
                  {isUr
                    ? `Price for Rs ${inputs.targetProfitRs} profit`
                    : `Price for Rs ${inputs.targetProfitRs} profit`}
                </span>
                <span className="block font-mono text-xl font-semibold tabular-nums text-orange-700 mt-1.5">
                  {formatRs(selected.targetPrice)}
                </span>
                <button
                  type="button"
                  onClick={() => update('sellingPrice', selected.targetPrice)}
                  className="text-[11px] font-semibold text-orange-700 hover:underline mt-0.5 cursor-pointer"
                >
                  {isUr ? 'Ye price apply karein' : 'Use this price'}
                </button>
              </div>
            </div>

            {/* Clean Visual Allocation Bar */}
            <div className="mt-5 pt-4 border-t border-neutral-100">
              <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-neutral-100">
                <div
                  style={{ width: `${feesShare}%` }}
                  className="bg-orange-500"
                  title="Daraz Fees"
                />
                <div
                  style={{ width: `${costShare}%` }}
                  className="bg-neutral-500"
                  title="Product & Packing Cost"
                />
                <div
                  style={{ width: `${profitShare}%` }}
                  className="bg-emerald-600"
                  title="Net Profit"
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-2 text-xs text-neutral-600 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-orange-500" />
                  Daraz Katoti: {formatRs(selected.totalDarazFees)} ({selected.totalDarazFeesPct.toFixed(1)}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-neutral-500" />
                  {isUr ? 'Aapki Cost:' : 'Your Cost:'} {formatRs(selected.totalSellerCost)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-xs ${selected.netProfit >= 0 ? 'bg-emerald-600' : 'bg-red-600'}`} />
                  {selected.netProfit >= 0 ? 'Profit:' : 'Loss:'} {formatRs(selected.netProfit)}
                </span>
              </div>
            </div>
          </div>

          {/* 4-Scenario Side-by-Side Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {scenarios.map((sc) => {
              const isActive = sc.id === activeScenario;
              const isProfit = sc.netProfit >= 0;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setActiveScenario(sc.id)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white border-orange-600 ring-1 ring-orange-600'
                      : 'bg-white border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-900">
                      {isUr ? sc.titleUr : sc.titleEn}
                    </span>
                    <span className="text-[10px] text-neutral-500">
                      {sc.payoutPct.toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    {isUr ? sc.subtitleUr : sc.subtitleEn}
                  </p>

                  <div className="mt-3 space-y-1.5 tabular-nums">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-neutral-500">Payout</span>
                      <span className="font-mono font-semibold text-neutral-900">
                        {formatRs(sc.darazPayout)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-neutral-500">
                        {isProfit ? 'Profit' : 'Loss'}
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          isProfit ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {formatRs(sc.netProfit)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between text-[11px] pt-1.5 border-t border-neutral-100">
                      <span className="text-neutral-500">Target</span>
                      <span className="font-mono font-medium text-neutral-700">
                        {formatRs(sc.targetPrice)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Exact Katoti Breakdown Table */}
          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-neutral-900">
                {isUr
                  ? `Poori Katoti Detail — ${selected.titleUr}`
                  : `Exact Fee Breakdown — ${selected.titleEn}`}
              </h2>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                -{formatRs(selected.totalDarazFees, true)}
              </span>
            </div>

            <div className="divide-y divide-neutral-100 text-sm">
              <div className="flex items-center justify-between px-5 py-2.5 bg-neutral-50/70">
                <span className="font-medium text-neutral-800">
                  {isUr ? 'Selling Price (Buyer Ne Diya)' : 'Selling Price (Product Revenue)'}
                </span>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  {formatRs(selected.sellingPrice, true)}
                </span>
              </div>

              {selected.feeLines.map((line) => (
                <div key={line.key} className="flex items-center justify-between px-5 py-2">
                  <span className="text-neutral-600 text-xs sm:text-sm">
                    {isUr ? line.labelUr : line.labelEn}
                  </span>
                  <span className="font-mono text-xs sm:text-sm text-neutral-800 tabular-nums shrink-0 ml-4">
                    -{formatRs(line.amount, true)}
                  </span>
                </div>
              ))}

              <div className="flex items-center justify-between px-5 py-2.5 bg-neutral-50 font-semibold">
                <span className="text-neutral-900">
                  {isUr ? 'Net Daraz Payout (Bank Mein Return)' : 'Net Daraz Payout'}
                </span>
                <span className="font-mono text-neutral-900 tabular-nums">
                  {formatRs(selected.darazPayout, true)}
                </span>
              </div>

              <div className="flex items-center justify-between px-5 py-2 text-xs sm:text-sm">
                <span className="text-neutral-600">
                  {isUr
                    ? 'Aapki Cost (Sourcing + Packing + Printing + Other)'
                    : 'Your Costs (Sourcing + Packing + Printing + Other)'}
                </span>
                <span className="font-mono text-neutral-800 tabular-nums shrink-0 ml-4">
                  -{formatRs(selected.totalSellerCost, true)}
                </span>
              </div>

              <div className="flex items-center justify-between px-5 py-3 bg-neutral-50/90">
                <span className="font-bold text-neutral-900">
                  {selected.netProfit >= 0
                    ? isUr
                      ? 'Final Net Profit'
                      : 'Final Net Profit'
                    : isUr
                      ? 'Final Net Loss'
                      : 'Final Net Loss'}
                </span>
                <span
                  className={`font-mono font-bold text-base tabular-nums ${
                    selected.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {formatRs(selected.netProfit, true)}
                </span>
              </div>
            </div>
          </div>

          {/* Saved Offline Products */}
          {savedItems.length > 0 && (
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-neutral-200 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-900">
                  {isUr ? 'Saved Products (Offline)' : 'Saved Products (Offline)'}
                </h2>
                <span className="text-xs font-mono text-neutral-500 tabular-nums">
                  {savedItems.length}
                </span>
              </div>
              <div className="divide-y divide-neutral-100">
                {savedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-neutral-50"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadSaved(item)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <p className="text-sm font-medium text-neutral-900 truncate">
                        {item.inputs.productName}
                      </p>
                      <p className="text-[11px] text-neutral-500 font-mono tabular-nums mt-0.5">
                        Sell {formatRs(item.inputs.sellingPrice)} · Payout {formatRs(item.darazPayout)} ·{' '}
                        {item.savedAt}
                      </p>
                    </button>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs font-mono font-semibold tabular-nums ${
                          item.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {formatRs(item.netProfit)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(item.id)}
                        aria-label="Delete saved item"
                        className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible 3-Month Statement Reference */}
          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowStatementRef((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-neutral-50"
            >
              <span className="text-xs font-semibold text-neutral-700">
                {isUr
                  ? 'Aapke 3-Month Daraz Statement Se Nikale Gaye Rates (21 Sep – 20 Dec 2026)'
                  : 'Reference: Rates Derived from Your Sep–Dec 2026 Delivered Orders'}
              </span>
              {showStatementRef ? (
                <ChevronUp className="w-4 h-4 text-neutral-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-neutral-500 shrink-0" />
              )}
            </button>

            {showStatementRef && (
              <div className="px-5 pb-4 pt-1 border-t border-neutral-100 text-xs text-neutral-600 space-y-2 leading-relaxed">
                <p className="font-mono tabular-nums text-neutral-800">
                  113 delivered lines · Product Sales Rs 43,735 · Net Payout Rs 24,707.61 (56.5% of
                  product price)
                </p>
                <p>
                  Commission (before 16% VAT): Facial Spring 16.04% · Mango 8.54% (Sales Tax WHT
                  exempt) · Kids Toothbrush 13.54% · Earbuds 10.25%.
                </p>
                <p>
                  Other exact statement rules: Payment Fee 2.25% + 16% VAT (2.61%) · Handling Rs 10
                  + VAT (Rs 11.60) · Free Shipping Max 6% + VAT (min Rs 20 + VAT) · Voucher Max 3% ·
                  Income Tax WHT ~2% · Coins ~Rs 8 + VAT (when active) · Avg Net Shipping Deduction
                  ~Rs 22.
                </p>
                <p className="text-neutral-500">
                  {isUr
                    ? 'Note: Doosri categories ka exact rate Seller Center se dekh kar "Add Custom" se save kar lein.'
                    : 'Note: For other product categories, check Seller Center and add them using "Add Custom".'}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
