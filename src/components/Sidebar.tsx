import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, BookOpen, PlusCircle } from "lucide-react";
import clsx from "clsx";

export function Sidebar() {
  const location = useLocation();

  const links = [
    { name: "ພາບລວມ", href: "/", icon: LayoutDashboard },
    { name: "ບັນທຶກລາຍການໃໝ່", href: "/transaction/new", icon: PlusCircle },
    { name: "ຜັງບັນຊີ (Ledger)", href: "/ledger", icon: BookOpen },
    { name: "ລາຍການເຄື່ອນໄຫວ", href: "/transactions", icon: FileText },
  ];

  return (
    <div className="w-64 bg-[#0A192F] text-slate-300 min-h-screen flex flex-col border-r border-slate-800">
      <div className="h-16 flex items-center px-6 border-b border-slate-700/50">
        <div className="flex items-center gap-2 text-white font-bold text-xl tracking-tight">
          <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center">
             <span className="text-white text-sm">CPT</span>
          </div>
          CPT-PRO
        </div>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.href;
          return (
            <Link
              key={link.name}
              to={link.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                isActive 
                  ? "bg-blue-600/10 text-blue-400" 
                  : "hover:bg-slate-800/50 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5" />
              {link.name}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-700/50 text-xs text-slate-500">
        <p>ລະບົບບັນຊີ ຕະຫຼາດຈັນເພັນທາວ</p>
        <p>ລຸ້ນ 2.0 (ພາສາລາວ)</p>
      </div>
    </div>
  );
}
