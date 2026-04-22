import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from 'better-sqlite3';
import cors from 'cors';

const db = new Database('cpt-lao.db');

// Setup Schema
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    currency TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS journals (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    ref_no TEXT NOT NULL,
    description TEXT NOT NULL,
    project_zone TEXT
  );

  CREATE TABLE IF NOT EXISTS journal_entries (
    id TEXT PRIMARY KEY,
    journal_id TEXT NOT NULL,
    account_id TEXT NOT NULL,
    debit REAL DEFAULT 0,
    credit REAL DEFAULT 0,
    FOREIGN KEY (journal_id) REFERENCES journals(id),
    FOREIGN KEY (account_id) REFERENCES accounts(id)
  );
`);

// Seed default chart of accounts if empty
const count = db.prepare('SELECT COUNT(*) as count FROM accounts').get() as { count: number };
if (count.count === 0) {
  const insertAccount = db.prepare('INSERT INTO accounts (id, code, name, type, currency) VALUES (?, ?, ?, ?, ?)');
  const accounts = [
    ['acc_1100', '1100', 'ເງິນສົດໃນມື', 'Asset', 'THB'],
    ['acc_1101', '1101', 'ບັນຊີທະນາຄານ (Ai Num)', 'Asset', 'THB'],
    ['acc_1200', '1200', 'ລູກໜີ້ການຄ້າ', 'Asset', 'THB'],
    ['acc_2100', '2100', 'ເຈົ້າໜີ້ການຄ້າ / ຜູ້ຮັບເໝົາ', 'Liability', 'THB'],
    ['acc_3100', '3100', 'ທຶນກໍ່ສ້າງ (ອ້າຍອັນ)', 'Equity', 'THB'],
    ['acc_4100', '4100', 'ລາຍຮັບຄ່າເຊົ່າສະຖານທີ່/ຈອງ', 'Revenue', 'THB'],
    ['acc_5100', '5100', 'ຄ່າກໍ່ສ້າງ - ໂຄງສ້າງຫຼັກ', 'Expense', 'THB'],
    ['acc_5200', '5200', 'ຄ່າແຮງງານຊ່າງ', 'Expense', 'THB'],
    ['acc_5300', '5300', 'ຄ່າບໍລິຫານຈັດການທົ່ວໄປ', 'Expense', 'THB']
  ];
  
  const insertJournal = db.prepare('INSERT INTO journals (id, date, ref_no, description, project_zone) VALUES (?, ?, ?, ?, ?)');
  const insertEntry = db.prepare('INSERT INTO journal_entries (id, journal_id, account_id, debit, credit) VALUES (?, ?, ?, ?, ?)');

  const transaction = db.transaction(() => {
    for (const acc of accounts) insertAccount.run(acc);
    
    // Seed Sample Data
    insertJournal.run('jnl_1', '2026-03-01', 'DEP-001', 'ຖອນເງິນຈາກບັນຊີກອງກາງ (ອ້າຍອັນປະກອບທຶນ)', null);
    insertEntry.run('je_1_1', 'jnl_1', 'acc_1101', 500000, 0);
    insertEntry.run('je_1_2', 'jnl_1', 'acc_3100', 0, 500000);

    insertJournal.run('jnl_2', '2026-03-10', 'EXP-001', 'ຊຳລະຄ່າຄອນກຣີດເທພື້ນ ໂຊນ A2', 'Zone A2');
    insertEntry.run('je_2_1', 'jnl_2', 'acc_5100', 68000, 0);
    insertEntry.run('je_2_2', 'jnl_2', 'acc_1101', 0, 68000);

    insertJournal.run('jnl_3', '2026-04-01', 'PAY-001', 'ຊຳລະຄ່າແຮງງານຊ່າງ ກິໂນ ໂຊນ A2', 'Zone A2');
    insertEntry.run('je_3_1', 'jnl_3', 'acc_5200', 50000, 0);
    insertEntry.run('je_3_2', 'jnl_3', 'acc_1101', 0, 50000);

    insertJournal.run('jnl_4', '2026-04-15', 'REC-001', 'ຮັບເງິນມັດຈຳຄ່າຈອງລັອກ ໂຊນ A', 'Zone A');
    insertEntry.run('je_4_1', 'jnl_4', 'acc_1100', 15000, 0);
    insertEntry.run('je_4_2', 'jnl_4', 'acc_4100', 0, 15000);
  });
  transaction();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Accounts
  app.get("/api/accounts", (req, res) => {
    const accounts = db.prepare('SELECT * FROM accounts ORDER BY code ASC').all();
    res.json(accounts);
  });

  // Journal Entries
  app.post("/api/journals", (req, res) => {
    const { date, ref_no, description, project_zone, entries } = req.body;
    
    // Validate Double-Entry Math
    let totalDebit = 0;
    let totalCredit = 0;
    for (const entry of entries) {
      totalDebit += entry.debit || 0;
      totalCredit += entry.credit || 0;
    }

    // Keep precision to 2 decimal places to avoid floating point issues
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return res.status(400).json({ error: "Debits and Credits must be equal." });
    }

    const journalId = 'jnl_' + Date.now().toString() + Math.random().toString(36).substring(7);

    const transaction = db.transaction(() => {
      db.prepare('INSERT INTO journals (id, date, ref_no, description, project_zone) VALUES (?, ?, ?, ?, ?)').run(
        journalId, date, ref_no, description, project_zone || null
      );

      const insertEntry = db.prepare('INSERT INTO journal_entries (id, journal_id, account_id, debit, credit) VALUES (?, ?, ?, ?, ?)');
      for (const entry of entries) {
        const entryId = 'je_' + Date.now().toString() + Math.random().toString(36).substring(7);
        insertEntry.run(entryId, journalId, entry.account_id, entry.debit || 0, entry.credit || 0);
      }
    });

    try {
      transaction();
      res.json({ status: "success", journalId });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/transactions", (req, res) => {
    const query = `
      SELECT j.id, j.date, j.ref_no, j.description, j.project_zone,
             je.debit, je.credit, a.name as account_name, a.code as account_code
      FROM journals j
      JOIN journal_entries je ON j.id = je.journal_id
      JOIN accounts a ON je.account_id = a.id
      ORDER BY j.date DESC, j.id DESC
    `;
    const results = db.prepare(query).all();
    res.json(results);
  });

  // Calculate Balances / Dashboard Data
  app.get("/api/dashboard", (req, res) => {
    // Basic sums
    const income = db.prepare(`
      SELECT SUM(je.credit) - SUM(je.debit) as balance
      FROM journal_entries je
      JOIN accounts a ON je.account_id = a.id
      WHERE a.type = 'Revenue'
    `).get() as any;

    const expenses = db.prepare(`
      SELECT SUM(je.debit) - SUM(je.credit) as balance
      FROM journal_entries je
      JOIN accounts a ON je.account_id = a.id
      WHERE a.type = 'Expense'
    `).get() as any;

    res.json({
      revenue: income.balance || 0,
      expenses: expenses.balance || 0,
      netIncome: (income.balance || 0) - (expenses.balance || 0)
    });
  });

  // Ledger summary
  app.get("/api/ledger", (req, res) => {
      const query = `
      SELECT a.id, a.code, a.name, a.type, 
             SUM(je.debit) as total_debit, 
             SUM(je.credit) as total_credit
      FROM accounts a
      LEFT JOIN journal_entries je ON a.id = je.account_id
      GROUP BY a.id, a.code, a.name, a.type
      ORDER BY a.code ASC
      `;
      const ledger = db.prepare(query).all();
      res.json(ledger);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // app.get('*', ...) is needed for React Router History API fallback in Express v4
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();