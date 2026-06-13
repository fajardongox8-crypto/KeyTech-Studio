import React, { useState } from "react";
import { PlatformSimulator } from "../views/PlatformSimulator";
import { ReversePricing } from "../views/ReversePricing";
import { LiveAffiliate } from "../views/LiveAffiliate";
import { PaymentRisk } from "../views/PaymentRisk";
import { MonthlyPnL } from "../views/MonthlyPnL";
import { CampaignROI } from "../views/CampaignROI";
import { BundlingSimulator } from "../views/BundlingSimulator";
import { DeadStockLiquidator } from "../views/DeadStockLiquidator";
import { RestockAlarm } from "../views/RestockAlarm";
import { AdsBreakEven } from "../views/AdsBreakEven";
import { TutorialGuide } from "../views/TutorialGuide";
import { Layers, TrendingUp, Smartphone, CreditCard, Moon, Sun, Home, Calculator, CalendarDays, HelpCircle, Menu, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { useTheme } from "../../context/ThemeContext";
import { HomeDashboard } from "../views/HomeDashboard";

type ViewMode = "home" | "simulator" | "reverse" | "pnl" | "campaign" | "live" | "bundling" | "deadstock" | "restock" | "payment" | "ads" | "tutorial";

export function DashboardLayout() {
  const [activeView, setActiveView] = useState<ViewMode>("home");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const NAV_ITEMS = [
    { id: "home", label: "Beranda Dashboard" },
    { id: "simulator", label: "Kalkulator Profitabilitas" },
    { id: "reverse", label: "Auto-Pricing (BEP)" },
    { id: "pnl", label: "Laporan Bulanan (P&L)" },
    { id: "campaign", label: "Evaluasi ROI Campaign" },
    { id: "live", label: "Target Penjualan Live" },
    { id: "bundling", label: "Simulator Bundling" },
    { id: "deadstock", label: "Stok Mati / Liquidator" },
    { id: "restock", label: "Alarm Restock Gudang" },
    { id: "payment", label: "Risiko Retur COD (RTS)" },
    { id: "ads", label: "Target Break-Even Ads" },
    { id: "tutorial", label: "Panduan Pemula" },
  ] as const;

  return (
    <div className="app-container relative">
      {/* Mobile Sidebar Toggle & Header */}
      <div className="md:hidden absolute top-0 left-0 w-full h-[60px] bg-[#0F172A] flex items-center px-4 justify-between z-50 print:hidden">
        <div
          className="cursor-pointer select-none"
          onClick={() => { setActiveView("home"); setIsSidebarOpen(false); }}
        >
          <h1 className="text-xl font-bold tracking-tighter text-white">KeyTech <span className="text-orange-500">Studio</span></h1>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-white p-2">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <div className={cn(
        "sidebar print:hidden absolute md:relative z-40 transition-transform duration-300 md:translate-x-0 pt-[76px] md:pt-4 h-full",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div
          className="mb-8 hidden md:block cursor-pointer select-none"
          onClick={() => setActiveView("home")}
        >
          <h1 className="text-xl font-bold tracking-tighter text-white">KeyTech <span className="text-orange-500">Studio</span></h1>
          <p className="text-xs text-slate-400 mt-1">Profit Calculator Pro</p>
        </div>
        
        <div className="flex-1 overflow-y-auto w-full">
          <nav className="space-y-1 pr-2 pb-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id);
                    setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "nav-item w-full text-left",
                    isActive && "active"
                  )}
                >
                  {isActive ? (
                     <span className="status-indicator shrink-0" />
                  ) : (
                     <span className="w-2 h-2 shrink-0 opacity-0" />
                  )}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto pt-4 border-t border-slate-700/50">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg border border-slate-700 transition"
          >
            <span className="text-xs font-semibold">
              {theme === "light" ? "Ganti Dark Mode" : "Ganti Light Mode"}
            </span>
            {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
          </button>
          
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 mt-4 hidden md:block">
             <span className="text-[10px] text-slate-300 uppercase font-bold mb-1 block tracking-wider">Update Admin</span>
             <p className="text-[10px] text-slate-400 mt-1 leading-snug">Shopee Star+: 8.0%<br/>Tokopedia PM Pro: 6.5%</p>
          </div>
        </div>
      </div>

      {/* Backdrop for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden print:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="main-content pt-[60px] md:pt-0 pb-8 md:pb-0 overflow-y-auto">
        {activeView === "home" && <HomeDashboard onNavigate={(v) => setActiveView(v as ViewMode)} />}
        {activeView === "simulator" && <PlatformSimulator />}
        {activeView === "reverse" && <ReversePricing />}
        {activeView === "pnl" && <MonthlyPnL />}
        {activeView === "campaign" && <CampaignROI />}
        {activeView === "live" && <LiveAffiliate />}
        {activeView === "bundling" && <BundlingSimulator />}
        {activeView === "deadstock" && <DeadStockLiquidator />}
        {activeView === "restock" && <RestockAlarm />}
        {activeView === "payment" && <PaymentRisk />}
        {activeView === "ads" && <AdsBreakEven />}
        {activeView === "tutorial" && <TutorialGuide />}
      </div>
    </div>
  );
}
