import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./pages/Dashboard";
import { Ledger } from "./pages/Ledger";
import { Transactions } from "./pages/Transactions";
import { NewTransaction } from "./pages/NewTransaction";

export default function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
        <Sidebar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/ledger" element={<Ledger />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/transaction/new" element={<NewTransaction />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
