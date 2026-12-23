import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  calculateDarazProfit,
  calculateQuickComparison,
  DARAZ_CATEGORIES,
  DEFAULT_CALC_INPUTS,
  formatRs,
  loadCustomCategories,
  saveCustomCategories,
  type CalcInputs,
  type CampaignFeeType,
  type CategoryPreset,
} from '../lib/profitCalc';
import type { Language } from '../types';

interface ProfitCalculatorProps {
  lang: Language;
}

export function ProfitCalculator({ lang }: ProfitCalculatorProps) {
  const [inputs, setInputs] = useState<CalcInputs>(DEFAULT_CALC_INPUTS);
  const [customCats, setCustomCats] = useState<CategoryPreset[]>([]);
  const [catOpen, setCatOpen] = useState(false);
  const [showShipDetails, setShowShipDetails] = useState(false);
  const [catSearch, setCatSearch] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatComm, setNewCatComm] = useState('12');
  const [newCatStWht, setNewCatStWht] = useState('2');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const isUr = lang === 'ur';

  useEffect(() => {
    setCustomCats(loadCustomCategories());
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    if (catOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setCatSearch('');
    }
  }, [catOpen]);

  const allCategories = useMemo(
    () => [...customCats, ...DARAZ_CATEGORIES],
    [customCats]
  );

  const selectedCategory = useMemo(
    () => allCategories.find((c) => c.id === inputs.categoryId) ?? DARAZ_CATEGORIES[0],
    [allCategories, inputs.categoryId]
  );

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return allCategories;
    return allCategories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        String(c.commissionExVatPct).includes(q)
    );
  }, [allCategories, catSearch]);

  const groupedCategories = useMemo(() => {
    const map = new Map<string, CategoryPreset[]>();
    for (const cat of filteredCategories) {
      const list = map.get(cat.group) ?? [];
      list.push(cat);
      map.set(cat.group, list);
    }
    return Array.from(map.entries());
  }, [filteredCategories]);

  const result = useMemo(() => calculateDarazProfit(inputs), [inputs]);
  const comparisons = useMemo(() => calculateQuickComparison(inputs), [inputs]);
  const vatMult = 1 + Math.max(0, Number(inputs.vatPct) || 0) / 100;

  const update = <K extends keyof CalcInputs>(key: K, value: CalcInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectCategory = (cat: CategoryPreset) => {
    setInputs((prev) => ({
      ...prev,
      categoryId: cat.id,
      commissionExVatPct: cat.commissionExVatPct,
      salesTaxWhtPct: cat.salesTaxWhtPct,
    }));
    setCatOpen(false);
  };

  const handleAddCustomCategory = () => {
    const name = newCatName.trim();
    const comm = Number(newCatComm);
    const st = Number(newCatStWht);
    if (!name || Number.isNaN(comm) || comm < 0) return;
    const cat: CategoryPreset = {
      id: `custom_${Date.now().toString(36)}`,
      group: 'Custom',
      name,
      commissionExVatPct: comm,
      salesTaxWhtPct: Number.isNaN(st) ? 2 : Math.max(0, st),
      isCustom: true,
    };
    const next = [cat, ...customCats];
    setCustomCats(next);
    saveCustomCategories(next);
    handleSelectCategory(cat);
    setNewCatName('');
    setShowAddCat(false);
  };

  const handleDeleteCustomCategory = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const next = customCats.filter((c) => c.id !== id);
    setCustomCats(next);
    saveCustomCategories(next);
    if (inputs.categoryId === id) {
      handleSelectCategory(DARAZ_CATEGORIES[6]);
    }
  };

  const handleResetDefaults = () => {
    setInputs(DEFAULT_CALC_INPUTS);
  };

  const handleResetTaxesOnly = () => {
    setInputs((prev) => ({
      ...prev,
      commissionExVatPct: selectedCategory.commissionExVatPct,
      vatPct: DEFAULT_CALC_INPUTS.vatPct,
      paymentFeeExVatPct: DEFAULT_CALC_INPUTS.paymentFeeExVatPct,
      handlingFeeExVat: DEFAULT_CALC_INPUTS.handlingFeeExVat,
      incomeTaxWhtPct: DEFAULT_CALC_INPUTS.incomeTaxWhtPct,
      salesTaxWhtPct: selectedCategory.salesTaxWhtPct,
      roundWhtToRupee: DEFAULT_CALC_INPUTS.roundWhtToRupee,
      applyVatOnShipping: DEFAULT_CALC_INPUTS.applyVatOnShipping,
      voucherMaxPct: DEFAULT_CALC_INPUTS.voucherMaxPct,
      fsmPctExVat: DEFAULT_CALC_INPUTS.fsmPctExVat,
      fsmMinExVat: DEFAULT_CALC_INPUTS.fsmMinExVat,
      campaignFeeType: DEFAULT_CALC_INPUTS.campaignFeeType,
      campaignFeeValue: DEFAULT_CALC_INPUTS.campaignFeeValue,
    }));
  };

  const barDenom = Math.max(1, result.sellingPrice);
  const feesShare = Math.min(100, Math.max(0, (result.totalDarazFees / barDenom) * 100));
  const costShare = Math.min(100 - feesShare, Math.max(0, (result.totalProductCost / barDenom) * 100));
  const profitShare = result.netProfit > 0 ? Math.max(0, 100 - feesShare - costShare) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Page Title & Global Reset */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
            {isUr ? 'Daraz Profit Calculator' : 'Daraz Profit Calculator'}
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            {isUr
              ? 'Category search karein, campaign tick karein, cost aur selling price daalen — saare taxes auto add ho jayenge (editable).'
              : 'Search your category, tick active programs, and enter costs to calculate your exact Daraz payout and profit or loss.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-200 rounded-lg cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isUr ? 'Reset to Default' : 'Reset to Default'}</span>
        </button>
      </div>

      {/* Simple Program Checkboxes Strip */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider shrink-0">
            {isUr ? 'Programs:' : 'Programs:'}
          </span>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inputs.enableVoucherMax}
              onChange={(e) => update('enableVoucherMax', e.target.checked)}
              className="w-4 h-4 accent-orange-600 rounded cursor-pointer"
            />
            <span className="text-sm font-medium text-neutral-900">Voucher Max</span>
            <span className="text-xs font-mono text-neutral-500 tabular-nums">
              ({inputs.voucherMaxPct}%)
            </span>
          </label>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inputs.enableFreeShippingMax}
              onChange={(e) => update('enableFreeShippingMax', e.target.checked)}
              className="w-4 h-4 accent-orange-600 rounded cursor-pointer"
            />
            <span className="text-sm font-medium text-neutral-900">Free Shipping Max</span>
            <span className="text-xs font-mono text-neutral-500 tabular-nums">
              ({inputs.fsmPctExVat}%+VAT, min Rs {inputs.fsmMinExVat})
            </span>
          </label>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inputs.enableCampaign}
              onChange={(e) => update('enableCampaign', e.target.checked)}
              className="w-4 h-4 accent-orange-600 rounded cursor-pointer"
            />
            <span className="text-sm font-medium text-neutral-900">
              {isUr ? 'Campaign / Coins' : 'Campaign / Coins'}
            </span>
            <span className="text-xs font-mono text-neutral-500 tabular-nums">
              (
              {inputs.campaignFeeType === 'percent'
                ? `${inputs.campaignFeeValue}%`
                : `Rs ${inputs.campaignFeeValue}`}
              +VAT)
            </span>
          </label>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 items-start">
        {/* LEFT COLUMN: Inputs */}
        <div className="space-y-5">
          {/* Core Product & Category Card */}
          <section className="bg-white border border-neutral-200 rounded-xl p-5 space-y-5">
            {/* Searchable Category Dropdown */}
            <div ref={dropdownRef} className="relative">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-semibold text-neutral-700">
                  {isUr ? '1. Product Category (Searchable)' : '1. Product Category'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowAddCat((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700 hover:text-orange-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isUr ? 'Add Custom' : 'Add Custom'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setCatOpen((o) => !o)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left text-sm bg-neutral-50 hover:bg-neutral-100/70 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="block font-medium text-neutral-900 truncate">
                    {selectedCategory.name}
                  </span>
                  <span className="block text-[11px] text-neutral-500 font-mono tabular-nums">
                    {selectedCategory.group} · {selectedCategory.commissionExVatPct}% commission (
                    {(selectedCategory.commissionExVatPct * vatMult).toFixed(2)}% w/ VAT)
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform ${
                    catOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {catOpen && (
                <div className="absolute left-0 right-0 mt-1.5 z-30 bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden">
                  <div className="p-2 border-b border-neutral-100 flex items-center gap-2">
                    <Search className="w-4 h-4 text-neutral-400 shrink-0 ml-1" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={catSearch}
                      onChange={(e) => setCatSearch(e.target.value)}
                      placeholder={
                        isUr ? 'Category search karein (e.g. Fashion, Mobile)...' : 'Search category…'
                      }
                      className="w-full text-sm py-1 bg-transparent focus:outline-none text-neutral-900 placeholder:text-neutral-400"
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-neutral-50">
                    {groupedCategories.length === 0 ? (
                      <p className="px-4 py-3 text-xs text-neutral-500">
                        {isUr ? 'Koi category nahi mili.' : 'No matching categories.'}
                      </p>
                    ) : (
                      groupedCategories.map(([group, cats]) => (
                        <div key={group}>
                          <div className="px-3 py-1.5 bg-neutral-50 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                            {group}
                          </div>
                          {cats.map((cat) => {
                            const active = cat.id === inputs.categoryId;
                            return (
                              <div
                                key={cat.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => handleSelectCategory(cat)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleSelectCategory(cat);
                                  }
                                }}
                                className={`flex items-center justify-between gap-2 px-3 py-2 text-xs cursor-pointer transition-colors ${
                                  active ? 'bg-orange-50 text-orange-900' : 'hover:bg-neutral-50 text-neutral-800'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {active && <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                                  <span className="truncate font-medium">{cat.name}</span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="font-mono tabular-nums text-neutral-500">
                                    {cat.commissionExVatPct}%
                                  </span>
                                  {cat.isCustom && (
                                    <button
                                      type="button"
                                      onClick={(e) => handleDeleteCustomCategory(e, cat.id)}
                                      aria-label={`Remove ${cat.name}`}
                                      className="p-0.5 text-neutral-400 hover:text-red-600 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {showAddCat && (
                <div className="mt-2.5 p-3 bg-neutral-50 border border-neutral-200 rounded-lg space-y-2.5">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder={isUr ? 'Category name' : 'Category name'}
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
                        className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-white border border-neutral-200 rounded-md"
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
                        className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-white border border-neutral-200 rounded-md"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddCat(false)}
                      className="px-2.5 py-1 text-xs font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCustomCategory}
                      className="px-3 py-1 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Product Costs -> Auto Total */}
            <div className="pt-4 border-t border-neutral-200 space-y-3">
              <span className="block text-xs font-semibold text-neutral-700">
                {isUr ? '2. Product Cost (Auto Total)' : '2. Product Cost'}
              </span>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-neutral-600 mb-1">
                    {isUr ? 'Sourcing (Rs)' : 'Sourcing (Rs)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={inputs.sourcingPrice}
                    onChange={(e) => update('sourcingPrice', Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-2 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-600 mb-1">
                    {isUr ? 'Packing (Rs)' : 'Packing (Rs)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={inputs.packingPrice}
                    onChange={(e) => update('packingPrice', Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-2 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-600 mb-1">
                    {isUr ? 'Label/Other' : 'Label/Other'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={inputs.otherCost}
                    onChange={(e) => update('otherCost', Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-2 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg">
                <span className="text-xs font-medium text-neutral-600">
                  {isUr ? 'Total Product Cost' : 'Total Product Cost'}
                </span>
                <span className="font-mono text-sm font-bold text-neutral-900 tabular-nums">
                  {formatRs(result.totalProductCost)}
                </span>
              </div>
            </div>

            {/* Estimated Delivery & Selling Price */}
            <div className="pt-4 border-t border-neutral-200 space-y-3">
              <span className="block text-xs font-semibold text-neutral-700">
                {isUr ? '3. Selling Price & Delivery Estimate' : '3. Selling Price & Delivery'}
              </span>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-900 mb-1">
                    {isUr ? 'Selling Price (Rs)' : 'Selling Price (Rs)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={inputs.sellingPrice}
                    onChange={(e) => update('sellingPrice', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-base font-mono font-bold tabular-nums bg-white border-2 border-orange-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-600 mb-1">
                    {isUr ? 'Target Profit (Rs)' : 'Target Profit (Rs)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={inputs.targetProfitRs}
                    onChange={(e) => update('targetProfitRs', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-base font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="text-[11px] font-medium text-neutral-700">
                      {isUr ? 'Customer Delivery Fee (Rs)' : 'Customer Delivery Fee (Rs)'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowShipDetails((v) => !v)}
                      className="text-[11px] font-semibold text-orange-700 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {showShipDetails
                        ? isUr
                          ? 'Simple mode'
                          : 'Simple mode'
                        : isUr
                          ? '+ Free ship / custom'
                          : '+ Discount / custom'}
                    </button>
                  </div>
                  <input
                    type="number"
                    min="0"
                    value={inputs.estimatedCustomerDelivery}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setInputs((prev) => ({
                        ...prev,
                        estimatedCustomerDelivery: val,
                        darazShippingExVat: showShipDetails
                          ? prev.darazShippingExVat
                          : val + prev.shippingDiscountExVat,
                      }));
                    }}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>

                {showShipDetails && (
                  <div className="grid grid-cols-2 gap-2.5 p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg">
                    <div>
                      <label className="block text-[10px] text-neutral-600 mb-1">
                        {isUr ? 'Ship Discount (ex VAT)' : 'Ship Discount (ex VAT)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={inputs.shippingDiscountExVat}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setInputs((prev) => ({
                            ...prev,
                            shippingDiscountExVat: val,
                            darazShippingExVat: prev.estimatedCustomerDelivery + val,
                          }));
                        }}
                        className="w-full px-2 py-1.5 text-sm font-mono tabular-nums bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-neutral-600 mb-1">
                        {isUr ? 'Daraz Base Ship (ex VAT)' : 'Daraz Base Ship (ex VAT)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={inputs.darazShippingExVat}
                        onChange={(e) => update('darazShippingExVat', Number(e.target.value) || 0)}
                        className="w-full px-2 py-1.5 text-sm font-mono tabular-nums bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                      />
                    </div>
                  </div>
                )}
              </div>

              <label className="flex items-center justify-between gap-2 text-xs text-neutral-700 cursor-pointer select-none">
                <span>
                  {isUr
                    ? `Shipping par ${inputs.vatPct}% VAT lagayein (Daraz actual rule)`
                    : `Charge ${inputs.vatPct}% VAT on shipping fee (Daraz rule)`}
                </span>
                <input
                  type="checkbox"
                  checked={inputs.applyVatOnShipping}
                  onChange={(e) => update('applyVatOnShipping', e.target.checked)}
                  className="w-4 h-4 accent-orange-600 rounded cursor-pointer shrink-0"
                />
              </label>

              <p className="text-[11px] font-mono text-neutral-600 tabular-nums leading-snug bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5">
                Buyer +{formatRs(result.estimatedCustomerDelivery, true)}
                {result.shippingDiscountInclVat > 0
                  ? ` + Disc ${formatRs(result.shippingDiscountInclVat, true)}`
                  : ''}{' '}
                − Daraz {formatRs(result.darazShippingInclVat, true)} ={' '}
                <span className={result.netShippingDeduction > 0 ? 'text-red-600 font-semibold' : 'text-emerald-700 font-semibold'}>
                  {result.netShippingDeduction > 0
                    ? `-${formatRs(result.netShippingDeduction, true)}`
                    : formatRs(Math.abs(result.netShippingDeduction), true)}
                </span>
              </p>
            </div>
          </section>

          {/* Editable Taxes & Fees Card */}
          <section className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-neutral-900">
                {isUr ? 'Taxes & Fees (Editable)' : 'Taxes & Fees (Editable)'}
              </h2>
              <button
                type="button"
                onClick={handleResetTaxesOnly}
                className="text-xs font-semibold text-orange-700 hover:underline cursor-pointer whitespace-nowrap"
              >
                {isUr ? 'Reset Rates' : 'Reset Rates'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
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
                <label className="block text-[11px] text-neutral-600 mb-1">
                  VAT on Fees %
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={inputs.vatPct}
                  onChange={(e) => update('vatPct', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  Payment Fee % (ex VAT)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  value={inputs.paymentFeeExVatPct}
                  onChange={(e) => update('paymentFeeExVatPct', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  Handling Fee Rs (ex VAT)
                </label>
                <input
                  type="number"
                  min="0"
                  value={inputs.handlingFeeExVat}
                  onChange={(e) => update('handlingFeeExVat', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-neutral-600">
                    Income Tax WHT %
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => update('incomeTaxWhtPct', 2)}
                      className={`text-[10px] px-1 rounded cursor-pointer ${inputs.incomeTaxWhtPct === 2 ? 'bg-orange-100 text-orange-800 font-semibold' : 'text-neutral-500 hover:text-neutral-900'}`}
                    >
                      COD 2%
                    </button>
                    <button
                      type="button"
                      onClick={() => update('incomeTaxWhtPct', 1)}
                      className={`text-[10px] px-1 rounded cursor-pointer ${inputs.incomeTaxWhtPct === 1 ? 'bg-orange-100 text-orange-800 font-semibold' : 'text-neutral-500 hover:text-neutral-900'}`}
                    >
                      Prepaid 1%
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={inputs.incomeTaxWhtPct}
                  onChange={(e) => update('incomeTaxWhtPct', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  Sales Tax WHT %
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={inputs.salesTaxWhtPct}
                  onChange={(e) => update('salesTaxWhtPct', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  Voucher Max %
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={inputs.voucherMaxPct}
                  onChange={(e) => update('voucherMaxPct', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  FSM % (ex VAT)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={inputs.fsmPctExVat}
                  onChange={(e) => update('fsmPctExVat', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  FSM Min Rs (ex VAT)
                </label>
                <input
                  type="number"
                  min="0"
                  value={inputs.fsmMinExVat}
                  onChange={(e) => update('fsmMinExVat', Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-600 mb-1">
                  Campaign / Coins Fee
                </label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={inputs.campaignFeeValue}
                    onChange={(e) => update('campaignFeeValue', Number(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm font-mono tabular-nums bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                  <select
                    aria-label="Campaign fee unit"
                    value={inputs.campaignFeeType}
                    onChange={(e) => update('campaignFeeType', e.target.value as CampaignFeeType)}
                    className="px-1.5 py-1.5 text-xs bg-neutral-100 border border-neutral-200 rounded-lg cursor-pointer"
                  >
                    <option value="fixed">Rs</option>
                    <option value="percent">%</option>
                  </select>
                </div>
              </div>
            </div>

            <label className="flex items-center justify-between gap-2 text-xs text-neutral-600 cursor-pointer select-none pt-1 border-t border-neutral-100">
              <span>
                {isUr
                  ? 'WHT taxes ko agle rupay par round up karein'
                  : 'Round Income/Sales Tax WHT up to whole Rs'}
              </span>
              <input
                type="checkbox"
                checked={inputs.roundWhtToRupee}
                onChange={(e) => update('roundWhtToRupee', e.target.checked)}
                className="w-4 h-4 accent-orange-600 rounded cursor-pointer shrink-0"
              />
            </label>
          </section>
        </div>

        {/* RIGHT COLUMN: Live Return & Profit Results */}
        <div className="space-y-5 min-w-0">
          {/* Primary Result Card */}
          <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div>
                <span className="block text-xs text-neutral-500">
                  {result.netProfit >= 0
                    ? isUr
                      ? 'Net Profit (Bachat)'
                      : 'Net Profit'
                    : isUr
                      ? 'Net Loss (Nuqsan)'
                      : 'Net Loss'}
                </span>
                <span
                  className={`block font-mono text-2xl sm:text-3xl font-bold tabular-nums mt-1 ${
                    result.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {formatRs(result.netProfit, true)}
                </span>
                <span className="block text-[11px] font-mono text-neutral-500 tabular-nums mt-1">
                  {result.profitMarginPct.toFixed(1)}% margin · {result.roiPct.toFixed(0)}% ROI
                </span>
              </div>

              <div>
                <span className="block text-xs text-neutral-500">
                  {isUr ? 'Daraz Net Payout' : 'Daraz Net Payout'}
                </span>
                <span className="block font-mono text-2xl font-bold tabular-nums text-neutral-900 mt-1">
                  {formatRs(result.darazPayout, true)}
                </span>
                <span className="block text-[11px] font-mono text-neutral-500 tabular-nums mt-1">
                  {result.payoutPct.toFixed(1)}% {isUr ? 'return' : 'of selling price'}
                </span>
              </div>

              <div>
                <span className="block text-xs text-neutral-500">
                  {isUr ? 'Break-Even Price' : 'Break-Even Price'}
                </span>
                <span className="block font-mono text-xl font-semibold tabular-nums text-neutral-900 mt-1.5">
                  {formatRs(result.breakEvenPrice)}
                </span>
                <span className="block text-[11px] text-neutral-500 mt-1">
                  {isUr ? 'Zero profit / loss' : 'Minimum safe price'}
                </span>
              </div>

              <div>
                <span className="block text-xs text-neutral-500">
                  {isUr
                    ? `Rs ${inputs.targetProfitRs} Profit Price`
                    : `Price for Rs ${inputs.targetProfitRs}`}
                </span>
                <span className="block font-mono text-xl font-semibold tabular-nums text-orange-700 mt-1.5">
                  {formatRs(result.targetPrice)}
                </span>
                <button
                  type="button"
                  onClick={() => update('sellingPrice', result.targetPrice)}
                  className="text-[11px] font-semibold text-orange-700 hover:underline mt-1 cursor-pointer"
                >
                  {isUr ? 'Ye price lagayein' : 'Use this price'}
                </button>
              </div>
            </div>

            {/* Visual Breakdown Bar */}
            <div className="mt-5 pt-4 border-t border-neutral-100">
              <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-neutral-100">
                <div style={{ width: `${feesShare}%` }} className="bg-orange-500" />
                <div style={{ width: `${costShare}%` }} className="bg-neutral-500" />
                <div style={{ width: `${profitShare}%` }} className="bg-emerald-600" />
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-2.5 text-xs text-neutral-600 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-orange-500" />
                  Daraz Fees: {formatRs(result.totalDarazFees)} ({result.totalDarazFeesPct.toFixed(1)}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-neutral-500" />
                  Product Cost: {formatRs(result.totalProductCost)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-xs ${
                      result.netProfit >= 0 ? 'bg-emerald-600' : 'bg-red-600'
                    }`}
                  />
                  {result.netProfit >= 0 ? 'Profit:' : 'Loss:'} {formatRs(result.netProfit)}
                </span>
              </div>
            </div>
          </section>

          {/* Complete Itemized Deduction Ledger */}
          <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-neutral-900">
                {isUr ? 'Poori Katoti Ka Hisaab' : 'Exact Deduction Breakdown'}
              </h2>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                -{formatRs(result.totalDarazFees, true)}
              </span>
            </div>

            <div className="divide-y divide-neutral-100 text-sm">
              <div className="flex items-center justify-between px-5 py-2.5 bg-neutral-50/70">
                <span className="font-medium text-neutral-800">
                  {isUr ? 'Selling Price' : 'Selling Price'}
                </span>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  {formatRs(result.sellingPrice, true)}
                </span>
              </div>

              {result.feeLines.map((line) => (
                <div key={line.key} className="flex items-center justify-between px-5 py-2">
                  <span className="text-xs sm:text-sm text-neutral-600">
                    {isUr ? line.labelUr : line.labelEn}
                  </span>
                  <span className="font-mono text-xs sm:text-sm text-neutral-800 tabular-nums shrink-0 ml-4">
                    -{formatRs(line.amount, true)}
                  </span>
                </div>
              ))}

              <div className="flex items-center justify-between px-5 py-2.5 bg-neutral-50 font-semibold">
                <span className="text-neutral-900">
                  {isUr ? 'Net Daraz Payout' : 'Net Daraz Payout'}
                </span>
                <span className="font-mono text-neutral-900 tabular-nums">
                  {formatRs(result.darazPayout, true)}
                </span>
              </div>

              <div className="flex items-center justify-between px-5 py-2 text-xs sm:text-sm">
                <span className="text-neutral-600">
                  {isUr
                    ? `Total Product Cost (Sourcing ${formatRs(inputs.sourcingPrice)} + Packing ${formatRs(inputs.packingPrice)} + Other ${formatRs(inputs.otherCost)})`
                    : `Total Product Cost (Sourcing ${formatRs(inputs.sourcingPrice)} + Packing ${formatRs(inputs.packingPrice)} + Other ${formatRs(inputs.otherCost)})`}
                </span>
                <span className="font-mono text-neutral-800 tabular-nums shrink-0 ml-4">
                  -{formatRs(result.totalProductCost, true)}
                </span>
              </div>

              <div className="flex items-center justify-between px-5 py-3 bg-neutral-50/90">
                <span className="font-bold text-neutral-900">
                  {result.netProfit >= 0
                    ? isUr
                      ? 'Final Net Profit'
                      : 'Final Net Profit'
                    : isUr
                      ? 'Final Net Loss'
                      : 'Final Net Loss'}
                </span>
                <span
                  className={`font-mono font-bold text-base tabular-nums ${
                    result.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {formatRs(result.netProfit, true)}
                </span>
              </div>
            </div>
          </section>

          {/* Program Comparison Table */}
          <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-neutral-200">
              <h2 className="text-sm font-semibold text-neutral-900">
                {isUr ? 'Quick Program Comparison' : 'Quick Program Comparison'}
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                {isUr
                  ? 'Kisi bhi row par click kar ke wahi checkboxes apply karein.'
                  : 'Click any row to apply that exact combination of checkboxes above.'}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 text-left">
                    <th className="py-2.5 px-4 font-semibold">Combination</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Fees</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Payout</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Profit / Loss</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Target Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 tabular-nums">
                  {comparisons.map((row) => {
                    const isCurrent =
                      row.enableVoucherMax === inputs.enableVoucherMax &&
                      row.enableFreeShippingMax === inputs.enableFreeShippingMax &&
                      row.enableCampaign === inputs.enableCampaign;
                    return (
                      <tr
                        key={row.labelEn}
                        onClick={() =>
                          setInputs((prev) => ({
                            ...prev,
                            enableVoucherMax: row.enableVoucherMax,
                            enableFreeShippingMax: row.enableFreeShippingMax,
                            enableCampaign: row.enableCampaign,
                          }))
                        }
                        className={`cursor-pointer transition-colors ${
                          isCurrent ? 'bg-orange-50/70' : 'hover:bg-neutral-50'
                        }`}
                      >
                        <td className="py-2.5 px-4 font-medium text-neutral-900 whitespace-nowrap">
                          {isUr ? row.labelUr : row.labelEn}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-neutral-600 whitespace-nowrap">
                          {formatRs(row.result.totalDarazFees)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-neutral-900 whitespace-nowrap">
                          {formatRs(row.result.darazPayout)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono font-semibold whitespace-nowrap ${
                            row.result.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {formatRs(row.result.netProfit)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-neutral-700 whitespace-nowrap">
                          {formatRs(row.result.targetPrice)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
