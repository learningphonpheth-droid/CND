import { useEffect, useState } from "react";
import { fetchLedger } from "../lib/api";
import clsx from "clsx";

export function Ledger() {
  const [ledger, setLedger] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLedger().then(res => {
      setLedger(res);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນຜັງບັນຊີ...</div>;

  const formatCurrency = (val: number | null) => 
    new Intl.NumberFormat('en-US', { style: 'decimal', minimumFractionDigits: 2 }).format(val || 0);

  const getTypeNameLao = (type: string) => {
    switch(type) {
      case 'Asset': return 'ຊັບສິນ';
      case 'Liability': return 'ໜີ້ສິນ';
      case 'Equity': return 'ທຶນ';
      case 'Revenue': return 'ລາຍຮັບ';
      case 'Expense': return 'ລາຍຈ່າຍ';
      default: return type;
    }
  };

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">ຜັງບັນຊີ ແລະ ຍອດແຍກປະເພດ</h1>
        <p className="text-slate-500 mt-1">ຍອດເຫຼືອໃນແຕ່ລະບັນຊີ ຈະຖືກຄິດໄລ່ອັດຕະໂນມັດຕາມຫຼັກການບັນຊີຄູ່.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                <th className="py-4 px-6">ລະຫັດ</th>
                <th className="py-4 px-6">ຊື່ບັນຊີ</th>
                <th className="py-4 px-6">ໝວດ</th>
                <th className="py-4 px-6 text-right">ລວມເດບິດ (ເຂົ້າ)</th>
                <th className="py-4 px-6 text-right">ລວມເຄຣດິດ (ອອກ)</th>
                <th className="py-4 px-6 text-right">ຍອດເຫຼືອປັດຈຸບັນ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledger.map((acc, i) => {
                const isDebitNormal = acc.type === 'Asset' || acc.type === 'Expense';
                const balance = isDebitNormal ? (acc.total_debit - acc.total_credit) : (acc.total_credit - acc.total_debit);
                
                return (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6 font-mono text-slate-500">{acc.code}</td>
                    <td className="py-4 px-6 font-medium text-slate-900">{acc.name}</td>
                    <td className="py-4 px-6 text-slate-500">
                      <span className={clsx(
                        "px-2 py-1 rounded text-xs font-medium",
                        acc.type === 'Asset' && "bg-blue-100 text-blue-700",
                        acc.type === 'Liability' && "bg-orange-100 text-orange-700",
                        acc.type === 'Equity' && "bg-purple-100 text-purple-700",
                        acc.type === 'Revenue' && "bg-emerald-100 text-emerald-700",
                        acc.type === 'Expense' && "bg-rose-100 text-rose-700"
                      )}>
                        {getTypeNameLao(acc.type)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right text-slate-600 font-mono">
                      {formatCurrency(acc.total_debit)}
                    </td>
                    <td className="py-4 px-6 text-right text-slate-600 font-mono">
                      {formatCurrency(acc.total_credit)}
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-slate-900 font-mono">
                      {formatCurrency(balance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
