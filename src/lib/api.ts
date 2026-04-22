export const API_URL = '/api';

export const fetchAccounts = async () => {
  const res = await fetch(`${API_URL}/accounts`);
  return res.json();
};

export const fetchDashboard = async () => {
  const res = await fetch(`${API_URL}/dashboard`);
  return res.json();
};

export const fetchLedger = async () => {
  const res = await fetch(`${API_URL}/ledger`);
  return res.json();
};

export const fetchTransactions = async () => {
  const res = await fetch(`${API_URL}/transactions`);
  return res.json();
};

export const createTransaction = async (data: any) => {
  const res = await fetch(`${API_URL}/journals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create transaction');
  }
  return res.json();
};
