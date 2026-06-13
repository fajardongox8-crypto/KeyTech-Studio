import React, { useState } from "react";
import { formatRp, cn } from "../../lib/utils";
import { useSimulator } from "../../context/SimulatorContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download } from "lucide-react";
import { toast } from "sonner";

export function MonthlyPnL() {
  const { sellingPrice, cogs, calc, saveSimulation } = useSimulator();
  
  const [totalOrders, setTotalOrders] = useState<number | "">(1000);
  
  const [salaryFix, setSalaryFix] = useState<number | "">(5000000);
  const [rentFix, setRentFix] = useState<number | "">(2000000);
  const [otherFix, setOtherFix] = useState<number | "">(1000000);

  const parsedTotalOrders = typeof totalOrders === "number" ? totalOrders : 0;
  const parsedSalaryFix = typeof salaryFix === "number" ? salaryFix : 0;
  const parsedRentFix = typeof rentFix === "number" ? rentFix : 0;
  const parsedOtherFix = typeof otherFix === "number" ? otherFix : 0;

  // Derive data from simulator context
  const parsedAov = typeof sellingPrice === "number" ? sellingPrice : 0;
  const itemCogs = typeof cogs === "number" ? cogs : 0;

  const totalOmzet = parsedTotalOrders * parsedAov;
  const totalCogs = parsedTotalOrders * itemCogs;
  
  // Wait, calc has finalCustomerPrice and totalPlatformFeeRp per item
  const totalCustomerPaid = parsedTotalOrders * calc.finalCustomerPrice;
  const totalPlatformFees = parsedTotalOrders * calc.totalPlatformFeeRp;
  
  // Total discounts borne by seller
  const totalDiscounts = parsedTotalOrders * (parsedAov - calc.finalCustomerPrice);

  const grossProfit = totalCustomerPaid - totalPlatformFees - totalCogs;

  const totalFixedCosts = parsedSalaryFix + parsedRentFix + parsedOtherFix;
  const netProfit = grossProfit - totalFixedCosts;
  
  // Margin based on total Omzet (Harga Awal) so it aligns with normal conventions, or CustomerPaid
  const netProfitMargin = totalOmzet > 0 ? (netProfit / totalOmzet) * 100 : 0;
  const isHealthy = netProfitMargin >= 10;
  const isLosing = netProfit < 0;
  const isUnrealisticFixedCost = totalOmzet > 0 && totalFixedCosts >= totalOmzet * 0.5;

  const handleSaveSimulation = () => {
    saveSimulation({
      id: Date.now().toString(),
      name: `Simulasi Laporan (${new Date().toLocaleDateString('id-ID')})`,
      timestamp: new Date().toISOString(),
      totalOmzet,
      netProfit,
      marginPercent: netProfitMargin
    });
    toast.success("Simulasi berhasil disimpan!");
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      
      doc.setFontSize(16);
      doc.text('Laporan Laba Rugi Bulanan (P&L)', 14, 20);
      
      doc.setFontSize(10);
      doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 28);
      
      const tableData = [
        ['Total Omzet (Kotor)', formatRp(totalOmzet)],
        ['(-) Subsidi Promo Diskon Toko', `- ${formatRp(totalDiscounts)}`],
        ['(-) HPP / Modal Barang', `- ${formatRp(totalCogs)}`],
        [`(-) Tagihan Platform (${calc.totalPlatformFeePercent}%)`, `- ${formatRp(totalPlatformFees)}`],
        ['Profit Kotor (Gross Margin)', formatRp(grossProfit)],
        ['(-) Total Biaya Operasional', `- ${formatRp(totalFixedCosts)}`],
        ['Net Profit', formatRp(netProfit)],
        ['Margin Bersih', `${netProfitMargin.toFixed(1)}%`]
      ];

      autoTable(doc, {
        startY: 36,
        head: [['Keterangan', 'Nilai']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [51, 65, 85] },
      });

      doc.save('Laporan_PnL_Bulanan.pdf');
      toast.success('Laporan PDF P&L berhasil diunduh!');
    } catch (e) {
      console.error(e);
      toast.error('Gagal membuat laporan PDF.');
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Keterangan', 'Nilai'],
      ['Total Omzet (Kotor)', totalOmzet.toString()],
      ['Subsidi Promo Diskon Toko', `-${totalDiscounts.toString()}`],
      ['HPP / Modal Barang', `-${totalCogs.toString()}`],
      [`Tagihan Platform (${calc.totalPlatformFeePercent}%)`, `-${totalPlatformFees.toString()}`],
      ['Profit Kotor (Gross Margin)', grossProfit.toString()],
      ['Total Biaya Operasional', `-${totalFixedCosts.toString()}`],
      ['Net Profit', netProfit.toString()],
      ['Margin Bersih (%)', netProfitMargin.toFixed(1)]
    ];
    
    const csvContent = rows.map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Laporan_PnL_Bulanan.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Laporan CSV P&L berhasil diunduh!');
  };

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Laporan Laba Rugi Bulanan (P&L)</h2>
        <p className="text-sm text-slate-500 mt-1">
          Hitung uang riil yang masuk kantong setelah dikurangi semua modal, admin, dan biaya tetap bulanan (gaji, sewa, internet). Data omzet, diskon, dan persentase biaya layanan otomatis disinkronkan dari Kalkulator Profitabilitas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="card space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">Asumsi Volume (Berdasarkan Simulator)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="input-group col-span-2">
                <label className="label-sm">Total Terjual/Bulan</label>
                <input type="number" className="input-field" value={totalOrders} onChange={e => setTotalOrders(e.target.value === "" ? "" : Number(e.target.value))} />
              </div>
              <div className="card bg-slate-50 border border-slate-200 col-span-2 p-3 space-y-2">
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Harga Jual Normal (AOV)</span>
                    <span className="font-bold text-slate-800">{formatRp(parsedAov)}</span>
                 </div>
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Nilai HPP (Per Produk)</span>
                    <span className="font-bold text-slate-800">{formatRp(itemCogs)}</span>
                 </div>
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Total Potongan Biaya / Produk</span>
                    <span className="font-bold text-red-600">- {formatRp(calc.totalPlatformFeeRp)} ({calc.totalPlatformFeePercent}%)</span>
                 </div>
                 <p className="text-[10px] text-slate-400 mt-2">*Nilai di atas otomatis ditarik dari pengaturan kalkulator utama Anda.</p>
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">Biaya Operasional Tetap (Fixed Cost)</h3>
            <div className="space-y-4">
              <div className="input-group">
                <label className="label-sm">Gaji Tim (Admin, Packer)</label>
                <input type="number" className="input-field" value={salaryFix} onChange={e => setSalaryFix(e.target.value === "" ? "" : Number(e.target.value))} />
              </div>
              <div className="input-group">
                <label className="label-sm">Sewa Gudang / Operasional</label>
                <input type="number" className="input-field" value={rentFix} onChange={e => setRentFix(e.target.value === "" ? "" : Number(e.target.value))} />
              </div>
              <div className="input-group">
                <label className="label-sm">Lainnya (Internet, Listrik, Bensin)</label>
                <input type="number" className="input-field" value={otherFix} onChange={e => setOtherFix(e.target.value === "" ? "" : Number(e.target.value))} />
              </div>
              {isUnrealisticFixedCost && (
                <div className="p-3 bg-red-100 border border-red-200 text-red-800 text-xs rounded-md">
                  <span className="font-bold flex items-center gap-1 mb-1">
                    ⚠️ Peringatan (Tidak Realistis)
                  </span>
                  Biaya operasional bulanan Anda ({formatRp(totalFixedCosts)}) mencapai {Math.min(1000, (totalFixedCosts / totalOmzet * 100)).toFixed(1)}% dari total omzet. Pastikan Anda tidak salah memasukkan angka gaji atau sewa gudang (misal kelebihan nol).
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className={cn("card border border-solid p-6", isLosing ? "bg-red-50 border-red-200" : isHealthy ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200")}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-sm font-bold mb-1">Status Keuangan: {isLosing ? "Berdarah (Rugi)" : isHealthy ? "Sehat (Cuan Maksimal)" : "Pas-pasan"}</h3>
                <p className={cn("text-xs max-w-sm", isLosing ? "text-red-600" : isHealthy ? "text-green-600" : "text-orange-600")}>
                  {isLosing ? "Bisnis Anda sedang rugi, kurangi fixed cost, matikan iklan, atau segera naikkan margin barang." : isHealthy ? "Bisnis sangat sehat dengan profit margin di atas 10% (Standar Riteler yang Baik)." : "Profit bersih di bawah 10%, sangat rawan rugi jika ada retur pesanan (RTS)."}
                </p>
              </div>
              <div className={cn("px-3 py-1 rounded text-xs font-bold", isLosing ? "bg-red-200 text-red-800" : "bg-white text-slate-800")}>
                {netProfitMargin.toFixed(1)}% Margin Bersih
              </div>
            </div>

            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total Omzet (Kotor)</span>
                <span>{formatRp(totalOmzet)}</span>
              </div>
              
              {totalDiscounts > 0 && (
                <div className="flex justify-between text-amber-600">
                  <span>(-) Subsidi Promo Diskon Toko</span>
                  <span>- {formatRp(totalDiscounts)}</span>
                </div>
              )}
              
              <div className="flex justify-between text-red-500">
                <span>(-) HPP / Modal Barang Keseluruhan</span>
                <span>- {formatRp(totalCogs)}</span>
              </div>
              <div className="flex justify-between text-red-500 pb-2 border-b border-slate-200">
                <span>(-) Total Tagihan Layanan Platform ({calc.totalPlatformFeePercent}%)</span>
                <span>- {formatRp(totalPlatformFees)}</span>
              </div>
              <div className="flex justify-between text-slate-700 font-bold">
                <span>Profit Kotor (Gross Margin)</span>
                <span>{formatRp(grossProfit)}</span>
              </div>

              <div className="flex justify-between text-red-600 pb-2 border-b border-slate-200 mt-2">
                <span>(-) Total Biaya Operasional (Fixed)</span>
                <span>- {formatRp(totalFixedCosts)}</span>
              </div>

              <div className="flex items-center justify-between mt-4">
                <span className="font-sans font-bold text-slate-800">Net Profit (Uang Bawa Pulang)</span>
                <span className={cn("text-2xl font-black", isLosing ? "text-red-600" : "text-emerald-600")}>
                  {formatRp(netProfit)}
                </span>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200 space-y-3">
                <button
                  onClick={handleSaveSimulation}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  Simpan Hasil Simulasi ke Laporan Kinerja
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleExportCSV}
                    className="flex justify-center items-center gap-2 px-3 py-2 bg-green-700 text-white text-sm font-semibold rounded-lg hover:bg-green-600 transition"
                  >
                    <Download size={16} />
                    Ekspor CSV
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="flex justify-center items-center gap-2 px-3 py-2 bg-slate-600 text-white text-sm font-semibold rounded-lg hover:bg-slate-500 transition"
                  >
                    <Download size={16} />
                    Cetak PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
