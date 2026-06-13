import React, { useState, useMemo } from "react";
import { formatRp, cn } from "../../lib/utils";
import { Video, Users, Flame, Target } from "lucide-react";
import { useSimulator } from "../../context/SimulatorContext";

export function LiveAffiliate() {
  const { sellingPrice, cogs, calc } = useSimulator();

  // Affiliate
  const [affiliateCommPercent, setAffiliateCommPercent] = useState<number | "">(10);
  
  // Live Costs
  const [liveDurationHours, setLiveDurationHours] = useState<number | "">(2);
  const [liveCostPerHour, setLiveCostPerHour] = useState<number | "">(50000); // host fee
  const [boostAdsCost, setBoostAdsCost] = useState<number | "">(100000); // boost ads
  const [sampleCost, setSampleCost] = useState<number | "">(150000); // giveaway/sample
  
  const sPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
  const pCogs = typeof cogs === "number" ? cogs : 0;
  
  const pFeeRate = calc.totalPlatformFeePercent / 100;
  const aCommRate = typeof affiliateCommPercent === "number" ? affiliateCommPercent / 100 : 0;
  const hours = typeof liveDurationHours === "number" ? liveDurationHours : 0;
  const costPerHour = typeof liveCostPerHour === "number" ? liveCostPerHour : 0;
  const adsCost = typeof boostAdsCost === "number" ? boostAdsCost : 0;
  const smplCost = typeof sampleCost === "number" ? sampleCost : 0;

  // 1. Calculate Unit Economics (Profit per item before live fixed costs)
  const platFeeRp = sPrice * pFeeRate;
  const affCommRp = sPrice * aCommRate;
  const itemNetRevenue = sPrice - platFeeRp - affCommRp;
  const itemGrossProfit = itemNetRevenue - pCogs; // Margin cuan per produk

  // 2. Calculate Total Fixed Costs for the Live Session
  const hostFeeTotal = hours * costPerHour;
  const totalLiveFixedCost = hostFeeTotal + adsCost + smplCost;

  // 3. Break-Even Point (BEP) Quantity
  // How many items must be sold so that (itemGrossProfit * QTY) = totalLiveFixedCost
  const bepQtyRaw = itemGrossProfit > 0 ? totalLiveFixedCost / itemGrossProfit : 0;
  const bepQty = Math.ceil(bepQtyRaw);
  const isLossPerItem = itemGrossProfit <= 0;

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Target Penjualan Live Streaming</h2>
        <p className="text-sm text-slate-500 mt-1">
          Hitung target titik impas (Break-Even Point). Ketahui secara presisi berapa jumlah barang yang minimal harus laku saat Live agar sukses menutupi biaya Host, Ads, dan Giveaway. (Harga & Modal disinkronkan dari Simulator).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Inputs */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          <div className="card space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">Asumsi Penjualan Produk</h3>
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-slate-500">Harga Jual per pcs</span>
              <span className="font-bold">{formatRp(sPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-slate-500">HPP / Modal per pcs</span>
              <span className="font-bold">{formatRp(pCogs)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Potongan Platform ({calc.totalPlatformFeePercent}%)</span>
              <span className="font-bold text-red-600">- {formatRp(platFeeRp)}</span>
            </div>
          </div>

          <div className="card border-pink-200 bg-pink-50 space-y-4">
            <h3 className="text-sm font-bold border-b border-pink-200 pb-2 text-pink-800 flex items-center gap-2">
              <Users size={16} />
              Setelan Komisi Host/Affiliator
            </h3>
            <div className="input-group">
              <label className="label-sm text-pink-600">Komisi Affiliator (%)</label>
              <input type="number" value={affiliateCommPercent} onChange={e => setAffiliateCommPercent(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-pink-200" />
            </div>
          </div>

          <div className="card border-orange-200 bg-orange-50 space-y-4">
            <h3 className="text-sm font-bold border-b border-orange-200 pb-2 text-orange-800 flex items-center gap-2">
              <Video size={16} />
              Biaya Modal Sesi Live (Fixed Costs)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="input-group">
                <label className="label-sm text-orange-700">Durasi Live (Jam)</label>
                <input type="number" value={liveDurationHours} onChange={e => setLiveDurationHours(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-orange-200" />
              </div>
              <div className="input-group">
                <label className="label-sm text-orange-700">Gaji Host/Jam (Rp)</label>
                <input type="number" value={liveCostPerHour} onChange={e => setLiveCostPerHour(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-orange-200" />
              </div>
            </div>
            <div className="input-group">
              <label className="label-sm text-orange-700">Biaya Boost Ads (Rp)</label>
              <input type="number" value={boostAdsCost} onChange={e => setBoostAdsCost(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-orange-200" placeholder="Misal: Rp 100.000" />
            </div>
            <div className="input-group">
              <label className="label-sm text-orange-700">Modal Barang Giveaway / Sampel (Rp)</label>
              <input type="number" value={sampleCost} onChange={e => setSampleCost(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-orange-200" placeholder="Total harga produk giveaway" />
            </div>
          </div>

        </div>

        {/* Output */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          <div className={cn("card border flex flex-col items-center justify-center text-center p-8", isLossPerItem ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200")}>
             <Target className={isLossPerItem ? "text-red-500 mb-2" : "text-emerald-500 mb-2"} size={48} />
             <span className={cn("uppercase text-xs font-bold tracking-widest mb-1", isLossPerItem ? "text-red-800" : "text-emerald-800")}>
               Target Impas (BEP) Live Streaming
             </span>
             {isLossPerItem ? (
               <div className="mt-4 text-red-700 max-w-sm">
                 <p className="text-xl font-bold mb-2">Mustahil Balik Modal!</p>
                 <p className="text-sm">Profit per item Anda negatif ({formatRp(itemGrossProfit)}). Setiap barang yang terjual malah menambah kerugian. Segera turunkan afiliasi atau naikkan harga jual.</p>
               </div>
             ) : (
               <>
                 <h2 className={cn("text-6xl font-black tabular-nums my-4", "text-emerald-600")}>
                   {bepQty} <span className="text-lg font-bold text-emerald-800">pcs</span>
                 </h2>
                 <p className="text-sm text-emerald-800 max-w-sm mt-2">
                   Host harus berhasil menjual minimal <strong className="font-black text-lg">{bepQty}</strong> pcs selama {hours} jam live. Jika terjual lebih dari ini, sisa omzetnya adalah <strong className="text-emerald-900">100% PROFIT BERSIH</strong>.
                 </p>
               </>
             )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card space-y-4">
               <h3 className="text-sm font-bold border-b pb-2">Unit Profit (Per 1 Pcs)</h3>
               <div className="flex justify-between text-sm text-slate-600">
                 <span>Gross Item Margin</span>
                 <span className="font-bold text-slate-800">{formatRp(sPrice - pCogs - platFeeRp)}</span>
               </div>
               <div className="flex justify-between text-sm text-pink-600">
                 <span>- Komisi Affiliator</span>
                 <span className="font-bold">- {formatRp(affCommRp)}</span>
               </div>
               <div className="flex justify-between text-sm font-bold text-slate-800 border-t pt-2">
                 <span>Net Profit (Utk Bayar Live)</span>
                 <span className={isLossPerItem ? "text-red-600" : "text-emerald-600"}>{formatRp(itemGrossProfit)}</span>
               </div>
            </div>

            <div className="card space-y-4">
               <h3 className="text-sm font-bold border-b pb-2">Total Beban Live (Argo Mengalir)</h3>
               <div className="flex justify-between text-sm text-slate-600">
                 <span>Gaji Host ({hours} Jam)</span>
                 <span className="font-bold text-slate-800">{formatRp(hostFeeTotal)}</span>
               </div>
               <div className="flex justify-between text-sm text-slate-600">
                 <span>Boost Ads</span>
                 <span className="font-bold text-slate-800">{formatRp(adsCost)}</span>
               </div>
               <div className="flex justify-between text-sm text-slate-600">
                 <span>Giveaway / Sampel</span>
                 <span className="font-bold text-slate-800">{formatRp(smplCost)}</span>
               </div>
               <div className="flex justify-between text-sm font-bold text-orange-800 border-t pt-2">
                 <span>Total yang Harus Ditutup</span>
                 <span>{formatRp(totalLiveFixedCost)}</span>
               </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

