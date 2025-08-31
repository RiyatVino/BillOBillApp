import axios from 'axios';

const SHEET_ID = '1C00DVY31L58XJFY9HkUeckwYpvu7RMERUCK5INYlLYA';
const API_KEY = 'AIzaSyB8Z2CsQuCI4AeVMqjmb_ScgN54LalKd-s';
const GOOGLE_WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbxRbBU8TwgacXFzfF0BHikRylZOoST12vb4OkZx2SC4gX7wrfOkoRJN1qwubEeORW_HlQ/exec';

const getSheetUrl = (sheetName: string) =>
  `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${sheetName}?key=${API_KEY}`;

// ------------------------
// Types
// ------------------------

export interface ExpenseItem {
  handler: string;
  description: string;
  amount: number;
  billAvailable: string;
  date: string;
}

export interface PaymentEntry {
  owner: string;
  amountPaid: number;
  date: string;
  status: string;
}

export interface SummaryExpense {
  title: string;
  amount: number;
}

export type User = {
  userId: string;
  password: string;
  role: 'admin' | 'user';
};

// ------------------------
// Login Validation with Role
// ------------------------

export async function validateLogin(
  userId: string,
  password: string
): Promise<User | null> {
  const response = await axios.get(getSheetUrl('Users'));
  const rows = response.data.values.slice(1) as string[][];

  for (const [id, pass, role] of rows) {
    if (id === userId && pass === password) {
      return {
        userId: id,
        password: pass,
        role: (role || 'user') as 'admin' | 'user',
      };
    }
  }

  return null;
}

// ------------------------
// Banner Messages
// ------------------------

export async function fetchBannerMessages(): Promise<string[]> {
  const response = await axios.get(getSheetUrl('Banner'));
  return response.data.values.flat();
}

// ------------------------
// Last Month Balance
// ------------------------

export async function fetchLastMonthBalance(): Promise<number> {
  const res = await axios.get(getSheetUrl('Balance'));
  return Number(res.data.values[1][0]);
}

// ------------------------
// Maintenance Incomes
// ------------------------

export async function fetchMaintenancePayments(): Promise<PaymentEntry[]> {
  const res = await axios.get(getSheetUrl('Incomes'));
  const rows = res.data.values.slice(1) as string[][];

  return rows.map((row: string[]) => ({
    owner: row[0] || '',
    amountPaid: Number(row[1] || 0),
    date: row[2] || '',
    status: row[3] || 'Paid', // default to Paid if blank
  }));
}

// ------------------------
// Expense History
// ------------------------

export async function fetchExpenseHistory(): Promise<ExpenseItem[]> {
  const res = await axios.get(getSheetUrl('OverAll Expenses'));
  const rows = res.data.values.slice(1) as string[][];

  return rows.map((row: string[]) => ({
    handler: row[0] || '',
    description: row[1] || '',
    amount: Number(row[2] || 0),
    billAvailable: row[3] || 'No',
    date: row[4] || '',
  }));
}

// ------------------------
// Total Expenses
// ------------------------

export async function fetchTotalExpenses(): Promise<number> {
  const expenses = await fetchExpenseHistory();
  return expenses.reduce(
    (sum, item) => sum + (isNaN(item.amount) ? 0 : item.amount),
    0
  );
}

// ------------------------
// Expense Summary
// ------------------------

export async function fetchExpenseSummary(): Promise<SummaryExpense[]> {
  const expenses = await fetchExpenseHistory();
  const summaryMap: Record<string, number> = {};

  expenses.forEach(item => {
    summaryMap[item.description] = (summaryMap[item.description] || 0) + item.amount;
  });

  return Object.entries(summaryMap).map(([title, amount]) => ({ title, amount }));
}

// ------------------------
// Append Expense (via Google Apps Script)
// ------------------------

export async function submitExpenseToSheet(data: {
  handler: string;
  description: string;
  amount: number;
  billAvailable: string;
  date: string;
}) {
  try {
    const response = await fetch(GOOGLE_WEB_APP_URL, {
      method: 'POST',
      body: JSON.stringify({ type: 'expense', ...data }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();
    return result;
  } catch (err) {
    console.error('Error submitting expense:', err);
    throw err;
  }
}

// ------------------------
// Append Income (via Google Apps Script)
// ------------------------

export async function submitIncomeToSheet(data: {
  owner: string;
  amountPaid: number;
  date: string;
}) {
  try {
    const response = await fetch(GOOGLE_WEB_APP_URL, {
      method: 'POST',
      body: JSON.stringify({ type: 'income', ...data }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();
    return result;
  } catch (err) {
    console.error('Error submitting income:', err);
    throw err;
  }
}

export async function fetchBalanceSheet(): Promise<{
  lastMonth: number;
  tillApril: number;
  lastMonthNote?: string;
  tillAprilNote?: string;
}> {
  const res = await axios.get(getSheetUrl('Balance'));
  const row = res.data.values[1]; // skip header

  return {
    lastMonth: Number(row[0] || 0),
    tillApril: Number(row[1] || 0),
    lastMonthNote: row[2] || '',
    tillAprilNote: row[3] || '',
  };
}


// ------------------------
// Vendor Contact List
// ------------------------

export interface VendorContact {
  name: string;
  category: string;
  phone: string;
}

export async function fetchVendorContacts(): Promise<VendorContact[]> {
  const res = await axios.get(getSheetUrl('Vendors')); // sheet tab must be named 'Vendors'
    const rows = res.data.values.slice(1) as string[][];

  return rows.map((row: string[]) => ({
    name: row[0] || '',
    category: row[1] || '',
    phone: row[2] || '',
  }));
}

export async function ddd(): Promise<{
  name: string;
  category: string;
  phone: string;
}> {
  const res = await axios.get(getSheetUrl('Vendors'));
  const row = res.data.values[1]; // skip header

  return {
    name: row[0] || '',
    category: row[1] || '',
    phone: row[2] || '',
  };
}
// ------------------------
// Till April Month Balance
// ------------------------

export async function fetchTillAprilMonthBalance(): Promise<number> {
  const res = await axios.get(getSheetUrl('Balance'));
  return Number(res.data.values[1][1]);
}

// ------------------------
// Till April Month Balance Notes
// ------------------------

export async function fetchTillAprilMonthBalanceNote(): Promise<string> {
  const res = await axios.get(getSheetUrl('Balance'));
  return String(res.data.values[1][3]);
}
