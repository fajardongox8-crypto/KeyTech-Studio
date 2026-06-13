import React, { useMemo, useState } from "react";
import { PLATFORMS } from "../../data/platforms";
import { formatRp, cn } from "../../lib/utils";
import { AlertTriangle, Calculator, Percent, Download, Info, Save, Bookmark, Trash2 } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { toast } from 'sonner';
import { useSimulator } from "../../context/SimulatorContext";

function BusinessSummaryCard({ savedSimulations }: { savedSimulations: any[] }) {
  if (savedSimulations.length === 0) return null;

  const totalOmzet = savedSimulations.reduce((acc, curr) => acc + curr.totalOmzet, 0);
  const totalProfit = savedSimulations.reduce((acc, curr) => acc + curr.netProfit, 0);
  const avgMargin = totalOmzet > 0 ? (totalProfit / totalOmzet) * 100 : 0;
  
  const isHealthy = avgMargin >= 10;
  const isLosing = totalProfit < 0;

  return (
    <div className="card mb-6 border-b-4 border-b-slate-800 bg-gradient-to-r from-slate-50 to-white">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            Ringkasan Kinerja Bisnis
          </h2>
          <p className="text-xs text-slate-500 mt-1">Berdasarkan {savedSimulations.length} simulasi laporan (P&L) yang diakumulasi.</p>
        </div>
        <div className={cn(
          "px-3 py-1.5 rounded-full text-xs font-bold border",
          isLosing ? "bg-red-100 text-red-800 border-red-200" : isHealthy ? "bg-green-100 text-green-800 border-green-200" : "bg-orange-100 text-orange-800 border-orange-200"
        )}>
          Status: {isLosing ? "Merugi" : isHealthy ? "Sehat" : "Rentan"} ({avgMargin.toFixed(1)}% Margin)
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col">
          <span className="text-xs font-medium text-slate-500 mb-1">Total Omzet Keseluruhan</span>
          <span className="text-2xl font-black text-slate-800">{formatRp(totalOmzet)}</span>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col">
          <span className="text-xs font-medium text-slate-500 mb-1">Total Profit Bersih Keseluruhan</span>
          <span className={cn("text-2xl font-black", totalProfit < 0 ? "text-red-600" : "text-emerald-600")}>
            {formatRp(totalProfit)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PlatformSimulator() {
  const {
    activePlatformId, setActivePlatformId,
    activeTierId, setActiveTierId,
    activeCategory, setActiveCategory,
    activePrograms, setActivePrograms,
    sellingPrice, setSellingPrice,
    cogs, setCogs,
    shopDiscountPercent, setShopDiscountPercent,
    liveVoucherRp, setLiveVoucherRp,
    taxType, setTaxType,
    calc,
    savedSimulations
  } = useSimulator();
  
  const platform = PLATFORMS.find(p => p.id === activePlatformId)!;

  const [templateName, setTemplateName] = useState("");
  const [templates, setTemplates] = useState<any[]>(() => {
    const saved = localStorage.getItem('profitpro_templates');
    return saved ? JSON.parse(saved) : [];
  });

  const [profitHistory, setProfitHistory] = useState<{name: string, Price: number, Margin: number, Profit: number}[]>([]);

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [comparePlatformId, setComparePlatformId] = useState(PLATFORMS.filter(p => p.id !== activePlatformId)[0]?.id || PLATFORMS[0].id);
  
  React.useEffect(() => {
    // If active platform changes, make sure compare is different if possible
    if (activePlatformId === comparePlatformId) {
      setComparePlatformId(PLATFORMS.filter(p => p.id !== activePlatformId)[0]?.id || PLATFORMS[0].id);
    }
  }, [activePlatformId]);

  const comparePlatform = PLATFORMS.find(p => p.id === comparePlatformId)!;
  const [compareTierId, setCompareTierId] = useState(comparePlatform.tiers[0].id);
  const [comparePrograms, setComparePrograms] = useState<string[]>([]);
  const [mobileTab, setMobileTab] = useState<"inputs" | "results">("inputs");
  const [competitorPrice, setCompetitorPrice] = useState<number | "">("");
  
  const toggleCompareProgram = (progId: string) => {
    setComparePrograms(prev => 
      prev.includes(progId) ? prev.filter((id: string) => id !== progId) : [...prev, progId]
    );
  };

  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (typeof sellingPrice === 'number' && sellingPrice > 0) {
        setProfitHistory(prev => {
          const last = prev[prev.length - 1];
          // skip if exactly the same as last entry
          if (last && last.Price === sellingPrice && last.Profit === calc.netProfit && last.Margin === Number(calc.marginPercent.toFixed(2))) {
            return prev;
          }
          const newEntry = {
            name: `${formatRp(sellingPrice)}`,
            Price: sellingPrice,
            Margin: Number(calc.marginPercent.toFixed(2)),
            Profit: calc.netProfit
          };
          // keep up to 10 latest variations
          return [...prev, newEntry].slice(-10);
        });
      }
    }, 1000); // 1s debounce to avoid capturing every keystroke
    return () => clearTimeout(handler);
  }, [sellingPrice, calc.netProfit, calc.marginPercent]);

  const handleSaveTemplate = () => {
    if (!templateName.trim()) {
      toast.error('Masukkan nama template!');
      return;
    }
    const newTemplate = {
      id: Date.now().toString(),
      name: templateName,
      sellingPrice,
      cogs,
      shopDiscountPercent,
      liveVoucherRp,
    };
    const updated = [...templates, newTemplate];
    setTemplates(updated);
    localStorage.setItem('profitpro_templates', JSON.stringify(updated));
    setTemplateName("");
    toast.success('Template berhasil disimpan!');
  };

  const loadTemplate = (t: any) => {
    setSellingPrice(t.sellingPrice);
    setCogs(t.cogs);
    setShopDiscountPercent(t.shopDiscountPercent);
    setLiveVoucherRp(t.liveVoucherRp);
    toast.success(`Template ${t.name} dimuat!`);
  };

  const deleteTemplate = (id: string) => {
    const updated = templates.filter(t => t.id !== id);
    setTemplates(updated);
    localStorage.setItem('profitpro_templates', JSON.stringify(updated));
    toast.success('Template dihapus.');
  };

  
  // Update state when platform changes
  const handlePlatformChange = (pid: string) => {
    const newPlat = PLATFORMS.find(p => p.id === pid)!;
    setActivePlatformId(pid);
    setActiveTierId(newPlat.tiers[0].id);
    setActivePrograms([]);
    toast.success(`Switched to ${newPlat.name}`, {
      description: "Platform data updated.",
    });
  };

  const toggleProgram = (progId: string) => {
    setActivePrograms(prev => 
      prev.includes(progId) ? prev.filter((id: string) => id !== progId) : [...prev, progId]
    );
  };

  const compareCalc = useMemo(() => {
    const pPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
    const pCogs = typeof cogs === "number" ? cogs : 0;
    const sDisc = typeof shopDiscountPercent === "number" ? shopDiscountPercent : 0;
    const vRp = typeof liveVoucherRp === "number" ? liveVoucherRp : 0;
    
    // Tiered Admin Fee
    const tier = comparePlatform.tiers.find(t => t.id === compareTierId) || comparePlatform.tiers[0];
    const adminFeeOpt = tier.adminFeeOptions.find(o => o.category === activeCategory) || tier.adminFeeOptions[0];
    const adminFeePercent = adminFeeOpt.fee;
    
    // Programs Fee
    const selectedPrograms = comparePlatform.programs.filter(p => comparePrograms.includes(p.id));
    const programsFeePercent = selectedPrograms.reduce((acc, curr) => acc + curr.fee, 0);
    
    const paymentFeePercent = comparePlatform.paymentFee;
    
    const totalPlatformFeePercent = adminFeePercent + programsFeePercent + paymentFeePercent;
    
    const discountedPrice = pPrice * (1 - sDisc / 100); 
    const finalCustomerPrice = Math.max(0, discountedPrice - vRp);
    
    const feeBasis = discountedPrice;
    
    const adminFeeRp = feeBasis * (adminFeePercent / 100);
    const programsFeeRp = feeBasis * (programsFeePercent / 100);
    const paymentFeeRp = feeBasis * (paymentFeePercent / 100);
    const totalPlatformFeeRp = adminFeeRp + programsFeeRp + paymentFeeRp;
    
    const netRevenue = finalCustomerPrice - totalPlatformFeeRp;
    const netProfit = netRevenue - pCogs;
    
    const marginPercent = finalCustomerPrice > 0 ? (netProfit / finalCustomerPrice) * 100 : 0;
    
    return {
      discountedPrice,
      finalCustomerPrice,
      adminFeePercent, adminFeeRp,
      programsFeePercent, programsFeeRp,
      paymentFeePercent, paymentFeeRp,
      totalPlatformFeePercent, totalPlatformFeeRp,
      netRevenue,
      netProfit,
      marginPercent
    };
  }, [comparePlatform, compareTierId, activeCategory, sellingPrice, cogs, shopDiscountPercent, liveVoucherRp, comparePrograms]);

  const comparisonData = useMemo(() => {
    return PLATFORMS.map(p => {
      const pPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
      const pCogs = typeof cogs === "number" ? cogs : 0;
      const sDisc = typeof shopDiscountPercent === "number" ? shopDiscountPercent : 0;
      const vRp = typeof liveVoucherRp === "number" ? liveVoucherRp : 0;
      
      const tier = p.tiers[0];
      const adminFeeOpt = tier.adminFeeOptions.find(o => o.category === activeCategory) || tier.adminFeeOptions[0];
      const adminFeePercent = adminFeeOpt.fee;
      
      const paymentFeePercent = p.paymentFee;
      const totalPlatformFeePercent = adminFeePercent + paymentFeePercent;
      
      const discountedPrice = pPrice * (1 - sDisc / 100); 
      const finalCustomerPrice = Math.max(0, discountedPrice - vRp);
      
      const feeBasis = discountedPrice;
      const totalPlatformFeeRp = feeBasis * (totalPlatformFeePercent / 100);
      
      const netRevenue = finalCustomerPrice - totalPlatformFeeRp;
      const netProfit = netRevenue - pCogs;
      const marginPercent = finalCustomerPrice > 0 ? (netProfit / finalCustomerPrice) * 100 : 0;
      
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        bgColor: p.bgColor,
        feePercent: totalPlatformFeePercent,
        feeRp: totalPlatformFeeRp,
        netProfit,
        marginPercent
      };
    });
  }, [sellingPrice, cogs, activeCategory, shopDiscountPercent, liveVoucherRp]);

  const VisualBreakdown = ({ calcData, currentCogs }: { calcData: any, currentCogs: number | "" }) => {
    const totalFeesRp = calcData.adminFeeRp + calcData.programsFeeRp + calcData.paymentFeeRp;
    const totalFeesPercent = calcData.adminFeePercent + calcData.programsFeePercent + calcData.paymentFeePercent;
    
    const data = [
      { name: 'Total Fees', value: totalFeesRp, color: '#f87171' },
      { name: 'COGS', value: typeof currentCogs === 'number' ? currentCogs : 0, color: '#94a3b8' },
      { name: 'Net Profit', value: Math.max(0, calcData.netProfit), color: '#10b981' }
    ].filter(item => item.value > 0);

    return (
      <div className="mt-4 border-t pt-4">
        <h3 className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">Visual Breakdown</h3>
        <div className="h-[200px] w-full mt-2 min-h-[1px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip 
                formatter={(value: number) => formatRp(value)}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <table className="w-full text-left text-xs mt-4">
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-2 text-slate-500 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-400" /> Total Fees ({totalFeesPercent.toFixed(1)}%)</td>
              <td className="py-2 text-right font-medium text-red-600">- {formatRp(totalFeesRp)}</td>
            </tr>
            <tr className="border-b border-slate-100">
              <td className="py-2 text-slate-500 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-slate-400" /> Cost of Goods (COGS)</td>
              <td className="py-2 text-right font-medium text-slate-600">- {formatRp(typeof currentCogs === 'number' ? currentCogs : 0)}</td>
            </tr>
            <tr>
              <td className="py-2 text-slate-800 font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Net Profit ({calcData.marginPercent.toFixed(1)}%)</td>
              <td className="py-2 text-right font-bold text-emerald-600">{formatRp(calcData.netProfit)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text('Laporan Profitabilitas - Komparasi Platform', 14, 20);
    
    // Add parameters
    doc.setFontSize(10);
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 28);
    doc.text(`Harga Jual Normal: ${formatRp(typeof sellingPrice === "number" ? sellingPrice : 0)}`, 14, 36);
    doc.text(`Modal / HPP: ${formatRp(typeof cogs === "number" ? cogs : 0)}`, 14, 42);
    
    let yPos = 48;
    if (typeof shopDiscountPercent === "number" && shopDiscountPercent > 0) {
      doc.text(`Diskon Toko (Seller): ${shopDiscountPercent}%`, 14, yPos);
      yPos += 6;
    }
    if (typeof liveVoucherRp === "number" && liveVoucherRp > 0) {
      doc.text(`Potongan Voucher / Subsidi: ${formatRp(liveVoucherRp)}`, 14, yPos);
      yPos += 6;
    }

    const tableData = comparisonData.map(data => [
      data.name,
      `${data.feePercent.toFixed(1)}%`,
      `${formatRp(data.feeRp)}`,
      `${formatRp(data.netProfit)}`,
      `${data.marginPercent.toFixed(1)}%`
    ]);

    autoTable(doc, {
      startY: yPos + 6,
      head: [['Platform', 'Total Potongan (%)', 'Total Biaya (Rp)', 'Profit Bersih', 'Margin']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [51, 65, 85] },
    });

    doc.save('Laporan_Profitabilitas_Platform.pdf');
    toast.success('Laporan PDF berhasil dicetak!');
  };

  const handleExportCSV = () => {
    // Basic CSV headers
    const headers = ['Platform', 'Total Potongan (%)', 'Total Biaya (Rp)', 'Profit Bersih (Rp)', 'Margin (%)'];
    
    // Map data to CSV rows
    const rows = comparisonData.map(data => [
      data.name,
      data.feePercent.toFixed(1),
      data.feeRp.toString(),
      data.netProfit.toString(),
      data.marginPercent.toFixed(1)
    ]);
    
    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Create blob and download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Laporan_Profitabilitas_Platform.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Laporan CSV berhasil diunduh!');
  };

  const isLosing = calc.netProfit < 3000;
  const isSeverelyLosing = calc.netProfit < 0;

  const FinancialDetailsCard = ({
    title,
    currentSellingPrice,
    currentCogs,
    currentShopDiscount,
    currentVoucher,
    calcData,
    sevLoss,
    loss,
  }: any) => (
    <div className="card h-full">
      <h2 className="text-sm font-bold mb-4 border-b pb-2">{title}</h2>
    
      <div className="p-5 space-y-4">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500">Harga Awal</span>
          <span className="font-medium text-slate-800">{formatRp(typeof currentSellingPrice === 'number' ? currentSellingPrice : 0)}</span>
        </div>
        
        {((typeof currentShopDiscount === 'number' && currentShopDiscount > 0) || (typeof currentVoucher === 'number' && currentVoucher > 0)) && (
          <div className="flex justify-between items-center text-sm text-amber-600 font-medium">
            <span>Total Potongan Anda</span>
            <span>- {formatRp((typeof currentSellingPrice === 'number' ? currentSellingPrice : 0) - calcData.finalCustomerPrice)}</span>
          </div>
        )}
        
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500">Harga Dibayar Pembeli</span>
          <span className="font-medium text-slate-800">{formatRp(calcData.finalCustomerPrice)}</span>
        </div>

        <div className="h-px w-full bg-slate-100 my-2"></div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 border-b border-dotted border-slate-400 cursor-help" title="Potongan wajib marketplace (Commission/Admin Fee) untuk setiap transaksi berhasil, bergantung pada kategori produk dan tier seller.">Biaya Admin ({calcData.adminFeePercent}%)</span>
            <span className="text-red-500 font-medium">- {formatRp(calcData.adminFeeRp)}</span>
          </div>
          {calcData.programsFeeRp > 0 && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 border-b border-dotted border-slate-400 cursor-help" title="Biaya tambahan dari program ekstra (opsional) seperti Gratis Ongkir Xtra, Cashback Xtra, dll.">Layanan & Program ({calcData.programsFeePercent}%)</span>
              <span className="text-red-500 font-medium">- {formatRp(calcData.programsFeeRp)}</span>
            </div>
          )}
          {calcData.paymentFeeRp > 0 && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 border-b border-dotted border-slate-400 cursor-help" title="Biaya layanan dari payment gateway untuk pemrosesan dana transaksi (transfer antarbang, kartu kredit, e-wallet, paylater).">Biaya Payment ({calcData.paymentFeePercent}%)</span>
              <span className="text-red-500 font-medium">- {formatRp(calcData.paymentFeeRp)}</span>
            </div>
          )}
          {calcData.taxRp > 0 && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 border-b border-dotted border-slate-400 cursor-help" title="Potongan pajak final.">Pajak Negara</span>
              <span className="text-red-500 font-medium">- {formatRp(calcData.taxRp)}</span>
            </div>
          )}
        </div>

        <div className="h-px w-full bg-slate-100 my-2"></div>
        
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500">Pendapatan Bersih (Net)</span>
          <span className="font-semibold text-slate-800">{formatRp(calcData.netRevenue)}</span>
        </div>
        
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500">Modal (HPP)</span>
          <span className="font-medium text-slate-500">- {formatRp(typeof currentCogs === 'number' ? currentCogs : 0)}</span>
        </div>
      </div>

      <div className={cn(
        "p-5 flex items-center justify-between border-t mt-4 -mx-4",
        sevLoss ? "bg-red-50" : loss ? "bg-amber-50" : "bg-emerald-50"
      )}>
        <div className="flex flex-col">
          <span className="label-sm mb-1">Profit Bersih</span>
          <span className={cn(
            "value-display",
            sevLoss ? "text-red-600" : loss ? "text-amber-600" : "text-emerald-600"
          )}>
            {formatRp(calcData.netProfit)}
          </span>
        </div>
        <div className={cn(
          "px-3 py-1.5 rounded-lg font-mono text-sm font-bold mt-4 border text-center w-full block",
          sevLoss ? "bg-red-100 text-red-700 border-red-200" : loss ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-emerald-100 text-emerald-700 border-emerald-200"
        )}>
          Margin: {calcData.marginPercent.toFixed(1)}%
        </div>
      </div>
      <VisualBreakdown calcData={calcData} currentCogs={currentCogs} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Platform Tabs Full Width */}
      <div className="flex border-b border-slate-200 bg-white shadow-sm shrink-0">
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

      <div className="p-6 overflow-y-auto space-y-6 flex-1">
        
        {/* Mobile Tabs */}
        <div className="flex lg:hidden bg-slate-100 p-1 rounded-lg w-full mb-4 shrink-0">
          <button
            onClick={() => setMobileTab("inputs")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition",
              mobileTab === "inputs" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Pengaturan
          </button>
          <button
            onClick={() => setMobileTab("results")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition",
              mobileTab === "results" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Hasil Simulasi
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Inputs */}
          <div className={cn("lg:col-span-4 flex-col gap-4", mobileTab === "inputs" ? "flex" : "hidden lg:flex")}>
            <div className="card space-y-4">
              <h3 className="text-sm font-bold border-b pb-2 flex items-center gap-2">
                <Calculator size={16} className="text-blue-500" />
                Dasar Produk & Costing
              </h3>
            
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="label-sm flex items-center gap-1 cursor-help" title="Harga awal produk sebelum diskon toko/voucher yang ditayangkan ke pembeli.">
                    Harga Jual Normal (Rp)
                    <Info size={12} className="text-slate-400" />
                  </label>
                  <input 
                    type="number" 
                    value={sellingPrice} 
                    onChange={e => setSellingPrice(e.target.value === "" ? "" : Number(e.target.value))}
                    className="input-field"
                    placeholder="100000"
                  />
                </div>
                <div className="input-group">
                  <label className="label-sm flex items-center gap-1 cursor-help" title="Harga Pokok Penjualan (HPP). Biaya beli/produksi barang yang merupakan modal dasar.">
                    Modal / HPP (Rp)
                    <Info size={12} className="text-slate-400" />
                  </label>
                  <input 
                    type="number" 
                    value={cogs} 
                    onChange={e => setCogs(e.target.value === "" ? "" : Number(e.target.value))}
                    className="input-field"
                    placeholder="60000"
                  />
                </div>
              </div>

              <div className="pt-2 border-t mt-2 space-y-4">
                <div className="input-group">
                  <label className="label-sm flex items-center justify-between">
                    <span>Detektor Pajak (Opsional)</span>
                  </label>
                  <div className="flex bg-slate-100 p-1 rounded-md">
                    <button 
                      onClick={() => setTaxType("")} 
                      className={cn("flex-1 text-xs py-1.5 rounded-sm font-medium transition", taxType === "" ? "bg-white shadow text-slate-800" : "text-slate-500")}
                    >Nonaktif</button>
                    <button 
                      onClick={() => setTaxType("umkm")} 
                      className={cn("flex-1 text-xs py-1.5 rounded-sm font-medium transition", taxType === "umkm" ? "bg-white shadow text-slate-800" : "text-slate-500")}
                    >UMKM (0.5%)</button>
                    <button 
                      onClick={() => setTaxType("ppn")} 
                      className={cn("flex-1 text-xs py-1.5 rounded-sm font-medium transition", taxType === "ppn" ? "bg-white shadow text-slate-800" : "text-slate-500")}
                    >PPN (12%)</button>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="text"
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                    placeholder="Nama Preset (misal: Produk A)"
                    className="input-field py-1.5 text-sm flex-1"
                  />
                  <button 
                    onClick={handleSaveTemplate}
                    className="bg-slate-800 text-white p-2 rounded-md hover:bg-slate-700 transition flex items-center justify-center shrink-0"
                    title="Simpan Preset"
                  >
                    <Save size={16} />
                  </button>
                </div>
                
                {templates.length > 0 && (
                  <div className="flex gap-2 p-3 bg-slate-50 border border-slate-100 rounded-md overflow-x-auto">
                    {templates.map(t => (
                      <div key={t.id} className="flex items-center gap-1 bg-white border border-slate-200 rounded-full pl-3 pr-1 py-1 shrink-0 shadow-sm">
                        <button 
                          onClick={() => loadTemplate(t)}
                          className="text-[11px] font-semibold text-slate-700 hover:text-indigo-600 truncate max-w-[120px]"
                          title="Muat preset ini"
                        >
                          {t.name}
                        </button>
                        <button 
                          onClick={() => deleteTemplate(t.id)}
                          className="p-1 text-slate-400 hover:text-red-500 rounded-full hover:bg-red-50"
                          title="Hapus preset"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card space-y-5">
              <h3 className="text-sm font-bold border-b pb-2 flex items-center justify-between">
                <span>Pengaturan {platform.name}</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs font-medium text-slate-500">Mode Bandingkan</span>
                  <div className="relative">
                    <input type="checkbox" className="sr-only" checked={isCompareMode} onChange={() => setIsCompareMode(p => !p)} />
                    <div className={cn("block w-8 h-5 rounded-full transition-colors", isCompareMode ? "bg-indigo-500" : "bg-slate-300")}></div>
                    <div className={cn("absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition-transform", isCompareMode ? "transform translate-x-3" : "")}></div>
                  </div>
                </label>
              </h3>
              
              <div className="bg-blue-50 text-blue-800 p-3 rounded-md text-xs flex gap-2 items-start border border-blue-100 leading-relaxed">
                <Info size={16} className="shrink-0 mt-0.5 text-blue-500" />
                <p>
                  {platform.id === 'shopee' && "Shopee membebankan biaya berdasarkan level (Non-Star, Star, Star+) dan dikelompokkan ke dalam kategori A, B, C, D, E. Biaya layanan dan Payment Fee dipotong dari harga setelah diskon yang diberikan oleh fitur diskon toko."}
                  {platform.id === 'tokopedia' && "Tokopedia menerapkan biaya layanan yang dipengaruhi status Keanggotaan (Regular, PM, PM PRO) dengan kategori Grup 1 hingga 5. Margin akhir bergantung pada potongan kampanye toko yang aktif."}
                  {platform.id === 'tiktok' && "TikTok Shop menetapkan Marketplace Commission Fee berdasarkan sub-kategori produk. TikTok umumnya juga memiliki program gratis ongkir (Free Shipping) yang akan memotong ekstra komisi dari transaksi."}
                </p>
              </div>
              
              <div className="input-group">
                <label className="label-sm">Tingkat Seller (Tier)</label>
                <div className="flex flex-wrap gap-2">
                  {platform.tiers.map(t => (
                    <button
                      key={t.id}
                      onClick={() => setActiveTierId(t.id)}
                      className={cn(
                        "px-3 py-1.5 text-xs font-medium rounded-full border transition-colors",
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
                  {(platform.tiers.find(t => t.id === activeTierId) || platform.tiers[0]).adminFeeOptions.map(opt => (
                    <option key={opt.category} value={opt.category}>{opt.label} (~{opt.fee}%)</option>
                  ))}
                </select>
              </div>

              {platform.programs.length > 0 && (
                <div className="input-group">
                  <label className="label-sm">Program Tambahan</label>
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

            {isCompareMode && (
              <div className="card space-y-5 border-t-4 border-indigo-500">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-sm font-bold">Pengaturan Komparasi: <select className="ml-2 bg-transparent text-indigo-700 focus:outline-none" value={comparePlatformId} onChange={(e) => setComparePlatformId(e.target.value)}>{PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></h3>
                </div>
                
                <div className="input-group">
                  <label className="label-sm">Tingkat Seller (Tier)</label>
                  <div className="flex flex-wrap gap-2">
                    {comparePlatform.tiers.map(t => (
                      <button
                        key={t.id}
                        onClick={() => setCompareTierId(t.id)}
                        className={cn(
                          "px-3 py-1.5 text-xs font-medium rounded-full border transition-colors",
                          compareTierId === t.id 
                            ? cn(comparePlatform.bgColor, comparePlatform.color, "border-current bg-opacity-20") 
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        )}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                </div>

                {comparePlatform.programs.length > 0 && (
                  <div className="input-group">
                    <label className="label-sm">Program Tambahan</label>
                    <div className="space-y-2">
                      {comparePlatform.programs.map(prog => (
                        <label key={prog.id} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                          <input 
                            type="checkbox"
                            checked={comparePrograms.includes(prog.id)}
                            onChange={() => toggleCompareProgram(prog.id)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                          />
                          {prog.name} (+{prog.fee}%)
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="card space-y-4">
              <h3 className="text-sm font-bold border-b pb-2">Tumpukan Diskon (Stress-Test)</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="label-sm flex items-center gap-1 cursor-help" title="Diskon coret atau promo toko yang memotong Harga Jual Normal. Menekan persentase profit Anda.">
                    Diskon Toko (%)
                    <Info size={12} className="text-slate-400" />
                  </label>
                  <div className="relative">
                    <input 
                      type="number" 
                      value={shopDiscountPercent} 
                      onChange={e => setShopDiscountPercent(e.target.value === "" ? "" : Number(e.target.value))}
                      className="input-field pl-3 pr-8"
                      placeholder="0"
                    />
                    <Percent size={14} className="absolute right-2 top-2 text-slate-400" />
                  </div>
                </div>
                <div className="input-group">
                  <label className="label-sm flex items-center gap-1 cursor-help" title="Voucher ekstra dari toko yang ditanggung seller. Akan menjadi pengurangan nilai akhir pendapatan.">
                    Potongan Voucher (Rp)
                    <Info size={12} className="text-slate-400" />
                  </label>
                  <input 
                    type="number" 
                    value={liveVoucherRp} 
                    onChange={e => setLiveVoucherRp(e.target.value === "" ? "" : Number(e.target.value))}
                    className="input-field"
                    placeholder="0"
                  />
                </div>
              </div>
              
              {(activePrograms.length > 0 || (typeof shopDiscountPercent === "number" && shopDiscountPercent > 0) || (typeof liveVoucherRp === "number" && liveVoucherRp > 0)) && (
                <div className="mt-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-600 leading-relaxed border border-slate-100">
                  <strong>Ingat:</strong> Promo di atas akan ditanggung oleh Anda (Seller), memotong langsung dari margin.
                </div>
              )}
            </div>
            
            <div className="card border-l-4 border-l-orange-500">
              <h3 className="text-sm font-bold border-b pb-2 flex items-center justify-between text-orange-700">
                Simulator Perang Harga
              </h3>
              <p className="text-xs text-slate-500 mt-2">Cek apakah aman menyamai harga kompetitor yang lebih murah.</p>
              
              <div className="input-group mt-3">
                <label className="label-sm">Harga Jual Kompetitor (Rp)</label>
                <input 
                  type="number" 
                  value={competitorPrice} 
                  onChange={e => setCompetitorPrice(e.target.value === "" ? "" : Number(e.target.value))}
                  className="input-field focus:border-orange-400 focus:ring-orange-400"
                  placeholder="Misal: 45000"
                />
              </div>

              {typeof competitorPrice === "number" && competitorPrice > 0 && typeof cogs === "number" && (
                <div className="mt-3">
                  {(() => {
                    const cmpFeeRp = (competitorPrice * (calc.totalPlatformFeePercent / 100)); // simplifying assuming uniform percentage, better to use absolute
                    let tRp = 0;
                    if (taxType === "umkm") tRp = competitorPrice * 0.005;
                    else if (taxType === "ppn") tRp = competitorPrice * 0.12;

                    const activePlatform = PLATFORMS.find(p => p.id === activePlatformId) || PLATFORMS[0];
                    const activeTier = activePlatform.tiers.find(t => t.id === activeTierId) || activePlatform.tiers[0];
                    const opt = activeTier.adminFeeOptions.find(o => o.category === activeCategory) || activeTier.adminFeeOptions[0];
                    const fixFee = opt.fixedFee || 0;

                    const finalFeeRp = cmpFeeRp + fixFee + tRp;
                    const cmpNet = competitorPrice - finalFeeRp - cogs;
                    const isCompetitorSafe = cmpNet >= 0;

                    if (isCompetitorSafe) {
                      return (
                        <div className="bg-emerald-50 text-emerald-800 p-3 rounded-md text-xs border border-emerald-200">
                          <strong>ANDA BISA MENYAMAI HARGA!</strong><br />
                          Jika Anda ikut harga kompetitor ({formatRp(competitorPrice)}), Anda masih profit <strong>{formatRp(cmpNet)}</strong> per pcs.
                        </div>
                      );
                    } else {
                      return (
                        <div className="bg-red-50 text-red-800 p-3 rounded-md text-xs border border-red-200">
                          <strong>JANGAN DIIKUTI!</strong><br />
                          Jika Anda ikut menyamai harga ini, Anda akan <strong>RUGI {formatRp(Math.abs(cmpNet))}</strong> per pcs (Tombok operasional & fee).
                        </div>
                      );
                    }
                  })()}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Output & Alert */}
          <div className={cn("lg:col-span-8 flex-col gap-4", mobileTab === "results" ? "flex" : "hidden lg:flex")}>
            {/* Stress-Test Alert Panel */}
            {isSeverelyLosing ? (
              <div className="card alert-danger">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-sm font-bold flex items-center gap-2">⚠️ STRESS-TEST: OVERLAPPING DISCOUNTS</h2>
                    <p className="text-xs mt-1">Sistem mendeteksi diskon ganda mematikan.</p>
                  </div>
                  <div className="bg-red-600 text-white px-2 py-1 rounded text-[10px] font-bold">BAHAYA!</div>
                </div>
                <div className="mt-4 p-3 bg-red-200/50 rounded flex justify-between items-center">
                  <span className="font-bold text-red-900">Estimasi Kerugian Per Produk:</span>
                  <span className="text-xl font-black text-red-600">- {formatRp(Math.abs(calc.netProfit))}</span>
                </div>
              </div>
            ) : isLosing ? (
               <div className="card bg-orange-50 border-orange-500 border border-solid">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-sm font-bold text-orange-800 flex items-center gap-2">⚠️ Peringatan: Margin Tipis</h2>
                    <p className="text-xs text-orange-700 mt-1">Keuntungan sangat rendah. Hati-hati risiko retur.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card bg-green-50 border-green-500 border border-solid">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-sm font-bold text-green-800 flex items-center gap-2">✓ Posisi Harga Aman</h2>
                    <p className="text-xs text-green-700 mt-1">Margin keuntungan sehat.</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
              <FinancialDetailsCard
                title={isCompareMode ? `Rincian (${platform.name})` : "Rincian Finansial"}
                currentSellingPrice={sellingPrice}
                currentCogs={cogs}
                currentShopDiscount={shopDiscountPercent}
                currentVoucher={liveVoucherRp}
                calcData={calc}
                sevLoss={isSeverelyLosing}
                loss={isLosing}
              />
              {isCompareMode ? (
                <FinancialDetailsCard
                  title={`Rincian (${comparePlatform.name})`}
                  currentSellingPrice={sellingPrice}
                  currentCogs={cogs}
                  currentShopDiscount={shopDiscountPercent}
                  currentVoucher={liveVoucherRp}
                  calcData={compareCalc}
                  sevLoss={compareCalc.netProfit < 0}
                  loss={compareCalc.netProfit < 3000 && compareCalc.netProfit >= 0}
                />
              ) : (
                <div className="card h-full flex flex-col">
                  <h2 className="text-sm font-bold mb-4 border-b pb-2">Riwayat Titik Harga & Margin</h2>
                  <div className="flex-1 w-full min-h-[200px] mt-2 -ml-2">
                    <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                      <LineChart data={profitHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dx={-10} tickFormatter={(val) => `${val}%`} />
                        <RechartsTooltip 
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                          itemStyle={{ fontWeight: 'bold' }}
                          labelStyle={{ color: '#64748b', marginBottom: '4px' }}
                          formatter={(value: number, name: string) => [
                            name === "Margin" ? `${value}%` : formatRp(value),
                            name
                          ]}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="Margin" 
                          stroke="#0f172a" 
                          strokeWidth={3}
                          dot={{ r: 4, strokeWidth: 2, fill: "#fff" }} 
                          activeDot={{ r: 6, fill: "#0f172a" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-4 text-center border-t pt-2">
                    *Merekam margin dan profit setiap Anda mengubah harga jual.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card w-full mt-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-2 mb-4 gap-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              Perbandingan Margin Multi-Platform
            </h2>
            <div className="flex gap-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-700 text-white text-xs font-semibold rounded-md hover:bg-green-600 transition"
              >
                <Download size={14} />
                Ekspor CSV
              </button>
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-md hover:bg-slate-700 transition"
              >
                <Download size={14} />
                Cetak PDF
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b bg-slate-50 text-slate-500 uppercase text-xs tracking-wider">
                  <th className="px-4 py-3 font-semibold rounded-tl-lg">Platform</th>
                  <th className="px-4 py-3 font-semibold">Total Potongan</th>
                  <th className="px-4 py-3 font-semibold">Biaya Layanan (Rp)</th>
                  <th className="px-4 py-3 font-semibold text-right">Profit Bersih</th>
                  <th className="px-4 py-3 font-semibold text-right rounded-tr-lg">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparisonData.map((data) => (
                  <tr key={data.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <span className={cn("px-2 py-1 rounded text-xs font-bold bg-opacity-20", data.bgColor, data.color)}>
                        {data.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{data.feePercent.toFixed(1)}%</td>
                    <td className="px-4 py-3 text-red-600">- {formatRp(data.feeRp)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn(
                        "font-bold",
                        data.netProfit < 0 ? "text-red-600" : data.netProfit < 3000 ? "text-orange-600" : "text-green-600"
                      )}>
                        {formatRp(data.netProfit)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-slate-700">
                      {data.marginPercent.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-400 mt-3 pt-2 border-t border-slate-100 text-center">
            *Asumsi tipe seller standar/reguler tanpa layanan promosi tambahan, berdasarkan kategori yang dipilih.
          </p>
        </div>
      </div>
    </div>
  );
}
