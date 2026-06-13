import React, { useState } from "react";
import { formatRp, cn } from "../../lib/utils";
import { useSimulator } from "../../context/SimulatorContext";

export function DeadStockLiquidator() {
  const { sellingPrice, cogs, calc } = useSimulator();
  
  const [stock, setStock] = useState<number | "">(500);
  const [recoveryTargetPercent, setRecoveryTargetPercent] = useState<number | "">(80); // 80% modal kembali
  
  const parsedStock = typeof stock === "number" ? stock : 0;
  const parsedCogs = typeof cogs === "number" ? cogs : 0;
  const parsedCurrentPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
  const parsedRecovery = typeof recoveryTargetPercent === "number" ? recoveryTargetPercent : 0;

  const totalCapitalLocked = parsedStock * parsedCogs;
  
  // To recover x% of COGS after syncing platform fee
  // (Price * (1 - PlatformFee)) = COGS * (recovery / 100)
  // Price = (COGS * (recovery / 100)) / (1 - PlatformFee)
  
  const adminMultiplier = 1 - (calc.totalPlatformFeePercent / 100);
  const minimalPrice = adminMultiplier > 0 ? (parsedCogs * (parsedRecovery / 100)) / adminMultiplier : 0;
  
  const predictedRecoveryCash = minimalPrice * adminMultiplier * parsedStock;
  const discountPercent = parsedCurrentPrice > 0 ? ((parsedCurrentPrice - minimalPrice) / parsedCurrentPrice) * 100 : 0;

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Dead Stock Liquidator (Cuci Gudang)</h2>
        <p className="text-sm text-slate-500 mt-1">
          Ubah stok mati (dead stock) kembali menjadi uang tunai (cashflow). Hitung batas harga banting (clearance sale) tergila tanpa membakar semua modal. Cost disinkronkan dari Simulator.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card space-y-4">
          
          <div className="flex justify-between items-center text-sm border-b pb-2">
            <span className="text-slate-500">HPP Awal (Rp/pcs)</span>
            <span className="font-bold">{formatRp(parsedCogs)}</span>
          </div>
          <div className="flex justify-between items-center text-sm border-b pb-2">
            <span className="text-slate-500">Harga Normal (Rp)</span>
            <span className="font-bold line-through text-slate-400">{formatRp(parsedCurrentPrice)}</span>
          </div>

          <div className="input-group mt-4">
            <label className="label-sm">Sisa Stok Mati (pcs)</label>
            <input type="number" className="input-field bg-slate-50" value={stock} onChange={e => setStock(e.target.value === "" ? "" : Number(e.target.value))} />
          </div>
          
          <div className="input-group">
            <label className="label-sm text-orange-700 font-bold">Target Penyelamatan Modal (%)</label>
            <input type="number" className="input-field border-orange-300" max="100" value={recoveryTargetPercent} onChange={e => setRecoveryTargetPercent(e.target.value === "" ? "" : Number(e.target.value))} />
            <p className="text-[10px] text-slate-500 mt-1">100% = Modal Balik Utuh. 80% = Rela rugi modal 20% demi cash cepat.</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card bg-slate-900 text-white shadow-xl h-full flex flex-col justify-center text-center p-8 border border-slate-700">
             <h3 className="text-slate-400 text-sm font-bold tracking-wider uppercase mb-4">Harga Obral (Clearance)</h3>
             <span className="text-4xl lg:text-5xl font-black text-yellow-400 tabular-nums">
               {formatRp(minimalPrice)}
             </span>
             <p className="mt-4 text-slate-300 font-bold mb-1">
               Diskon Gila: {discountPercent.toFixed(1)}% OFF!
             </p>
             <p className="text-xs text-slate-500">Dari harga lama {formatRp(parsedCurrentPrice)}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="card p-4 border bg-red-50 border-red-200">
               <span className="block text-[10px] uppercase font-bold text-red-800 mb-1">Modal Membeku</span>
               <span className="font-mono font-bold text-red-900">{formatRp(totalCapitalLocked)}</span>
             </div>
             <div className="card p-4 border bg-green-50 border-green-200">
               <span className="block text-[10px] uppercase font-bold text-green-800 mb-1">Estimasi Cash Kembali</span>
               <span className="font-mono font-bold text-green-700">{formatRp(predictedRecoveryCash)}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
