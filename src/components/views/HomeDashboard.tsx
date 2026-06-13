import React, { useState } from "react";
import { useSimulator } from "../../context/SimulatorContext";
import { formatRp, cn } from "../../lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { QuickSimulatorModal } from "./QuickSimulatorModal";
import { PlatformLogo } from "../ui/PlatformLogo";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";
import { 
  Calculator, 
  RefreshCcw, 
  CalendarDays, 
  Zap, 
  Video, 
  PackagePlus, 
  Trash2, 
  BellRing, 
  CreditCard, 
  Target,
  ArrowRight,
  Zap as QuickLight,
  LayoutGrid,
  MonitorSmartphone,
  Printer,
  HelpCircle,
  Download
} from "lucide-react";

const MOCK_PLATFORM_TRENDS = [
  { name: 'Jan', Shopee: 4000000, Tokopedia: 3400000, TikTok: 2400000 },
  { name: 'Feb', Shopee: 4500000, Tokopedia: 3900000, TikTok: 2900000 },
  { name: 'Mar', Shopee: 5100000, Tokopedia: 4200000, TikTok: 3800000 },
  { name: 'Apr', Shopee: 4800000, Tokopedia: 4500000, TikTok: 4200000 },
  { name: 'May', Shopee: 6000000, Tokopedia: 5100000, TikTok: 4900000 },
  { name: 'Jun', Shopee: 7500000, Tokopedia: 6000000, TikTok: 6800000 },
];

