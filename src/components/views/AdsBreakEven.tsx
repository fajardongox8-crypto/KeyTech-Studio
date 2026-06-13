import React, { useState } from "react";
import { formatRp, cn } from "../../lib/utils";
import { useSimulator } from "../../context/SimulatorContext";

export function AdsBreakEven() {
  const { sellingPrice, cogs, calc } = useSimulator();
  
  const [roasSafetyMargin, setRoasSafetyMargin] = useState<number | "">(1.5);
  
  const parsedPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
  const parsedCogs = typeof cogs === "number" ? cogs : 0;
  const adminFeePercent = calc.totalPlatformFeePercent;
  const adminFeeRp = calc.totalPlatformFeeRp;
  
  // Profit per item after platform fee
  const profitMarginPerItem = parsedPrice - parsedCogs - adminFeeRp;
  
  // Break-even Cost Per Purchase = exact profit margin.
  // If ads cost == profit margin, profit is 0.
  const maxCpp = profitMarginPerItem > 0 ? profitMarginPerItem : 0;
  
  // Break-even ROAS = Harga / profit.
  // Example: Rp 100.000 / Rp 20.000 profit = ROAS 5.
  const beRoas = profitMarginPerItem > 0 ? (parsedPrice / profitMarginPerItem) : 0;
  const targetRoas = beRoas * (typeof roasSafetyMargin === "number" ? roasSafetyMargin : 1);
  const isLoss = profitMarginPerItem <= 0;

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Target Break-Even Meta/TikTok Ads</h2>
        <p className="text-sm text-slate-500 mt-1">
          Dapatkan limit angka Cost Per Purchase (CPP / CPA) dan minimal ROAS. Nilai harga dan margin disinkronisasi dari hasil Kalkulator Simulator. Jika Ads lewat dari target CPP ini, matikan kampanye agar tidak bakar uang!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="card space-y-4">
           <h3 className="text-sm font-bold border-b pb-2">Unit Ekonomi Pemasaran</h3>
           <div className="flex justify-between items-center text-sm border-b pb-2">
             <span className="text-slate-500">Harga Jual (AOV)</span>
             <span className="font-bold">{formatRp(parsedPrice)}</span>
           </div>
           <div className="flex justify-between items-center text-sm border-b pb-2">
             <span className="text-slate-500">HPP (Modal Bersih)</span>
             <span className="font-bold">{formatRp(parsedCogs)}</span>
           </div>
           <div className="flex justify-between items-center text-sm border-b pb-2">
             <span className="text-slate-500">Biaya Admin Platform ({adminFeePercent.toFixed(1)}%)</span>
             <span className="font-bold text-red-600">- {formatRp(adminFeeRp)}</span>
           </div>
           <div className="flex justify-between items-center text-sm font-bold border-b pb-2">
             <span className="text-slate-800">Cuan Kotor per Item (Max CPP)</span>
             <span className={isLoss ? "text-red-600" : "text-emerald-700"}>{formatRp(profitMarginPerItem)}</span>
           </div>
           
           <div className="input-group pt-4">
             <label className="label-sm font-bold text-slate-700">Safety Margin ROAS Target (Pengali)</label>
             <input type="number" className="input-field border-green-300" step="0.1" value={roasSafetyMargin} onChange={e => setRoasSafetyMargin(e.target.value === "" ? "" : Number(e.target.value))} />
             <p className="text-[10px] text-slate-400 mt-1">Misal 1.5x (Target ROAS akan dinaikkan 50% di atas break-even agar bisnis tetap dapat profit bersih dari iklan, bukan hanya sekedar impas).</p>
           </div>
         </div>

         <div className="flex flex-col gap-4">
           <div className={cn("card border-none p-6 text-center text-white h-full flex flex-col justify-center", isLoss ? "bg-red-800" : "bg-slate-900")}>
              <span className="uppercase text-[10px] tracking-widest text-pink-400 font-bold mb-2 block">MAX CPP / COST PER PURCHASE (Batas Maksimal Biaya Iklan Per Terjual)</span>
              <p className="text-4xl lg:text-5xl font-black tabular-nums text-white my-2">{formatRp(maxCpp)}</p>
              {isLoss ? (
                 <p className="text-xs text-red-200 mt-2 px-6 font-bold">
                   PROFIT ANDA MINUS. Iklan tidak dapat dijalankan karena setiap barang terjual Anda sudah rugi!
                 </p>
              ) : (
                 <p className="text-xs text-slate-400 mt-2 px-6">
                   Jika di Ads Dashboard Meta/TikTok biaya CPP <strong className="text-red-400">melebihi angka di atas</strong>, IKLAN SEDANG RUGI (BONCOS)! Matikan Iklannya!
                 </p>
              )}
           </div>
           
           <div className="grid grid-cols-2 gap-4">
             <div className={cn("card p-4 border", isLoss ? "bg-red-50 border-red-200" : "bg-slate-50")}>
                <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Mati Lampu (Break-Even ROAS)</span>
                <span className={cn("font-mono font-bold text-xl", isLoss ? "text-red-700" : "text-slate-800")}>{beRoas > 0 ? `${beRoas.toFixed(2)}x` : 'N/A'}</span>
             </div>
             <div className={cn("card p-4 border", isLoss ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200")}>
                <span className="block text-[10px] uppercase font-bold text-green-800 mb-1">Target ROAS Cuan (Aman)</span>
                <span className={cn("font-mono font-bold text-xl", isLoss ? "text-red-700" : "text-green-700")}>{targetRoas > 0 ? `${targetRoas.toFixed(2)}x` : 'N/A'}</span>
             </div>
           </div>
         </div>
      </div>
    </div>
  );
}
