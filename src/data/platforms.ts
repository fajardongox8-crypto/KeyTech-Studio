import { PlatformConfig } from "../types";

export const PLATFORMS: PlatformConfig[] = [
  {
    id: "shopee",
    name: "Shopee",
    color: "text-orange-500",
    bgColor: "bg-orange-50",
    tiers: [
      {
        id: "shopee_non_star",
        name: "Non-Star",
        adminFeeOptions: [
          { category: "fashion_beauty", label: "Fashion & Kecantikan", fee: 6.5 },
          { category: "home_living", label: "Rumah Tangga", fee: 5.5 },
          { category: "fmcg", label: "Kebutuhan Sehari-hari", fee: 5.5 },
          { category: "electronics", label: "Elektronik", fee: 4.0 },
          { category: "gadgets", label: "Handphone & Tablet", fee: 3.2 },
          { category: "other", label: "Kategori Lainnya", fee: 4.0 },
        ],
      },
      {
        id: "shopee_star",
        name: "Star / Star+",
        adminFeeOptions: [
          { category: "fashion_beauty", label: "Fashion & Kecantikan", fee: 8.5 },
          { category: "home_living", label: "Rumah Tangga", fee: 7.0 },
          { category: "fmcg", label: "Kebutuhan Sehari-hari", fee: 7.0 },
          { category: "electronics", label: "Elektronik", fee: 5.5 },
          { category: "gadgets", label: "Handphone & Tablet", fee: 4.2 },
          { category: "other", label: "Kategori Lainnya", fee: 5.5 },
        ],
      },
    ],
    programs: [
      { id: "free_shipping_xtra", name: "Gratis Ongkir Xtra", fee: 4.0 },
      { id: "cashback_xtra", name: "Cashback Xtra", fee: 1.4 },
    ],
    paymentFee: 0, // usually bundled in the total or distinct per payment method, assume 0 for simplicity if using standard admin
  },
  {
    id: "tokopedia",
    name: "Tokopedia",
    color: "text-emerald-500",
    bgColor: "bg-emerald-50",
    tiers: [
      {
        id: "tokopedia_regular",
        name: "Regular Merchant",
        adminFeeOptions: [
          { category: "fashion_beauty", label: "Fashion & Kecantikan", fee: 6.5 },
          { category: "home_living", label: "Rumah Tangga", fee: 5.5 },
          { category: "fmcg", label: "Kebutuhan Sehari-hari", fee: 5.5 },
          { category: "electronics", label: "Elektronik", fee: 4.0 },
          { category: "gadgets", label: "Handphone & Tablet", fee: 3.2 },
          { category: "other", label: "Kategori Lainnya", fee: 2.0 },
        ],
      },
      {
        id: "tokopedia_pm_pro",
        name: "Power Merchant / Pro",
        adminFeeOptions: [
          { category: "fashion_beauty", label: "Fashion & Kecantikan", fee: 6.5 },
          { category: "home_living", label: "Rumah Tangga", fee: 5.5 },
          { category: "fmcg", label: "Kebutuhan Sehari-hari", fee: 5.5 },
          { category: "electronics", label: "Elektronik", fee: 4.0 },
          { category: "gadgets", label: "Handphone & Tablet", fee: 3.2 },
          { category: "other", label: "Kategori Lainnya", fee: 2.0 },
        ],
      },
      {
        id: "tokopedia_os",
        name: "Official Store",
        adminFeeOptions: [
          { category: "fashion_beauty", label: "Fashion & Kecantikan", fee: 8.0 },
          { category: "home_living", label: "Rumah Tangga", fee: 7.0 },
          { category: "fmcg", label: "Kebutuhan Sehari-hari", fee: 7.0 },
          { category: "electronics", label: "Elektronik", fee: 5.5 },
          { category: "gadgets", label: "Handphone & Tablet", fee: 4.5 },
          { category: "other", label: "Kategori Lainnya", fee: 4.0 },
        ],
      },
    ],
    programs: [
      { id: "tokopedia_bebas_ongkir", name: "Bebas Ongkir", fee: 4.0 },
    ],
    paymentFee: 0,
  },
  {
    id: "tiktok",
    name: "TikTok Shop",
    color: "text-black",
    bgColor: "bg-gray-100",
    tiers: [
      {
        id: "tiktok_regular",
        name: "Semua Seller",
        adminFeeOptions: [
          { category: "fashion_beauty", label: "Fashion & Kecantikan", fee: 5.0 },
          { category: "home_living", label: "Rumah Tangga", fee: 4.3 },
          { category: "fmcg", label: "Kebutuhan Sehari-hari", fee: 3.5 },
          { category: "electronics", label: "Elektronik", fee: 2.5 },
          { category: "gadgets", label: "Handphone & Tablet", fee: 1.9 },
          { category: "other", label: "Kategori Lainnya", fee: 3.0 },
        ],
      },
    ],
    programs: [
      { id: "tiktok_free_shipping", name: "Program Gratis Ongkir", fee: 3.0 },
    ],
    paymentFee: 2.0, // TikTok has a 2% fixed payment fee + Rp 0? No, usually 2% + flat rate, let's keep as 2% percentage.
  },
  {
    id: "luar_platform",
    name: "Luar Platform (Web/WA)",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    tiers: [
      {
        id: "luar_qris",
        name: "QRIS",
        adminFeeOptions: [
          { category: "all", label: "Semua Kategori", fee: 0.7 }
        ]
      },
      {
        id: "luar_va",
        name: "Virtual Account",
        adminFeeOptions: [
          { category: "all", label: "Semua Kategori", fee: 0, fixedFee: 4000 }
        ]
      },
      {
        id: "luar_manual",
        name: "Transfer Manual",
        adminFeeOptions: [
          { category: "all", label: "Semua Kategori", fee: 0 }
        ]
      }
    ],
    programs: [],
    paymentFee: 0,
  }
];
