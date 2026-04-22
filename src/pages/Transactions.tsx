import { useEffect, useState } from "react";
import { fetchTransactions } from "../lib/api";
import { format } from "date-fns";

export function Transactions() {
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions().then(res => {
      setTxs(res);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-slate-500">ກຳລັງໂຫຼດລາຍການ...</div>;

  const formatCurrency = (val: number | null) => 
    new Intl.NumberFormat('en-US', { style: 'decimal', minimumFractionDigits: 2 }).format(val || 0);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">ລາຍການເຄື່ອນໄຫວ (Journal)</h1>
        <p className="text-slate-500 mt-1">ລາຍລະອຽດການບັນທຶກການເງິນທັງໝົດໃນລະບົບແຍກຕາມວັນທີ.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                <th className="py-4 px-6">ວັນທີ</th>
                <th className="py-4 px-6">ເລກທີພາຍໃນ / ອ້າງອີງ</th>
                <th className="py-4 px-6">ບັນຊີ</th>
                <th className="py-4 px-6">ລາຍລະອຽດ</th>
                <th className="py-4 px-6 text-right">ເດບິດ</th>
                <th className="py-4 px-6 text-right">ເຄຣດິດ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txs.map((tx, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 text-slate-600">
                    {format(new Date(tx.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-medium text-slate-900">{tx.ref_no}</div>
                    <div className="text-xs text-slate-400 font-mono">{tx.id.substring(0,12)}...</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-slate-500 font-mono text-xs mr-2">{tx.account_code}</span>
                    <span className="font-medium text-slate-700">{tx.account_name}</span>
                  </td>
                  <td className="py-4 px-6 text-slate-600">{tx.description}</td>
                  <td className="py-4 px-6 text-right font-mono text-emerald-600">
                    {tx.debit > 0 ? formatCurrency(tx.debit) : '-'}
                  </td>
                  <td className="py-4 px-6 text-right font-mono text-blue-600">
                    {tx.credit > 0 ? formatCurrency(tx.credit) : '-'}
                  </td>
                </tr>
              ))}
              {txs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    ບໍ່ພົບລາຍການເຄື່ອນໄຫວ.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
