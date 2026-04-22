import React, { useEffect, useState } from "react";
import { fetchAccounts, createTransaction } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { Save, Plus, Trash2 } from "lucide-react";

export function NewTransaction() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [refNo, setRefNo] = useState("");
  const [desc, setDesc] = useState("");
  const [entries, setEntries] = useState([
    { account_id: "", debit: "", credit: "" },
    { account_id: "", debit: "", credit: "" },
  ]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAccounts().then(setAccounts);
  }, []);

  const handleEntryChange = (i: number, field: string, val: string) => {
    const newEntries: any = [...entries];
    newEntries[i][field] = val;
    setEntries(newEntries);
  };

  const addEntry = () => setEntries([...entries, { account_id: "", debit: "", credit: "" }]);
  const removeEntry = (i: number) => setEntries(entries.filter((_, idx) => idx !== i));

  const totalDebit = entries.reduce((sum, e) => sum + (parseFloat(e.debit) || 0), 0);
  const totalCredit = entries.reduce((sum, e) => sum + (parseFloat(e.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isBalanced) {
      setError("ຍອດເດບິດ ແລະ ເຄຣດິດ ຕ້ອງເທົ່າກັນ ແລະ ໃຫຍ່ກວ່າ 0.");
      return;
    }

    try {
      await createTransaction({
        date,
        ref_no: refNo,
        description: desc,
        entries: entries.map(e => ({
          account_id: e.account_id,
          debit: parseFloat(e.debit) || 0,
          credit: parseFloat(e.credit) || 0
        }))
      });
      navigate('/transactions');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">ບັນທຶກລາຍການບັນຊີໃໝ່</h1>
          <p className="text-slate-500 mt-1">ເພີ່ມລາຍການເຄື່ອນໄຫວໃໝ່ເຂົ້າໃນລະບົບ (Double-entry).</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ວັນທີ</label>
              <input 
                type="date" required value={date} onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ເລກທີເອກະສານ/ອ້າງອີງ</label>
              <input 
                type="text" required value={refNo} onChange={e => setRefNo(e.target.value)} placeholder="ຕົວຢ່າງ: INV-2026-001"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ລາຍລະອຽດທຸລະກຳ</label>
              <input 
                type="text" required value={desc} onChange={e => setDesc(e.target.value)} placeholder="ຄຳອະທິບາຍລາຍຈ່າຍ/ຮັບ"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
            <table className="w-full text-left text-sm pb-4">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                  <th className="py-3 px-4 w-1/2">ບັນຊີ</th>
                  <th className="py-3 px-4 w-1/4">ເດບິດ (ເຂົ້າ)</th>
                  <th className="py-3 px-4 w-1/4">ເຄຣດິດ (ອອກ)</th>
                  <th className="py-3 px-4 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry, i) => (
                  <tr key={i} className="bg-white">
                    <td className="py-3 px-4">
                      <select 
                        required value={entry.account_id} onChange={e => handleEntryChange(i, 'account_id', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                      >
                        <option value="">ກະລຸນາເລືອກບັນຊີ</option>
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>{acc.code} - {acc.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <input 
                        type="number" step="0.01" min="0" placeholder="0.00"
                        value={entry.debit} onChange={e => handleEntryChange(i, 'debit', e.target.value)} disabled={parseFloat(entry.credit) > 0}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm text-right"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input 
                        type="number" step="0.01" min="0" placeholder="0.00"
                        value={entry.credit} onChange={e => handleEntryChange(i, 'credit', e.target.value)} disabled={parseFloat(entry.debit) > 0}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm text-right"
                      />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button type="button" onClick={() => removeEntry(i)} className="p-1.5 text-slate-400 hover:text-rose-500 rounded bg-slate-50 hover:bg-rose-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50/50 border-t border-slate-200">
                  <td className="py-4 px-4 font-medium text-slate-700 text-right">ລວມທັງໝົດ:</td>
                  <td className="py-4 px-4 text-right font-mono font-medium text-slate-900">{totalDebit.toFixed(2)}</td>
                  <td className="py-4 px-4 text-right font-mono font-medium text-slate-900">{totalCredit.toFixed(2)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
            
            <div className="px-4 py-3 bg-white border-t border-slate-200">
              <button type="button" onClick={addEntry} className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700">
                <Plus className="w-4 h-4" /> ເພີ່ມແຖວ
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              {!isBalanced && (totalDebit > 0 || totalCredit > 0) && (
                <span className="text-rose-500 font-medium">ຍອດຜິດດ່ຽງ: {Math.abs(totalDebit - totalCredit).toFixed(2)}</span>
              )}
              {isBalanced && (
                 <span className="text-emerald-500 font-medium flex items-center gap-1">ດຸ່ນດ່ຽງແລ້ວ</span>
              )}
            </div>
            <button 
              type="submit" 
              disabled={!isBalanced}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
              <Save className="w-5 h-5" />
              ບັນທຶກລາຍການ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
