import React, { useState, useMemo } from "react";
import { PLATFORMS } from "../../data/platforms";
import { formatRp, cn } from "../../lib/utils";
import { Target } from "lucide-react";
import { useSimulator } from "../../context/SimulatorContext";

export function ReversePricing() {
  const {
    activePlatformId, setActivePlatformId,
    activeTierId, setActiveTierId,
    activeCategory, setActiveCategory,
    activePrograms, setActivePrograms,
    cogs, setCogs,
    calc: contextCalc
  } = useSimulator();

  const [targetMode, setTargetMode] = useState<"nominal" | "margin">("margin");
  const [targetProfit, setTargetProfit] = useState<number | "">(30000); // Wajib untung
  const [targetMargin, setTargetMargin] = useState<number>(25);
  
  const platform = PLATFORMS.find(p => p.id === activePlatformId) || PLATFORMS[0];
  
  const handlePlatformChange = (pid: string) => {
    const newPlat = PLATFORMS.find(p => p.id === pid)!;
    setActivePlatformId(pid);
    setActiveTierId(newPlat.tiers[0].id);
    setActivePrograms([]);
  };

  const toggleProgram = (progId: string) => {
    setActivePrograms(prev => 
      prev.includes(progId) ? prev.filter((id: string) => id !== progId) : [...prev, progId]
    );
  };

  const calc = useMemo(() => {
    const pCogs = typeof cogs === "number" ? cogs : 0;
    const pTarget = typeof targetProfit === "number" ? targetProfit : 0;
    
    const totalPlatformFeePercent = contextCalc.totalPlatformFeePercent;
    const feeRate = totalPlatformFeePercent / 100;
    
    let requiredSellingPrice = 0;
    let actualProfit = 0;

    if (targetMode === "nominal") {
      const requiredNetRevenue = pCogs + pTarget;
      requiredSellingPrice = feeRate < 1 ? requiredNetRevenue / (1 - feeRate) : 0;
      actualProfit = pTarget;
    } else {
      const m = targetMargin / 100;
      const denominator = 1 - feeRate - m;
      if (denominator > 0) {
        requiredSellingPrice = pCogs / denominator;
        actualProfit = requiredSellingPrice * m;
      } else {
        requiredSellingPrice = 0;
        actualProfit = 0;
      }
    }
    
    // Reverse calculating back what the fees will be on this new required price
    const tier = platform.tiers.find(t => t.id === activeTierId) || platform.tiers[0];
    const adminFeeOpt = tier.adminFeeOptions.find(o => o.category === activeCategory) || tier.adminFeeOptions[0];
    const adminFeePercent = adminFeeOpt.fee;
    
    const selectedPrograms = platform.programs.filter(p => activePrograms.includes(p.id));
    const programsFeePercent = selectedPrograms.reduce((acc, curr) => acc + curr.fee, 0);
    const paymentFeePercent = platform.paymentFee;

    const adminFeeRp = requiredSellingPrice * (adminFeePercent / 100);
    const programsFeeRp = requiredSellingPrice * (programsFeePercent / 100);
    const paymentFeeRp = requiredSellingPrice * (paymentFeePercent / 100);
    const totalPlatformFeeRp = adminFeeRp + programsFeeRp + paymentFeeRp;

    const requiredNetRevenue = requiredSellingPrice - totalPlatformFeeRp;

    return {
      requiredSellingPrice,
      totalPlatformFeePercent,
      totalPlatformFeeRp,
      requiredNetRevenue,
      actualProfit
    };
  }, [platform, activeTierId, activeCategory, activePrograms, cogs, targetProfit, targetMargin, targetMode, contextCalc.totalPlatformFeePercent]);

  return (
    <div className="space-y-6">
      
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Auto-Pricing / Reverse Pricing</h1>
        <p className="text-slate-500 mt-1">
          Hitung otomatis harga jual etalase untuk mencapai target keuntungan bersih Anda. Setelan platform dan HPP tersinkron dengan profitabilitas utama.
        </p>
      </header>

      {/* Platform Tabs */}
      <div className="flex border-b border-slate-200 bg-white -mt-4 md:-mt-8 -mx-4 md:-mx-8 mb-6">
        {PLATFORMS.map(p => (
          <button
            key={p.id}
            onClick={() => handlePlatformChange(p.id)}
            className={cn(
              "platform-tab",
              p.id === 'shopee' && "tab-shopee",
              p.id === 'tokopedia' && "tab-tokopedia",
              p.id === 'tiktok' && "tab-tiktok",
              activePlatformId === p.id && "active"
            )}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Inputs */}
        <div className="space-y-6">
          <div className="card space-y-4">
            <h3 className="text-sm font-bold border-b pb-2 flex items-center gap-2">
              <Target size={18} className="text-indigo-500" />
              Target Anda
            </h3>
            
            <div className="space-y-4">
              <div className="input-group">
                <label className="label-sm">Biaya Produksi / HPP (Rp)</label>
                <input 
                  type="number" 
                  value={cogs} 
                  onChange={e => setCogs(e.target.value === "" ? "" : Number(e.target.value))}
                  className="input-field"
                  placeholder="35000"
                />
              </div>
              <div className="p-4 bg-indigo-50 rounded border border-indigo-100">
                <div className="flex justify-between mb-3">
                  <div className="flex gap-2 bg-indigo-100 p-1 rounded-lg">
                    <button 
                      onClick={() => setTargetMode('nominal')}
                      className={cn("px-3 py-1 text-xs font-medium rounded-md transition", targetMode === 'nominal' ? "bg-white text-indigo-700 shadow-sm" : "text-indigo-600 hover:text-indigo-800")}
                    >Nominal (Rp)</button>
                    <button 
                      onClick={() => setTargetMode('margin')}
                      className={cn("px-3 py-1 text-xs font-medium rounded-md transition", targetMode === 'margin' ? "bg-white text-indigo-700 shadow-sm" : "text-indigo-600 hover:text-indigo-800")}
                    >Margin (%)</button>
                  </div>
                </div>

                {targetMode === 'nominal' ? (
                  <>
                    <label className="label-sm text-indigo-800">Target Untung Bersih (Rp)</label>
                    <input 
                      type="number" 
                      value={targetProfit} 
                      onChange={e => setTargetProfit(e.target.value === "" ? "" : Number(e.target.value))}
                      className="input-field border-indigo-200 font-semibold"
                      placeholder="30000"
                    />
                    <p className="text-xs text-indigo-600 mt-2">Nominal pasti yang akan masuk ke rekening Anda.</p>
                  </>
                ) : (
                  <>
                    <label className="label-sm text-indigo-800 flex justify-between">
                      <span>Target Profit Margin (%)</span>
                      <span className="font-bold text-indigo-900">{targetMargin}%</span>
                    </label>
                    <input 
                      type="range"
                      min="1"
                      max={Math.max(1, Math.floor(100 - contextCalc.totalPlatformFeePercent - 1))}
                      value={targetMargin}
                      onChange={e => setTargetMargin(Number(e.target.value))}
                      className="w-full mt-2 accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-indigo-400 mt-1">
                      <span>1%</span>
                      <span>Maks</span>
                    </div>
                    <p className="text-xs text-indigo-600 mt-2">Menyesuaikan HPP dan Fee Platform untuk mencapai target margin.</p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="card space-y-5">
            <h3 className="text-sm font-bold border-b pb-2">Kondisi {platform.name}</h3>
            
            <div className="input-group">
              <label className="label-sm">Tingkat Seller</label>
              <div className="flex flex-wrap gap-2">
                {platform.tiers.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTierId(t.id)}
                    className={cn(
                      "px-3 py-1 text-xs font-medium rounded-full border transition-colors",
                      activeTierId === t.id 
                        ? cn(platform.bgColor, platform.color, "border-current bg-opacity-20") 
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label className="label-sm">Kategori Produk</label>
              <select
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                className="input-field bg-slate-50 appearance-none"
              >
                {platform.tiers[0].adminFeeOptions.map(opt => (
                  <option key={opt.category} value={opt.category}>{opt.label} (~{opt.fee}%)</option>
                ))}
              </select>
            </div>

            {platform.programs.length > 0 && (
              <div className="input-group">
                <label className="label-sm">Program Berbayar</label>
                <div className="space-y-2">
                  {platform.programs.map(prog => (
                    <label key={prog.id} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={activePrograms.includes(prog.id)}
                        onChange={() => toggleProgram(prog.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                      />
                      {prog.name} (+{prog.fee}%)
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Output */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          <div className="card bg-slate-900 border-none text-white shadow-xl">
            <h2 className="text-sm font-bold mb-4 text-orange-400">Reverse Pricing Engine</h2>
            {targetMode === "nominal" ? (
              <p className="text-[11px] text-slate-400 mb-4">Ingin untung bersih {formatRp(calc.actualProfit)} per pcs?</p>
            ) : (
              <p className="text-[11px] text-slate-400 mb-4">Ingin mencapai margin profit {targetMargin}% ({formatRp(calc.actualProfit)} per pcs)?</p>
            )}
            <div className="bg-slate-800 p-4 rounded border border-slate-700 text-center">
              <span className="label-sm text-slate-400">Set Harga Etalase</span>
              <div className="value-display text-white text-3xl my-2">
                {formatRp(calc.requiredSellingPrice)}
              </div>
              <div className="text-[10px] text-green-400 font-bold">Target Profit Tercapai ✓</div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-sm font-bold mb-4 border-b pb-2">Pembuktian (Proof)</h2>
            <div className="p-2 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Harga Dibayar Pembeli</span>
                <span className="font-medium">{formatRp(calc.requiredSellingPrice)}</span>
              </div>
              <div className="flex justify-between text-sm border-b border-slate-100 pb-3">
                <span className="text-slate-500">Dipotong Admin ({calc.totalPlatformFeePercent.toFixed(1)}%)</span>
                <span className="text-red-500 font-medium">- {formatRp(calc.totalPlatformFeeRp)}</span>
              </div>
              <div className="flex justify-between text-sm pt-1">
                <span className="text-slate-500">Masuk ke Saldo Anda</span>
                <span className="font-semibold">{formatRp(calc.requiredNetRevenue)}</span>
              </div>
              <div className="flex justify-between text-sm border-b border-slate-100 pb-3">
                <span className="text-slate-500">Dipotong Modal HPP</span>
                <span className="text-slate-500">- {formatRp(typeof cogs === 'number' ? cogs : 0)}</span>
              </div>
              <div className="flex justify-between text-base pt-2">
                <span className="font-bold text-slate-800">Untung Bersih</span>
                <span className="font-black text-emerald-600">{formatRp(calc.actualProfit)}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
