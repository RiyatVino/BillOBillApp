import axios from 'axios';

const SHEET_ID = '1C00DVY31L58XJFY9HkUeckwYpvu7RMERUCK5INYlLYA';
const API_KEY = 'AIzaSyB8Z2CsQuCI4AeVMqjmb_ScgN54LalKd-s';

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
}

export interface SummaryExpense {
  title: string;
  amount: number;
}

// ------------------------
// Login Validation
// ------------------------

export async function validateLogin(userId: string, password: string): Promise<boolean> {
  const response = await axios.get(getSheetUrl('Users'));
  const rows = response.data.values.slice(1) as string[][];

  for (const [id, pass] of rows) {
    if (id === userId && pass === password) return true;
  }
  return false;
}

// ------------------------
// Banner Messages
// ------------------------

export async function fetchBannerMessages(): Promise<string[]> {
  const response = await axios.get(getSheetUrl('Banner'));
  return response.data.values.flat(); // flat string[]
}

// ------------------------
// Last Month Balance
// ------------------------

export async function fetchLastMonthBalance(): Promise<number> {
  const res = await axios.get(getSheetUrl('Balance'));
  return Number(res.data.values[1][0]); // Skip header
}

// ------------------------
// Maintenance Payments
// ------------------------

export async function fetchMaintenancePayments(): Promise<PaymentEntry[]> {
  const res = await axios.get(getSheetUrl('Payments'));
  const rows = res.data.values.slice(1) as string[][];

  return rows.map((row: string[]) => ({
    owner: row[0] || '',
    amountPaid: Number(row[1] || 0),
    date: row[2] || '',
  }));
}

// ------------------------
// Expense History (Quarter-wise handled)
// ------------------------

export async function fetchExpenseHistory(): Promise<ExpenseItem[]> {
  const res = await axios.get(getSheetUrl('Expenses'));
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
// Total Expenses from Expenses tab
// ------------------------

export async function fetchTotalExpenses(): Promise<number> {
  const expenses = await fetchExpenseHistory();
  return expenses.reduce((sum, item) => sum + (isNaN(item.amount) ? 0 : item.amount), 0);
}

// ------------------------
// Expense Summary (grouped by description)
// ------------------------

export async function fetchExpenseSummary(): Promise<SummaryExpense[]> {
  const expenses = await fetchExpenseHistory();
  const summaryMap: Record<string, number> = {};

  expenses.forEach(item => {
    if (item.description in summaryMap) {
      summaryMap[item.description] += item.amount;
    } else {
      summaryMap[item.description] = item.amount;
    }
  });

  return Object.entries(summaryMap).map(([title, amount]) => ({ title, amount }));
}
