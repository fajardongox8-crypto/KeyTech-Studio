import React, { useState } from "react";
import { X, Calculator } from "lucide-react";
import { formatRp } from "../../lib/utils";
import { PLATFORMS } from "../../data/platforms";
import { PlatformLogo } from "../ui/PlatformLogo";

interface QuickSimulatorModalProps {
  onClose: () => void;
}

export function QuickSimulatorModal({ onClose }: QuickSimulatorModalProps) {
  const [cogs, setCogs] = useState<number | "">("");
  const [marginPercent, setMarginPercent] = useState<number | "">(20);
  const [minThreshold, setMinThreshold] = useState<number | "">(15);

  const isBelowThreshold = typeof marginPercent === "number" && typeof minThreshold === "number" && marginPercent < minThreshold;

  // Simplified calculation assuming base fees per platform (taking average or specific tier)
  // Shopee Star: ~8% + 4% BO + 1.8% trf ~ 13.8%
  // Tokopedia PM Pro: ~6.5% + 4% BO + 1.8% trf ~ 12.3%
  // TikTok: 4.3% + 3% BO + 2% payment ~ 9.3%
  // Formula: Price = Cost / (1 - DesiredMargin% - PlatformFee%)
  
  const calculatePrice = (platformFeePercent: number) => {
    const cost = typeof cogs === "number" ? cogs : 0;
    const margin = typeof marginPercent === "number" ? marginPercent / 100 : 0.2;
    const fee = platformFeePercent / 100;
    
    const divisor = 1 - margin - fee;
    // Prevent divide by zero or negative
    if (divisor <= 0) return 0;
    
    return cost / divisor;
  };

  const shopeePrice = calculatePrice(13.8); // 8% admin, 4% BO, 1.8% trx
  const tokopediaPrice = calculatePrice(12.3); // 6.5% admin, 4% BO, 1.8% trx
  const tiktokPrice = calculatePrice(9.3); // 4.3% admin, 3% BO, 2% trx

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Calculator size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Quick Profit Simulator</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Modal Dasar / COGS
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">IDR</span>
                <input
                  type="number"
                  placeholder="0"
                  value={cogs}
                  onChange={(e) => setCogs(e.target.value ? Number(e.target.value) : "")}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-medium dark:text-slate-100 transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Target Margin
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="20"
                  value={marginPercent}
                  onChange={(e) => setMarginPercent(e.target.value ? Number(e.target.value) : "")}
                  className={`w-full pl-4 pr-10 py-3 border rounded-lg focus:ring-2 outline-none font-medium transition
                    ${isBelowThreshold 
                      ? "bg-red-50 border-red-300 focus:ring-red-500 focus:border-red-500 text-red-900 dark:bg-red-900/20 dark:border-red-700 dark:text-red-300"
                      : "bg-slate-50 border-slate-200 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
                    }`}
                />
                <span className={`absolute right-3 top-1/2 -translate-y-1/2 font-medium transition ${isBelowThreshold ? "text-red-500" : "text-slate-500"}`}>%</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Batas Aman Margin
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="15"
                  value={minThreshold}
                  onChange={(e) => setMinThreshold(e.target.value ? Number(e.target.value) : "")}
                  className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-medium dark:text-slate-100 transition"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">%</span>
              </div>
            </div>
          </div>

          {isBelowThreshold && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm font-medium flex items-center gap-2 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400 animate-in fade-in slide-in-from-top-2">
              ⚠️ Target margin berada di bawah batas aman yang Anda tentukan!
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Rekomendasi Harga Jual</h3>
            
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <PlatformLogo platform="Shopee" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Shopee</span>
              </div>
              <span className="text-lg font-black text-slate-800 dark:text-slate-100">{formatRp(shopeePrice)}</span>
            </div>
            
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-3 mt-3">
              <div className="flex items-center gap-2">
                <PlatformLogo platform="Tokopedia" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Tokopedia</span>
              </div>
              <span className="text-lg font-black text-slate-800 dark:text-slate-100">{formatRp(tokopediaPrice)}</span>
            </div>

            <div className="flex justify-between items-center pt-3">
              <div className="flex items-center gap-2">
                <PlatformLogo platform="TikTok" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">TikTok Shop</span>
              </div>
              <span className="text-lg font-black text-slate-800 dark:text-slate-100">{formatRp(tiktokPrice)}</span>
            </div>
            
            <p className="text-[10px] text-slate-400 mt-4 leading-relaxed">
              *Asumsi biaya platform tertinggi (Shopee Star/Pro, Tokopedia PM Pro, TikTok Regular) lengkap dengan gratis ongkir dan transaksi. Diskon promo atau layanan tambahan belum dihitung.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
