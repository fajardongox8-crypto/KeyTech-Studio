import React from "react";
import { Info, Calculator, TrendingUp, Tags, Target, Box, AlertTriangle, Lightbulb, CheckCircle2, PlayCircle, BarChart3, CreditCard } from "lucide-react";

export function TutorialGuide() {
  const steps = [
    {
      id: "simulator",
      icon: <Calculator className="text-blue-500" size={24} />,
      title: "1. Kalkulator Profitabilitas",
      description: "Fitur utama untuk simulasi jualan di marketplace & luar platform.",
      details: [
        "Masukkan Harga Jual dan Modal (HPP).",
        "Pilih Marketplace (Shopee, Tokopedia, TikTok) atau Luar Platform (MDR QRIS/VA transfer).",
        "Atur Detektor Pajak (UMKM 0.5% atau PPN 12%) jika omzet mengharuskan kepatuhan pajak.",
        "Aplikasi akan menghitung detail potongan admin, fee layanan, pajak, dan Profit Bersih yang Anda terima.",
        "Gunakan 'Simulator Perang Harga' untuk mengecek margin jika Anda ikut membanting harga menyamai kompetitor.",
        "Gunakan fitur 'Mode Bandingkan' untuk melihat perbedaan profit bersandingan dengan marketplace lain."
      ]
    },
    {
      id: "reverse",
      icon: <TrendingUp className="text-indigo-500" size={24} />,
      title: "2. Auto-Pricing (BEP)",
      description: "Hitung harga jual ideal dari target profit yang diinginkan.",
      details: [
        "Masukkan Modal (HPP).",
        "Masukkan Target Margin (misal: ingin untung 30%).",
        "Aplikasi akan secara otomatis merekomendasikan Harga Jual yang tepat, dengan memperhitungkan potongan marketplace secara mundur (reverse calculation)."
      ]
    },
    {
      id: "pnl",
      icon: <BarChart3 className="text-emerald-500" size={24} />,
      title: "3. Laporan Bulanan (P&L)",
      description: "Konsolidasi pengeluaran dan pemasukan bulanan toko.",
      details: [
        "Masukkan total omzet (pendapatan kotor bulanan).",
        "Masukkan rata-rata % potongan marketplace, dan rata-rata diskon toko yang diberikan.",
        "Masukkan biaya operasional tetap: Gaji Karyawan, Biaya Iklan (Ads), Sewa Gudang/Ruko, Kuota/Listrik, dll.",
        "Anda akan melihat status P&L (Profit and Loss) riil, apakah akhir bulan toko sebenarnya cuan atau malah nombok untuk bayar gaji."
      ]
    },
    {
      id: "campaign",
      icon: <Tags className="text-orange-500" size={24} />,
      title: "4. Evaluasi ROI Campaign",
      description: "Cek kelayakan sebelum ikut Mega Campaign (11.11, Payday).",
      details: [
        "Masukkan biaya slot pendaftaran campaign (jika ada).",
        "Masukkan harga syarat diskon yang diminta platform.",
        "Analisis apakah ikut campaign hanya akan 'jual keringat' (terjual banyak tapi profit mepet) atau malah boncos."
      ]
    },
    {
      id: "live",
      icon: <PlayCircle className="text-pink-500" size={24} />,
      title: "5. Target Penjualan Live / Affiliate",
      description: "Simulasi kerugian diskon dan komisi live streaming.",
      details: [
        "Tentukan komisi untuk Affiliate / Kreator (%).",
        "Masukkan biaya ekstra untuk operasional live streaming (host, pulsa, sampel produk).",
        "Hasilnya akan menunjukkan berapa Minimal Pcs Terjual agar live streaming tidak rugi (BEP)."
      ]
    },
    {
      id: "bundling",
      icon: <Box className="text-purple-500" size={24} />,
      title: "6. Simulator Bundling",
      description: "Atur strategi Beli 2 Diskon 10% atau Paket Hemat.",
      details: [
        "Bandingkan keuntungan menjual ecer satu per satu VS keuntungan menjual langsung dalam jumlah paket.",
        "Pantau Peringatan HPP agar diskon bundling Anda tidak menabrak modal."
      ]
    },
    {
      id: "deadstock",
      icon: <AlertTriangle className="text-red-500" size={24} />,
      title: "7. Stok Mati / Liquidator",
      description: "Strategi cuci gudang untuk produk susah laku.",
      details: [
        "Masukkan jumlah stok mati (dead stock) yang tidak bergerak lebih dari 3 bulan.",
        "Sistem akan menyarankan harga terbawah (break-even atau rugi sedikit) agar uang modal bisa berputar kembali."
      ]
    },
    {
      id: "restock",
      icon: <Target className="text-cyan-500" size={24} />,
      title: "8. Alarm Restock Gudang",
      description: "Hitung waktu optimal pemesanan ulang (Reorder Point).",
      details: [
        "Masukkan Rata-rata barang terjual per hari.",
        "Masukkan Lead Time (Berapa hari pengiriman dari supplier sampai ke gudang Anda).",
        "Tentukan Safety Stock (stok berjaga-jaga jika pengiriman telat).",
        "Sistem akan memberitahu saat sisa stok di angka berapa Anda sudah harus order barang lagi."
      ]
    },
    {
      id: "payment",
      icon: <CreditCard className="text-rose-500" size={24} />,
      title: "9. Risiko Retur COD (RTS)",
      description: "Minimalisir kerugian akibat paket COD gagal kirim.",
      details: [
        "Masukkan rata-rata % retur COD (Return to Sender) pada toko Anda.",
        "Masukkan biaya ongkir retur / kerugian packaging rusak per paket.",
        "Sistem menghitung kerugian kasat mata yang sering terabaikan agar Harga Jual dapat dikoreksi untuk menutupi risiko ini."
      ]
    },
    {
      id: "ads",
      icon: <Lightbulb className="text-yellow-500" size={24} />,
      title: "10. Target Break-Even Ads",
      description: "Panduan budget iklan agar tidak boncos.",
      details: [
        "Hitung batas maksimal CPA (Cost Per Action/Acquisition) dan batas ROAS (Return On Ad Spend).",
        "Gunakan patokan maksimal CPA ini sebagai panduan saat beriklan di Shopee Ads, Tokopedia TopAds, atau TikTok Ads."
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Header */}
      <div className="bg-indigo-600 text-white p-8 pb-12 shrink-0">
        <h1 className="text-3xl font-black mb-3">Panduan Penggunaan Pemula</h1>
        <p className="text-indigo-100 max-w-2xl text-lg opacity-90">
          Selamat datang di SellerOS Pro! Pelajari cara menggunakan semua modul perhitungan 
          di dalam aplikasi ini untuk memaksimalkan cuan toko online Anda dan mencegah kebocoran finansial.
        </p>
      </div>

      <div className="max-w-4xl mx-auto w-full px-6 -mt-8 pb-12">
        <div className="space-y-6">
          {steps.map((step) => (
            <div key={step.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transform transition hover:-translate-y-1 hover:shadow-md duration-300">
              <div className="p-6 md:p-8">
                <div className="flex items-start gap-5">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 shrink-0 mt-1">
                    {step.icon}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">{step.title}</h2>
                    <p className="text-slate-600 font-medium mb-4">{step.description}</p>
                    
                    <ul className="space-y-3">
                      {step.details.map((detail, idx) => (
                        <li key={idx} className="flex gap-3 text-slate-600 text-sm">
                          <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                          <span className="leading-relaxed">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Closing card */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <h3 className="text-lg font-bold text-blue-900 mb-2">Siap untuk Menghitung Profit?</h3>
          <p className="text-blue-800 text-sm max-w-lg mx-auto leading-relaxed">
            Pilih menu di sidebar sebelah kiri untuk mulai menggunakan kalkulator. 
            Direkomendasikan untuk memulainya dari "Kalkulator Profitabilitas" atau "Beranda Dashboard".
          </p>
        </div>
      </div>
    </div>
  );
}
