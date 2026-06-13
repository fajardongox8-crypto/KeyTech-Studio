import React, { useState } from "react";
import { formatRp, cn } from "../../lib/utils";
import { useSimulator } from "../../context/SimulatorContext";

export function CampaignROI() {
  const { sellingPrice, cogs, calc } = useSimulator();
  
  const [campaignPrice, setCampaignPrice] = useState<number | "">(85000);
  const [campaignFee, setCampaignFee] = useState<number | "">(1500000); // slot fee
  const [estimatedSales, setEstimatedSales] = useState<number | "">(200);

  const parsedNormalPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
  const parsedCogs = typeof cogs === "number" ? cogs : 0;
  const parsedCampaignPrice = typeof campaignPrice === "number" ? campaignPrice : 0;
  const parsedCampaignFee = typeof campaignFee === "number" ? campaignFee : 0;
  const parsedEstimatedSales = typeof estimatedSales === "number" ? estimatedSales : 0;

  // Utilize the platform fee synced from context
  const adminFeePercent = calc.totalPlatformFeePercent / 100;

  const normalProfitPerItem = parsedNormalPrice - parsedCogs - (parsedNormalPrice * adminFeePercent);
  const normalTotalProfit = normalProfitPerItem * parsedEstimatedSales;

  const campaignProfitPerItem = parsedCampaignPrice - parsedCogs - (parsedCampaignPrice * adminFeePercent);
  const campaignTotalGrossProfit = campaignProfitPerItem * parsedEstimatedSales;
  const campaignNetProfit = campaignTotalGrossProfit - parsedCampaignFee;

  const difference = campaignNetProfit - normalTotalProfit;
  const isBoncos = campaignNetProfit < 0;
  const isWorthIt = difference > 0;

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Evaluasi ROI Flash Sale & Campaign</h2>
        <p className="text-sm text-slate-500 mt-1">
          Simulasikan keuntungan bersih antara jualan normal vs ikut Flash Sale berbayar dengan harga diskon. Disinkronkan dengan Platform aktif.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h3 className="text-sm font-bold border-b pb-2">Informasi Produk & Campaign</h3>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="col-span-2 flex flex-col gap-2 mb-2 p-3 bg-slate-50 border border-slate-200 rounded">
                <div className="flex justify-between items-center text-xs">
                   <span className="text-slate-500">Harga Normal (AOV)</span>
                   <span className="font-bold text-slate-800">{formatRp(parsedNormalPrice)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                   <span className="text-slate-500">HPP / Modal</span>
                   <span className="font-bold text-slate-800">{formatRp(parsedCogs)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                   <span className="text-slate-500">Biaya Platform / Admin</span>
                   <span className="font-bold text-red-600">{calc.totalPlatformFeePercent.toFixed(1)}%</span>
                </div>
             </div>

            <div className="input-group">
              <label className="label-sm">Biaya Daftar Mega Campaign/Slot (Rp)</label>
              <input type="number" className="input-field border-orange-300 bg-orange-50" value={campaignFee} onChange={e => setCampaignFee(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
            <div className="input-group">
              <label className="label-sm">Harga Syarat Diskon Campaign (Rp)</label>
              <input type="number" className="input-field border-blue-300 bg-blue-50" value={campaignPrice} onChange={e => setCampaignPrice(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
            <div className="input-group col-span-2">
              <label className="label-sm">Estimasi Terjual Selama Campaign (pcs)</label>
              <input type="number" className="input-field" value={estimatedSales} onChange={e => setEstimatedSales(e.target.value === "" ? "" : Number(e.target.value))} />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            *Asumsi menggunakan data layanan platform yang dipilih dari Kalkulator. Simulasi ini membandingkan net profit saat harga dibongkar turun.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="card bg-slate-50 border-slate-200 p-4">
              <p className="text-xs text-slate-500 font-bold mb-1">Jika Jual Harga Normal</p>
              <p className="font-mono text-lg font-bold text-slate-700">{formatRp(normalTotalProfit)}</p>
              <p className="text-[10px] text-slate-500 mt-2">Profit per pcs: {formatRp(normalProfitPerItem)}</p>
            </div>
            <div className={cn("card border p-4", isBoncos ? "bg-red-50 border-red-200" : "bg-blue-50 border-blue-200")}>
               <p className="text-xs text-slate-500 font-bold mb-1">Jika Ikut Flash Sale</p>
               <p className={cn("font-mono text-lg font-black", isBoncos ? "text-red-600" : "text-blue-700")}>{formatRp(campaignNetProfit)}</p>
               <p className="text-[10px] text-slate-500 mt-2">Profit per pcs: {formatRp(campaignProfitPerItem)} (sblm biaya slot)</p>
            </div>
          </div>

          <div className={cn("card p-6 border", isBoncos ? "bg-red-100 border-red-300" : isWorthIt ? "bg-green-100 border-green-300" : "bg-orange-100 border-orange-300")}>
            <h3 className="font-bold text-sm mb-2 text-slate-800">
              Kesimpulan Campaign
            </h3>
            {isBoncos ? (
              <p className="text-red-800 text-sm font-medium">Jangan diikuti! Mega Campaign malah bikin boncos sebesar {formatRp(Math.abs(campaignNetProfit))}. Margin terlalu tipis untuk menutup biaya slot.</p>
            ) : isWorthIt ? (
              <p className="text-green-800 text-sm font-medium">Lanjutkan! Campaign ini sangat menguntungkan. Anda akan mendapat profit ekstra {formatRp(difference)} dibanding hari biasa.</p>
            ) : (
              <p className="text-orange-800 text-sm font-medium">Kurang bagus. Anda terjual banyak tapi capek packing ("jual keringat"), karena profitnya lebih kecil {formatRp(Math.abs(difference))} dibanding jual santai harga normal.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
