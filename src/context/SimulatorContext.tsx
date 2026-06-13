import React, { createContext, useContext, useState, useMemo, ReactNode } from "react";
import { PLATFORMS } from "../data/platforms";

interface SavedSimulation {
  id: string;
  name: string;
  timestamp: string;
  totalOmzet: number;
  netProfit: number;
  marginPercent: number;
}

interface CalcData {
  discountedPrice: number;
  finalCustomerPrice: number;
  adminFeePercent: number;
  adminFeeRp: number;
  programsFeePercent: number;
  programsFeeRp: number;
  paymentFeePercent: number;
  paymentFeeRp: number;
  totalPlatformFeePercent: number;
  totalPlatformFeeRp: number;
  taxRp: number;
  netRevenue: number;
  netProfit: number;
  marginPercent: number;
}

interface SimulatorContextType {
  activePlatformId: string;
  setActivePlatformId: (id: string) => void;
  activeTierId: string;
  setActiveTierId: (id: string) => void;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  activePrograms: string[];
  setActivePrograms: (progs: string[] | ((prev: string[]) => string[])) => void;
  sellingPrice: number | "";
  setSellingPrice: (val: number | "") => void;
  cogs: number | "";
  setCogs: (val: number | "") => void;
  shopDiscountPercent: number | "";
  setShopDiscountPercent: (val: number | "") => void;
  liveVoucherRp: number | "";
  setLiveVoucherRp: (val: number | "") => void;
  taxType: "" | "umkm" | "ppn";
  setTaxType: (val: "" | "umkm" | "ppn") => void;
  calc: CalcData;
  savedSimulations: SavedSimulation[];
  saveSimulation: (sim: SavedSimulation) => void;
  deleteSimulation: (id: string) => void;
}

const SimulatorContext = createContext<SimulatorContextType | undefined>(undefined);

export function SimulatorProvider({ children }: { children: ReactNode }) {
  const [activePlatformId, setActivePlatformId] = useState(PLATFORMS[0].id);
  const [sellingPrice, setSellingPrice] = useState<number | "">(100000);
  const [cogs, setCogs] = useState<number | "">(60000);
  
  const platform = PLATFORMS.find(p => p.id === activePlatformId) || PLATFORMS[0];
  const [activeTierId, setActiveTierId] = useState(platform.tiers[0].id);
  const [activeCategory, setActiveCategory] = useState("fashion_beauty");
  
  const [shopDiscountPercent, setShopDiscountPercent] = useState<number | "">(5);
  const [liveVoucherRp, setLiveVoucherRp] = useState<number | "">(0);
  const [taxType, setTaxType] = useState<"" | "umkm" | "ppn">("");
  
  const [activePrograms, setActivePrograms] = useState<string[]>([]);
  
  const [savedSimulations, setSavedSimulations] = useState<SavedSimulation[]>(() => {
    try {
      const saved = localStorage.getItem("selleros_saved_sims");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveSimulation = (sim: SavedSimulation) => {
    setSavedSimulations(prev => {
      const updated = [sim, ...prev];
      localStorage.setItem("selleros_saved_sims", JSON.stringify(updated));
      return updated;
    });
  };

  const deleteSimulation = (id: string) => {
    setSavedSimulations(prev => {
      const updated = prev.filter(s => s.id !== id);
      localStorage.setItem("selleros_saved_sims", JSON.stringify(updated));
      return updated;
    });
  };
  
  const calc = useMemo(() => {
    const pPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
    const pCogs = typeof cogs === "number" ? cogs : 0;
    const sDisc = typeof shopDiscountPercent === "number" ? shopDiscountPercent : 0;
    const vRp = typeof liveVoucherRp === "number" ? liveVoucherRp : 0;
    
    // Tiered Admin Fee
    const tier = platform.tiers.find(t => t.id === activeTierId) || platform.tiers[0];
    const adminFeeOpt = tier.adminFeeOptions.find(o => o.category === activeCategory) || tier.adminFeeOptions[0];
    const adminFeePercent = adminFeeOpt.fee;
    const adminFixedFee = adminFeeOpt.fixedFee || 0;
    
    // Programs Fee
    const selectedPrograms = platform.programs.filter(p => activePrograms.includes(p.id));
    const programsFeePercent = selectedPrograms.reduce((acc, curr) => acc + curr.fee, 0);
    
    const paymentFeePercent = platform.paymentFee;
    
    const totalPlatformFeePercent = adminFeePercent + programsFeePercent + paymentFeePercent;
    
    const discountedPrice = pPrice * (1 - sDisc / 100); 
    const finalCustomerPrice = Math.max(0, discountedPrice - vRp);
    
    const feeBasis = discountedPrice;
    
    const adminFeeRp = (feeBasis * (adminFeePercent / 100)) + adminFixedFee;
    const programsFeeRp = feeBasis * (programsFeePercent / 100);
    const paymentFeeRp = feeBasis * (paymentFeePercent / 100);
    const totalPlatformFeeRp = adminFeeRp + programsFeeRp + paymentFeeRp;
    
    // Tax Calculation
    let taxRp = 0;
    if (taxType === "umkm") {
      taxRp = finalCustomerPrice * 0.005; // 0.5%
    } else if (taxType === "ppn") {
      taxRp = finalCustomerPrice * 0.12; // 12%
    }

    const netRevenue = finalCustomerPrice - totalPlatformFeeRp - taxRp;
    const netProfit = netRevenue - pCogs;
    
    const marginPercent = finalCustomerPrice > 0 ? (netProfit / finalCustomerPrice) * 100 : 0;
    
    return {
      discountedPrice,
      finalCustomerPrice,
      adminFeePercent, adminFeeRp,
      programsFeePercent, programsFeeRp,
      paymentFeePercent, paymentFeeRp,
      totalPlatformFeePercent, totalPlatformFeeRp,
      taxRp,
      netRevenue,
      netProfit,
      marginPercent
    };
  }, [platform, activeTierId, activeCategory, sellingPrice, cogs, shopDiscountPercent, liveVoucherRp, activePrograms, taxType]);

  const value = {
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
    savedSimulations, saveSimulation, deleteSimulation
  };

  return <SimulatorContext.Provider value={value}>{children}</SimulatorContext.Provider>;
}

export function useSimulator() {
  const context = useContext(SimulatorContext);
  if (!context) {
    throw new Error("useSimulator must be used within a SimulatorProvider");
  }
  return context;
}