export function HomeDashboard({ onNavigate }: { onNavigate: (view: string) => void }) {
  const { savedSimulations, deleteSimulation } = useSimulator();
  const [showQuickSim, setShowQuickSim] = useState(false);
  const [compareMode, setCompareMode] = useState(true);
  const [focusedPlatform, setFocusedPlatform] = useState<"Shopee" | "Tokopedia" | "TikTok">("Shopee");

  const totalOmzet = savedSimulations.reduce((acc, curr) => acc + curr.totalOmzet, 0);
  const totalProfit = savedSimulations.reduce((acc, curr) => acc + curr.netProfit, 0);
  const avgMargin = totalOmzet > 0 ? (totalProfit / totalOmzet) * 100 : 0;
  
  const isHealthy = avgMargin >= 10;
  const isLosing = totalProfit < 0;

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      
      doc.setFontSize(16);
      doc.text('Laporan Ringkasan Kinerja (KeyTech Studio)', 14, 20);
      
      doc.setFontSize(10);
      doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 28);
      doc.text(`Total Omzet: ${formatRp(totalOmzet)}`, 14, 34);
      doc.text(`Total Profit Bersih: ${formatRp(totalProfit)}`, 14, 40);
      doc.text(`Rata-rata Margin: ${avgMargin.toFixed(1)}%`, 14, 46);

      if (savedSimulations.length > 0) {
        const tableData = savedSimulations.map(sim => [
          sim.name,
          new Date(sim.timestamp).toLocaleDateString('id-ID'),
          formatRp(sim.totalOmzet),
          formatRp(sim.netProfit),
          `${sim.marginPercent.toFixed(1)}%`
        ]);

        autoTable(doc, {
          startY: 54,
          head: [['Nama Simulasi', 'Tanggal', 'Omzet', 'Profit Bersih', 'Margin']],
          body: tableData,
          theme: 'grid',
          headStyles: { fillColor: [51, 65, 85] },
        });
      } else {
        doc.text('Belum ada simulasi tersimpan.', 14, 54);
      }

      doc.save('Ringkasan_KeyTechStudio.pdf');
      toast.success('Laporan PDF berhasil diunduh!');
    } catch (error) {
      console.error(error);
      toast.error('Gagal membuat laporan PDF.');
    }
  };

  const handleExportCSV = () => {
    let csvContent = 'Nama Simulasi,Tanggal,Omzet,Profit Bersih,Margin (%)\n';
    
    savedSimulations.forEach(sim => {
      csvContent += `"${sim.name}","${new Date(sim.timestamp).toLocaleDateString('id-ID')}",${sim.totalOmzet},${sim.netProfit},${sim.marginPercent.toFixed(1)}\n`;
    });
    
    csvContent += `\nTotal Keseluruhan,,"${totalOmzet}","${totalProfit}","${avgMargin.toFixed(1)}%"\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Ringkasan_KeyTechStudio.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Laporan CSV berhasil diunduh!');
  };

  const FEATURES = [
    { id: "simulator", title: "Kalkulator Profitabilitas", desc: "Hitung margin bersih per produk.", icon: Calculator, color: "text-blue-500", bg: "bg-blue-100" },
    { id: "reverse", title: "Auto-Pricing", desc: "Hitung harga jual dari target profit.", icon: RefreshCcw, color: "text-purple-500", bg: "bg-purple-100" },
    { id: "pnl", title: "P&L Bulanan", desc: "Laporan laba rugi bulanan operasional.", icon: CalendarDays, color: "text-emerald-500", bg: "bg-emerald-100" },
    { id: "ads", title: "Ads Break-Even", desc: "Batas CPA/CPP iklan per pesanan.", icon: Target, color: "text-rose-500", bg: "bg-rose-100" },
    { id: "payment", title: "Risiko Payment & COD", desc: "Cadangan dana gagal kirim RTS.", icon: CreditCard, color: "text-teal-500", bg: "bg-teal-100" },
    { id: "live", title: "Live Streaming Target", desc: "Hitung BEP penonton atau host.", icon: Video, color: "text-red-500", bg: "bg-red-100" },
    { id: "campaign", title: "Campaign & Flash Sale", desc: "Simulasi diskon acara khusus.", icon: Zap, color: "text-orange-500", bg: "bg-orange-100" },
    { id: "bundling", title: "Bundling & Grosir", desc: "Strategi harga paket.", icon: PackagePlus, color: "text-indigo-500", bg: "bg-indigo-100" },
    { id: "deadstock", title: "Dead Stock Liquidator", desc: "Selamatkan modal barang cuci gudang.", icon: Trash2, color: "text-pink-500", bg: "bg-pink-100" },
    { id: "restock", title: "Restock Alarm", desc: "Kapan harus produksi/belanja lagi.", icon: BellRing, color: "text-yellow-500", bg: "bg-yellow-100" },
  ];

  return (
    <div className="p-4 md:p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6 md:mb-8 flex flex-col xl:flex-row justify-between xl:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">KeyTech Studio Dashboard</h1>
          <p className="text-sm md:text-base text-slate-500 mt-2">Pusat kendali profitabilitas, analisis biaya operasional, dan perencanaan bisnis e-commerce Anda.</p>
        </div>
        <div className="flex flex-wrap gap-2 md:gap-3 print:hidden">
          <button 
            onClick={() => onNavigate("tutorial")}
            className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 px-3 py-2 rounded-lg font-bold shadow-sm transition text-sm md:text-base"
          >
            <HelpCircle size={18} />
            Panduan
          </button>
          
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-lg font-bold shadow-sm transition text-sm md:text-base"
          >
            <Download size={18} />
            PDF
          </button>
          
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-lg font-bold shadow-sm transition text-sm md:text-base"
          >
            <Download size={18} />
            CSV
          </button>

          <button 
            onClick={() => setShowQuickSim(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-bold shadow-sm transition text-sm md:text-base"
          >
            <QuickLight size={18} />
            Quick Sim
          </button>
        </div>
      </div>

      {/* Ringkasan Kinerja Bisnis */}
      <div className="rounded-xl p-4 md:p-6 mb-6 md:mb-8 border-none shadow-md bg-gradient-to-r from-slate-900 to-slate-800 text-white print:hidden">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h2 className="text-base md:text-lg font-bold flex items-center gap-2">
              Akumulasi Ringkasan Kinerja Bisnis
            </h2>
            <p className="text-xs text-slate-300 mt-1">Berdasarkan {savedSimulations.length} simulasi laporan (P&L) yang disimpan.</p>
          </div>
          {savedSimulations.length > 0 && (
            <div className={cn(
              "px-3 py-1.5 rounded-full text-xs font-bold border w-fit",
              isLosing ? "bg-red-900/50 text-red-100 border-red-500" : isHealthy ? "bg-emerald-900/50 text-emerald-100 border-emerald-500" : "bg-orange-900/50 text-orange-100 border-orange-500"
            )}>
              Status Rata-Rata: {isLosing ? "Merugi" : isHealthy ? "Sehat" : "Rentan"} ({avgMargin.toFixed(1)}% Margin)
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/10 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] md:text-xs font-medium text-slate-300 mb-1 uppercase tracking-wider">Total Estimasi Omzet</span>
            <span className="text-2xl md:text-3xl font-black text-white">{formatRp(totalOmzet)}</span>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/10 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] md:text-xs font-medium text-slate-300 mb-1 uppercase tracking-wider">Total Profit Bersih</span>
            <span className={cn("text-2xl md:text-3xl font-black", totalProfit < 0 ? "text-red-400" : "text-emerald-400")}>
              {formatRp(totalProfit)}
            </span>
          </div>
        </div>
      </div>

      {/* Toggle View Mode */}
      <div className="flex flex-wrap bg-slate-100 p-1 rounded-lg w-fit mb-6 print:hidden">
        <button
          onClick={() => setCompareMode(true)}
          className={cn(
            "flex items-center gap-2 px-3 md:px-4 py-2 rounded-md text-xs md:text-sm font-semibold transition",
            compareMode ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <LayoutGrid size={16} /> Detailed Comparison
        </button>
        <button
          onClick={() => setCompareMode(false)}
          className={cn(
            "flex items-center gap-2 px-3 md:px-4 py-2 rounded-md text-xs md:text-sm font-semibold transition",
            !compareMode ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <MonitorSmartphone size={16} /> Focused View
        </button>
      </div>

      {!compareMode && (
        <div className="flex gap-2 mb-6 animate-in slide-in-from-left-2 duration-300 print:hidden">
          {(["Shopee", "Tokopedia", "TikTok"] as const).map(platform => (
            <button
              key={platform}
              onClick={() => setFocusedPlatform(platform)}
              className={cn(
                "px-4 py-1.5 flex items-center gap-2 rounded-full text-sm font-bold border transition",
                focusedPlatform === platform 
                  ? platform === "Shopee" ? "bg-orange-100 text-[#ee4d2d] border-[#ee4d2d]" 
                    : platform === "Tokopedia" ? "bg-green-100 text-[#42b549] border-[#42b549]"
                    : "bg-slate-800 text-slate-100 border-slate-800"
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
              )}
            >
              <PlatformLogo platform={platform} className="w-4 h-4 rounded-full" />
              {platform}
            </button>
          ))}
        </div>
      )}

      {/* Chart Tren Profit */}
      <div className="card mb-8">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Tren Profit Bersih per Platform (Estimasi Q1-Q2)</h2>
          <p className="text-xs text-slate-500">Visualisasi data perbandingan profit di seluruh channel e-commerce Anda.</p>
        </div>
        <div className="h-72 w-full min-h-[1px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
            <LineChart data={MOCK_PLATFORM_TRENDS} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickFormatter={(value) => `IDR ${(value / 1000000).toFixed(1)}M`}
              />
              <Tooltip 
                formatter={(value: number) => [formatRp(value), 'Profit']}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
              {(compareMode || focusedPlatform === "Shopee") && <Line type="monotone" dataKey="Shopee" stroke="#ee4d2d" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />}
              {(compareMode || focusedPlatform === "Tokopedia") && <Line type="monotone" dataKey="Tokopedia" stroke="#42b549" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />}
              {(compareMode || focusedPlatform === "TikTok") && <Line type="monotone" dataKey="TikTok" stroke="#0f172a" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabel Rangkuman Biaya Platform */}
      <div className="card mb-8">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Perbandingan Biaya Platform Terkini</h2>
          <p className="text-xs text-slate-500">Rangkuman struktur biaya admin, layanan, dan transaksi antar marketplace utama.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 px-4 font-semibold text-sm text-slate-600 bg-slate-50 rounded-tl-lg">Jenis Biaya</th>
                {(compareMode || focusedPlatform === "Shopee") && <th className="py-3 px-4 font-semibold text-sm text-[#ee4d2d] bg-orange-50 border-x border-slate-100">
                  <div className="group relative flex items-center gap-2 cursor-help w-fit">
                    <PlatformLogo platform="Shopee" />
                    Shopee
                    <div className="absolute top-full left-0 mt-2 w-60 p-3 bg-slate-800 text-white text-xs font-normal rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition z-50 pointer-events-none shadow-xl text-left border border-slate-700">
                      <div className="font-bold text-slate-100 mb-2">Struktur Biaya Shopee</div>
                      <ul className="space-y-1.5 text-slate-300">
                        <li><strong className="text-slate-200">Admin:</strong> Biaya level seller (Non-Star, Star, Mall) berdasar kategori.</li>
                        <li><strong className="text-slate-200">Layanan:</strong> Program Gratis Ongkir Xtra / Cashback.</li>
                        <li><strong className="text-slate-200">Transaksi:</strong> Biaya penanganan payment gateway (1.8%).</li>
                      </ul>
                    </div>
                  </div>
                </th>}
                {(compareMode || focusedPlatform === "Tokopedia") && <th className="py-3 px-4 font-semibold text-sm text-[#42b549] bg-green-50 border-x border-slate-100">
                  <div className="group relative flex items-center gap-2 cursor-help w-fit">
                    <PlatformLogo platform="Tokopedia" />
                    Tokopedia
                    <div className="absolute top-full left-0 mt-2 w-60 p-3 bg-slate-800 text-white text-xs font-normal rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition z-50 pointer-events-none shadow-xl text-left border border-slate-700">
                      <div className="font-bold text-slate-100 mb-2">Struktur Biaya Tokopedia</div>
                      <ul className="space-y-1.5 text-slate-300">
                        <li><strong className="text-slate-200">Admin:</strong> Keanggotaan Power Merchant / Pro & Kategori.</li>
                        <li><strong className="text-slate-200">Layanan:</strong> Bebas Ongkir (Reguler/Plus).</li>
                        <li><strong className="text-slate-200">Transaksi:</strong> Penanganan pembayaran (1.8% - 2.0%).</li>
                      </ul>
                    </div>
                  </div>
                </th>}
                {(compareMode || focusedPlatform === "TikTok") && <th className="py-3 px-4 font-semibold text-sm text-slate-900 bg-slate-100 border-x border-slate-100 rounded-tr-lg">
                  <div className="group relative flex items-center gap-2 cursor-help w-fit">
                    <PlatformLogo platform="TikTok" />
                    TikTok Shop
                    <div className="absolute top-full right-0 md:left-0 mt-2 w-60 p-3 bg-slate-800 text-white text-xs font-normal rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition z-50 pointer-events-none shadow-xl text-left border border-slate-700">
                      <div className="font-bold text-slate-100 mb-2">Struktur Biaya TikTok</div>
                      <ul className="space-y-1.5 text-slate-300">
                        <li><strong className="text-slate-200">Admin:</strong> Komisi dasar platform berdasar kategori produk.</li>
                        <li><strong className="text-slate-200">Layanan:</strong> Program Gratis Ongkir TikTok.</li>
                        <li><strong className="text-slate-200">Transaksi:</strong> Biaya operasional pembayaran / gateway.</li>
                      </ul>
                    </div>
                  </div>
                </th>}
              </tr>
            </thead>
            <tbody className="text-sm">
              <tr className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="py-3 px-4 text-slate-700 font-medium">Biaya Admin (Non-Star/Pro)</td>
                {(compareMode || focusedPlatform === "Shopee") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">4.0% - 8.0%</td>}
                {(compareMode || focusedPlatform === "Tokopedia") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">2.0% - 6.5%</td>}
                {(compareMode || focusedPlatform === "TikTok") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">Bervariasi berdasar kategori</td>}
              </tr>
              <tr className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="py-3 px-4 text-slate-700 font-medium">Biaya Program Gratis Ongkir</td>
                {(compareMode || focusedPlatform === "Shopee") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">4.0% (Maks IDR 10.000)</td>}
                {(compareMode || focusedPlatform === "Tokopedia") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">4.0% (Maks IDR 10.000)</td>}
                {(compareMode || focusedPlatform === "TikTok") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">3.0% - 4.0%</td>}
              </tr>
              <tr className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="py-3 px-4 text-slate-700 font-medium">Biaya Transaksi / Payment Gateway</td>
                {(compareMode || focusedPlatform === "Shopee") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">1.8% (Biaya Penanganan)</td>}
                {(compareMode || focusedPlatform === "Tokopedia") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">1.8% - 2.0%</td>}
                {(compareMode || focusedPlatform === "TikTok") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">1.8% - 2.0% (Penanganan)</td>}
              </tr>
              <tr className="border-b border-slate-100 hover:bg-slate-50 transition">
                <td className="py-3 px-4 text-slate-700 font-medium">Pencairan Dana</td>
                {(compareMode || focusedPlatform === "Shopee") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">Instan (Saldo Penjual)</td>}
                {(compareMode || focusedPlatform === "Tokopedia") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">Instan (Saldo Tokopedia)</td>}
                {(compareMode || focusedPlatform === "TikTok") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">1 - 3 Hari Kerja</td>}
              </tr>
              <tr className="hover:bg-slate-50 transition">
                <td className="py-3 px-4 text-slate-700 font-medium">Layanan Fulfillment / Gudang</td>
                {(compareMode || focusedPlatform === "Shopee") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">Dikalkulasi Terpisah (FBS)</td>}
                {(compareMode || focusedPlatform === "Tokopedia") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">Dikalkulasi Terpisah (Dilayani Tokopedia)</td>}
                {(compareMode || focusedPlatform === "TikTok") && <td className="py-3 px-4 text-slate-600 border-x border-slate-100">Dikalkulasi Terpisah (FBT)</td>}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mb-8 print:hidden">
        <h2 className="text-xl font-bold tracking-tight text-slate-800 mb-4">Akses Cepat Fitur</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {FEATURES.map(f => (
            <div 
              key={f.id} 
              onClick={() => onNavigate(f.id)}
              className="card cursor-pointer hover:border-slate-400 hover:shadow-md transition group flex flex-col h-full"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={cn("p-2 rounded-lg", f.bg)}>
                  <f.icon size={20} className={f.color} />
                </div>
                <h3 className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition">{f.title}</h3>
              </div>
              <p className="text-xs text-slate-500 flex-1">{f.desc}</p>
              <div className="mt-4 flex items-center text-[10px] uppercase font-bold text-slate-400 group-hover:text-blue-500 transition">
                Buka Layanan <ArrowRight size={12} className="ml-1" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {savedSimulations.length > 0 && (
        <div className="mb-8 print:hidden">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 mb-4">Histori Simulasi P&L Tersimpan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedSimulations.map(sim => (
              <div key={sim.id} className="card bg-slate-50 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-sm text-slate-800">{sim.name}</h4>
                  <button onClick={() => deleteSimulation(sim.id)} className="text-red-400 hover:text-red-600 transition">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="text-[10px] text-slate-400 mb-4">{new Date(sim.timestamp).toLocaleString('id-ID')}</div>
                
                <div className="flex justify-between items-center text-xs border-b pb-2 mb-2">
                  <span className="text-slate-500">Omzet</span>
                  <span className="font-bold font-mono text-slate-800">{formatRp(sim.totalOmzet)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Net Profit</span>
                  <div className="text-right">
                    <span className={cn("font-bold font-mono block", sim.netProfit < 0 ? "text-red-600" : "text-emerald-600")}>
                      {formatRp(sim.netProfit)}
                    </span>
                    <span className="text-[10px] text-slate-400">{sim.marginPercent.toFixed(1)}% margin</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showQuickSim && (
        <QuickSimulatorModal onClose={() => setShowQuickSim(false)} />
      )}
    </div>
  );
}
