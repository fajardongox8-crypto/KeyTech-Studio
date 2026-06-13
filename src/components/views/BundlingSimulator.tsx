import React, { useState } from "react";
import { formatRp, cn } from "../../lib/utils";
import { useSimulator } from "../../context/SimulatorContext";

export function BundlingSimulator() {
  const { sellingPrice, cogs, calc } = useSimulator();

  const [bundleQty, setBundleQty] = useState<number | "">(3);
  const [bundlePrice, setBundlePrice] = useState<number | "">(120000);
  const [bundlePackingCost, setBundlePackingCost] = useState<number | "">(2000);

  const parsedRetailPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
  const parsedRetailCogs = typeof cogs === "number" ? cogs : 0;
  const parsedBundleQty = typeof bundleQty === "number" ? bundleQty : 0;
  const parsedBundlePrice = typeof bundlePrice === "number" ? bundlePrice : 0;
  const parsedPacking = typeof bundlePackingCost === "number" ? bundlePackingCost : 0;

  // Utilize the exact same admin fee percentage set in the main simulator
  const adminFeePercent = calc.totalPlatformFeePercent / 100;

  // Eceran
  const retailProfit = parsedRetailPrice - parsedRetailCogs - (parsedRetailPrice * adminFeePercent);
  
  // Kalau orang beli eceran sebanyak bundleQty (misal beli 3 eceran)
  const retailProfitScenario = retailProfit * parsedBundleQty;

  // Bundle
  const totalBundleCogs = (parsedRetailCogs * parsedBundleQty) + parsedPacking;
  const bundleProfit = parsedBundlePrice - totalBundleCogs - (parsedBundlePrice * adminFeePercent);
  
  const discountGiven = (parsedRetailPrice * parsedBundleQty) - parsedBundlePrice;
  const isLoss = bundleProfit < 0;

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Simulator Strategi Bundling</h2>
        <p className="text-sm text-slate-500 mt-1">
          Bandingkan profit: Apakah membuat paket "Beli {parsedBundleQty || 'X'} Diskon Ekstra" masih aman untuk margin dasar? (Harga Ecer & HPP tersinkronisasi otomatis dengan pengaturan awal).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="card space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">Asumsi Eceran (Dari Simulator)</h3>
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-slate-500">Harga Ecer (Rp)</span>
              <span className="font-bold">{formatRp(parsedRetailPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-slate-500">HPP (Rp) per pcs</span>
              <span className="font-bold">{formatRp(parsedRetailCogs)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Biaya Platform / Admin (%)</span>
              <span className="font-bold text-red-600">{(adminFeePercent * 100).toFixed(1)}%</span>
            </div>
          </div>
          
          <div className="card space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">Skenario Bundling</h3>
            <div className="input-group">
              <label className="label-sm">Qty per Bundle</label>
              <input type="number" className="input-field" value={bundleQty} onChange={e => setBundleQty(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
            <div className="input-group">
              <label className="label-sm">Harga Jual Bundle (Rp)</label>
              <input type="number" className="input-field bg-purple-50 border-purple-200" value={bundlePrice} onChange={e => setBundlePrice(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
            <div className="input-group">
              <label className="label-sm">Biaya Ekstra Kotak/Packing (Rp)</label>
              <input type="number" className="input-field" value={bundlePackingCost} onChange={e => setBundlePackingCost(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
           {isLoss ? (
             <div className="card bg-red-100 border-red-300">
               <h3 className="font-bold text-red-900 mb-1">RUGI: Bundling terlalu murah!</h3>
               <p className="text-red-700 text-sm">Diskon bundle terlalu dalam hingga menabrak HPP. Anda rugi sebesar {formatRp(Math.abs(bundleProfit))} setiap menjual 1 paket.</p>
             </div>
           ) : bundleProfit < retailProfitScenario ? (
             <div className="card bg-orange-50 border-orange-200">
               <h3 className="font-bold text-orange-900 mb-1">Peringatan: Subsidi Margin (Trade-off)</h3>
               <p className="text-orange-800 text-sm">Anda mendiskon <strong>{formatRp(discountGiven)}</strong> kepada pembeli. Strategi ini bagus untuk meningkatkan omzet dan menghabiskan stok cepat, walau profit bersihnya lebih rendah dari jualan eceran satu per satu.</p>
             </div>
           ) : (
             <div className="card bg-green-50 border-green-200">
               <h3 className="font-bold text-green-900 mb-1">Aman & Sangat Menguntungkan</h3>
               <p className="text-green-800 text-sm">Harga bundling ini masih memberikan untung lebih besar / setara dengan jualan ecer. Gas tancap!</p>
             </div>
           )}

           <div className="card p-0 overflow-hidden">
             <div className="overflow-x-auto">
               <table className="w-full text-left text-sm">
                 <thead>
                   <tr className="border-b">
                     <th className="py-3 px-4 text-slate-500 font-semibold">Komparasi</th>
                     <th className="py-3 px-4 text-slate-500 font-semibold text-right">
                       <span className="block">Eceran</span>
                       <span className="text-xs font-normal text-slate-400">Terjual {parsedBundleQty} pcs</span>
                     </th>
                     <th className="py-3 px-4 text-slate-500 font-semibold text-right">
                       <span className="block">Bundling</span>
                       <span className="text-xs font-normal text-slate-400">{parsedBundleQty} dalam 1 paket</span>
                     </th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   <tr>
                     <td className="py-4 px-4 font-semibold text-slate-700">Omzet (Gross)</td>
                     <td className="py-4 px-4 text-right font-mono">{formatRp(parsedRetailPrice * parsedBundleQty)}</td>
                     <td className="py-4 px-4 text-right font-mono">{formatRp(parsedBundlePrice)}</td>
                   </tr>
                   <tr>
                     <td className="py-4 px-4 font-semibold text-slate-700">Total Modal (HPP + Kardus)</td>
                     <td className="py-4 px-4 text-right font-mono text-slate-500">- {formatRp(parsedRetailCogs * parsedBundleQty)}</td>
                     <td className="py-4 px-4 text-right font-mono text-slate-500">- {formatRp(totalBundleCogs)}</td>
                   </tr>
                   <tr className="bg-slate-50">
                     <td className="py-4 px-4 font-bold text-slate-800 uppercase text-xs">Total Profit Bersih</td>
                     <td className="py-4 px-4 text-right font-mono font-bold text-slate-700">{formatRp(retailProfitScenario)}</td>
                     <td className={cn("py-4 px-4 text-right font-mono font-bold", isLoss ? "text-red-600" : "text-emerald-700")}>{formatRp(bundleProfit)}</td>
                   </tr>
                 </tbody>
               </table>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
