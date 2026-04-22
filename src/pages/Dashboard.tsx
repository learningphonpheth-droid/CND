import { useEffect, useState } from "react";
import { fetchDashboard } from "../lib/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Wallet, TrendingUp, TrendingDown } from "lucide-react";

export function Dashboard() {
  const [data, setData] = useState({ revenue: 0, expenses: 0, netIncome: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard().then(res => {
      setData(res);
      setLoading(false);
    });
  }, []);

  const chartData = [
    { name: 'ລາຍຮັບ', value: data.revenue, fill: '#10b981' },
    { name: 'ລາຍຈ່າຍ', value: data.expenses, fill: '#ef4444' },
    { name: 'ກຳໄລສຸດທິ', value: data.netIncome, fill: '#3b82f6' }
  ];

  if (loading) return <div className="p-8 text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນ...</div>;

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'THB' }).format(val);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">ພາບລວມສະຖານະການເງິນ</h1>
        <p className="text-slate-500 mt-1">ສະຫຼຸບຂໍ້ມູນການເງິນຂອງໂຄງການ ຕະຫຼາດຈັນເພັນທາວ ແບບ Real-time (ສະກຸນເງິນຫຼັກ: THB)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">ລາຍຮັບທັງໝົດ</p>
              <p className="text-3xl font-bold text-emerald-600 mt-2">{formatCurrency(data.revenue)}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
               <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">ລາຍຈ່າຍທັງໝົດ</p>
              <p className="text-3xl font-bold text-rose-600 mt-2">{formatCurrency(data.expenses)}</p>
            </div>
            <div className="p-3 bg-rose-50 rounded-lg">
               <TrendingDown className="w-6 h-6 text-rose-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">ກຳໄລ (ຍອດເຫຼືອສຸດທິ)</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{formatCurrency(data.netIncome)}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
               <Wallet className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">ກຣາຟສະຫຼຸບການເງິນ</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(value) => `${value / 1000}k`} />
              <Tooltip cursor={{fill: '#f1f5f9'}} formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
