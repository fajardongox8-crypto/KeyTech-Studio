export type SellerTier = 
  | "shopee_non_star" 
  | "shopee_star" 
  | "shopee_star_plus" 
  | "sz_mall"
  | "tokopedia_regular" 
  | "tokopedia_pm" 
  | "tokopedia_pm_pro" 
  | "tokopedia_os"
  | "tiktok_regular"
  | "tiktok_local_mall"
  | "luar_qris"
  | "luar_va"
  | "luar_manual";

export type Category = "fashion_beauty" | "home_living" | "electronics" | "gadgets" | "fmcg" | "other" | string;

export interface PlatformConfig {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  tiers: {
    id: SellerTier;
    name: string;
    // Base platform admin fee in percentage (0-100)
    adminFeeOptions: { category: Category; label: string; fee: number; fixedFee?: number }[];
  }[];
  // Optional programs that add percentages
  programs: {
    id: string;
    name: string;
    fee: number; // percentage
  }[];
  // Fixed fees (e.g. fixed payment fee per tx if any, usually integrated in % for some)
  paymentFee: number; // percentage
}
