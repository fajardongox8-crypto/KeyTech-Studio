import React, { useState } from "react";
import { cn } from "../../lib/utils";
import { AlertTriangle } from "lucide-react";

export function RestockAlarm() {
  const [salesPerDay, setSalesPerDay] = useState<number | "">(50);
  const [stock, setStock] = useState<number | "">(400);
  const [leadTime, setLeadTime] = useState<number | "">(5); // waktu produksi
  const [shippingTime, setShippingTime] = useState<number | "">(2); // waktu kirim
  const [safetyStockDays, setSafetyStockDays] = useState<number | "">(3); // cadangan
  
  const parsedSales = typeof salesPerDay === "number" ? salesPerDay : 0;
  const parsedStock = typeof stock === "number" ? stock : 0;
  const parsedLead = typeof leadTime === "number" ? leadTime : 0;
  const parsedShip = typeof shippingTime === "number" ? shippingTime : 0;
  const parsedSafety = typeof safetyStockDays === "number" ? safetyStockDays : 0;

  const totalRestockDaysRequired = parsedLead + parsedShip + parsedSafety;
  const daysLeft = parsedSales > 0 ? (parsedStock / parsedSales) : 0;
  
  const daysUntilOrder = daysLeft - totalRestockDaysRequired;
  
  const isUrgent = daysUntilOrder <= 0;
  const isWarning = daysUntilOrder > 0 && daysUntilOrder <= 3;

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Alarm Restock Gudang</h2>
        <p className="text-sm text-slate-500 mt-1">
          Forecasting inventaris cerdas. Jangan sampai algoritma toko mati hanya karena kehabisan stok barang jagoan (winning product).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="card space-y-4">
           <h3 className="text-sm font-bold border-b pb-2">Forecasting Data</h3>
           <div className="grid grid-cols-2 gap-4">
             <div className="input-group">
               <label className="label-sm">Rata-rata Terjual (pcs/hari)</label>
               <input type="number" className="input-field bg-blue-50" value={salesPerDay} onChange={e => setSalesPerDay(e.target.value === "" ? "" : Number(e.target.value))} />
             </div>
             <div className="input-group">
               <label className="label-sm">Sisa Stok Fisik (pcs)</label>
               <input type="number" className="input-field bg-slate-50" value={stock} onChange={e => setStock(e.target.value === "" ? "" : Number(e.target.value))} />
             </div>
           </div>
           
           <h3 className="text-sm font-bold border-b pb-2 mt-4 pt-2">Waktu Pemenuhan (Lead Time)</h3>
           <div className="grid grid-cols-3 gap-3">
             <div className="input-group">
               <label className="label-sm text-[10px]">Produksi PB/PO (Hari)</label>
               <input type="number" className="input-field" value={leadTime} onChange={e => setLeadTime(e.target.value === "" ? "" : Number(e.target.value))} />
             </div>
             <div className="input-group">
               <label className="label-sm text-[10px]">Lama Kirim (Hari)</label>
               <input type="number" className="input-field" value={shippingTime} onChange={e => setShippingTime(e.target.value === "" ? "" : Number(e.target.value))} />
             </div>
             <div className="input-group">
               <label className="label-sm text-[10px]">Buffer/Aman (Hari)</label>
               <input type="number" className="input-field" value={safetyStockDays} onChange={e => setSafetyStockDays(e.target.value === "" ? "" : Number(e.target.value))} />
             </div>
           </div>
         </div>

         <div className="flex flex-col gap-4">
           <div className={cn("card relative p-8 h-full flex flex-col justify-center items-center text-center", isUrgent ? "bg-red-600 text-white" : isWarning ? "bg-orange-500 text-white" : "bg-emerald-500 text-white")}>
              {isUrgent && <AlertTriangle size={32} className="absolute top-4 right-4 opacity-50" />}
              <span className="uppercase text-xs font-bold tracking-widest bg-black/20 px-3 py-1 rounded-full mb-4">
                Tenggat Restock
              </span>
              <h2 className="text-3xl lg:text-4xl font-black mb-2 leading-tight">
                 {isUrgent ? "SEKARANG JUGA!" : `${Math.floor(daysUntilOrder)} HARI LAGI`}
              </h2>
              <p className="text-sm text-white/80 max-w-[80%] mx-auto mt-2">
                 {isUrgent ? "Stok kritis! Waktu produksi dan pengiriman pesanan Anda lebih lama daripada sisa cadangan yang ada di gudang." : isWarning ? "Jaga-jaga segera pesan barang ke supplier." : "Stok gudang masih sangat aman sentosa."}
              </p>
           </div>
           
           <div className="card p-4 grid grid-cols-2 gap-4 divide-x divide-slate-100">
              <div className="text-center">
                 <p className="text-[10px] text-slate-500 font-bold uppercase">Sisa Stok Mampu Bertahan</p>
                 <p className="text-2xl font-black text-slate-800 mt-1">{Math.floor(daysLeft)} <span className="text-sm font-normal text-slate-500">Hari</span></p>
              </div>
              <div className="text-center">
                 <p className="text-[10px] text-slate-500 font-bold uppercase">Waktu Supplier Sampai</p>
                 <p className="text-2xl font-black text-slate-800 mt-1">{totalRestockDaysRequired} <span className="text-sm font-normal text-slate-500">Hari</span></p>
              </div>
           </div>
         </div>
      </div>
    </div>
  );
}
