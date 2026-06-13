import React, { useState, useMemo } from "react";
import { formatRp } from "../../lib/utils";
import { CreditCard, PackageX, SmartphoneNfc, ShieldAlert } from "lucide-react";
import { useSimulator } from "../../context/SimulatorContext";

export function PaymentRisk() {
  const { sellingPrice, cogs } = useSimulator();
  
  // MDR
  const [mdrPercent, setMdrPercent] = useState<number | "">(0.7); // standard QRIS is 0.7%, some ewallets 1.5%
  const [paymentFlatFee, setPaymentFlatFee] = useState<number | "">(4000); // e.g., virtual account transfer fee

  // COD Risk
  const [codReturnRateRate, setCodReturnRateRate] = useState<number | "">(5); // 5% chance of return
  const [shippingCostReturn, setShippingCostReturn] = useState<number | "">(35000); // Cost of return shipping borne by seller
  const [packagingLoss, setPackagingLoss] = useState<number | "">(3000); // Lost box/polymailer

  const calc = useMemo(() => {
    const sPrice = typeof sellingPrice === "number" ? sellingPrice : 0;
    const pCogs = typeof cogs === "number" ? cogs : 0;
    
    // Payment Fees
    const pRate = typeof mdrPercent === "number" ? mdrPercent / 100 : 0;
    const mdrFeeRp = sPrice * pRate;
    const flatFee = typeof paymentFlatFee === "number" ? paymentFlatFee : 0;
    const totalPaymentGatewayFee = mdrFeeRp + flatFee;

    // Normal successful order
    const netRevenueSuccess = sPrice - totalPaymentGatewayFee;
    const netProfitSuccess = netRevenueSuccess - pCogs;

    // COD Risk Factor
    // Expected Value Math
    // Pr(Success) = 1 - r
    // Pr(Return) = r
    // Value(Success) = Profit success
    // Value(Return) = - (shippingReturn + packagingLoss) (assume COGS is recovered, item put back to stock)
    const r = typeof codReturnRateRate === "number" ? codReturnRateRate / 100 : 0;
    const sReturnCost = typeof shippingCostReturn === "number" ? shippingCostReturn : 0;
    const pLoss = typeof packagingLoss === "number" ? packagingLoss : 0;
    
    const costOfOneReturn = sReturnCost + pLoss;
    
    // Spread the risk over all items sold. Every successful item must pay for the fraction of returns.
    // Loss per shipped item = r * costOfOneReturn
    
    // "Safe limit" logic: The risk premium per item sold
    // To maintain profit, seller needs to add "Risk Premium" to price.
    // Risk Premium = (r / (1 - r)) * costOfOneReturn
    const riskPremiumPerItem = r < 1 ? (r / (1 - r)) * costOfOneReturn : 0;
    
    const trueExpectedProfit = netProfitSuccess - riskPremiumPerItem;

    return {
      mdrFeeRp, flatFee, totalPaymentGatewayFee,
      netRevenueSuccess, netProfitSuccess,
      costOfOneReturn, riskPremiumPerItem, trueExpectedProfit,
      r
    };
  }, [sellingPrice, cogs, mdrPercent, paymentFlatFee, codReturnRateRate, shippingCostReturn, packagingLoss]);

  return (
    <div className="p-6 overflow-y-auto w-full h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Risiko Payment & Retur COD</h2>
        <p className="text-sm text-slate-500 mt-1">
          Hitung potongan biaya Payment Gateway non-marketplace dan cadangan premi risiko paket Return to Sender (RTS) untuk penjualan COD.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Inputs */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="card space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">Penjualan Dasar</h3>
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-slate-500">Harga Jual (AOV)</span>
              <span className="font-bold text-slate-800">{formatRp(typeof sellingPrice === 'number' ? sellingPrice : 0)}</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-slate-500">Modal HPP</span>
              <span className="font-bold text-slate-800">{formatRp(typeof cogs === 'number' ? cogs : 0)}</span>
            </div>
            <p className="text-[10px] text-slate-400">Harga dan HPP disinkronkan dari Simulator Utama.</p>
          </div>

          <div className="card bg-blue-50/30 border-blue-200 space-y-4">
            <h3 className="text-sm font-bold text-indigo-900 flex items-center gap-2 border-b border-blue-200 pb-2">
              <SmartphoneNfc size={16} />
              Potongan Digital (Payment Gateway)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="input-group">
                <label className="label-sm text-indigo-700">MDR Rate via %</label>
                <input type="number" value={mdrPercent} onChange={e => setMdrPercent(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-indigo-200" placeholder="0.7" />
              </div>
              <div className="input-group">
                <label className="label-sm text-indigo-700">Flat Fee Transaksi (Rp)</label>
                <input type="number" value={paymentFlatFee} onChange={e => setPaymentFlatFee(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-indigo-200" placeholder="4000" />
              </div>
            </div>
            <p className="text-[10px] text-slate-500 italic">Tip: QRIS 0.7%, DANA/ShopeePay 1.5%, VA ~Rp4000 flat.</p>
          </div>

          <div className="card bg-red-50/30 border-red-200 space-y-4">
            <h3 className="text-sm font-bold text-red-800 flex items-center gap-2 border-b border-red-200 pb-2">
              <PackageX size={16} />
              Estimasi Risiko Retur COD (RTS)
            </h3>
            <div className="input-group">
              <label className="label-sm text-red-700">Peluang Paket Retur (%)</label>
              <input type="number" value={codReturnRateRate} onChange={e => setCodReturnRateRate(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-red-200" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="input-group">
                <label className="label-sm text-red-700 flex items-center justify-between">
                  <span>Ongkir Balik (Rp)</span>
                </label>
                <input type="number" value={shippingCostReturn} onChange={e => setShippingCostReturn(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-red-200" />
              </div>
              <div className="input-group">
                <label className="label-sm text-red-700">Rugi Label & Lakban (Rp)</label>
                <input type="number" value={packagingLoss} onChange={e => setPackagingLoss(e.target.value === "" ? "" : Number(e.target.value))} className="input-field border-red-200" />
              </div>
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="card relative overflow-hidden">
             <h2 className="text-sm font-bold mb-4 border-b pb-2 flex items-center gap-2">
               <CreditCard size={16} className="text-slate-500" />
               Kondisi Lunas Normal (Website/Non-Markerplace)
             </h2>
             <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Omset</span>
                  <span>{formatRp(typeof sellingPrice === 'number' ? sellingPrice : 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">MDR Gateways ({typeof mdrPercent === 'number' ? mdrPercent : 0}%)</span>
                  <span className="text-red-500">- {formatRp(calc.mdrFeeRp)}</span>
                </div>
                <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Biaya Virtual Acc / Flat</span>
                  <span className="text-red-500">- {formatRp(calc.flatFee)}</span>
                </div>
                <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
                  <span className="text-slate-500">HPP</span>
                  <span className="text-slate-500">- {formatRp(typeof cogs === 'number' ? cogs : 0)}</span>
                </div>
                <div className="flex justify-between font-semibold pt-1">
                  <span className="text-slate-800">Untung Sebelum COD</span>
                  <span className="text-emerald-600">{formatRp(calc.netProfitSuccess)}</span>
                </div>
             </div>
          </div>

          <div className="card bg-red-50 border-red-200 overflow-hidden h-full flex flex-col justify-between">
             <h2 className="text-sm font-bold border-b border-red-200 pb-2 text-red-900 flex items-center gap-2 mb-4">
                <ShieldAlert size={16} />
                Analisa Risiko COD ({typeof codReturnRateRate === 'number' ? codReturnRateRate : 0}%)
             </h2>
             <div className="space-y-4">
                <div className="text-xs text-red-800 leading-relaxed">
                  Jika 1 paket COD ditolak, Anda rugi <strong className="font-bold">{formatRp(calc.costOfOneReturn)}</strong> (Ongkir + Lakban).
                </div>
                <div className="bg-white rounded p-4 border border-red-100">
                  <div className="label-sm text-red-500">Beban Asuransi Mandiri</div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-700">Premium Per Paket Sukses:</span>
                    <span className="font-bold text-red-600">- {formatRp(calc.riskPremiumPerItem)}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 leading-tight">
                    Setiap paket sukses harus mensubsidi kerugian retur. Tambahkan biaya ini ke HPP atau mark-up harga jual Anda!
                  </p>
                </div>
                
                <div className="flex justify-between items-end border-t border-red-200 pt-4">
                  <div>
                    <div className="label-sm text-red-800">Ekspektasi Untung Realistis COD</div>
                    <div className="text-[11px] text-red-600 font-medium">Net Profit - Premium Risiko</div>
                  </div>
                  <div className="value-display text-slate-900 text-2xl">
                    {formatRp(calc.trueExpectedProfit)}
                  </div>
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}
