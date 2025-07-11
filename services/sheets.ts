import axios from 'axios';

const SHEET_ID = '1C00DVY31L58XJFY9HkUeckwYpvu7RMERUCK5INYlLYA';
const API_KEY = 'AIzaSyB8Z2CsQuCI4AeVMqjmb_ScgN54LalKd-s';
const GOOGLE_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxRbBU8TwgacXFzfF0BHikRylZOoST12vb4OkZx2SC4gX7wrfOkoRJN1qwubEeORW_HlQ/exec'; // your URL
//Deployment ID : AKfycbxRbBU8TwgacXFzfF0BHikRylZOoST12vb4OkZx2SC4gX7wrfOkoRJN1qwubEeORW_HlQ


// 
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
// Login Validation with Role
// ------------------------

export type User = {
  userId: string;
  password: string;
  role: 'admin' | 'user'; // or more roles as needed
};

export async function validateLogin(userId: string, password: string): Promise<User | null> {
  const response = await axios.get(getSheetUrl('Users')); // Make sure the tab is named 'Users'
  const rows = response.data.values.slice(1) as string[][]; // Skip headers

  for (const [id, pass, role] of rows) {
    if (id === userId && pass === password) {
      return {
        userId: id,
        password: pass,
        role: (role || 'user') as 'admin' | 'user',
      };
    }
  }

  return null; // Login failed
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

// ------------------------
// Append Expense
// ------------------------

export async function appendExpense(data: {
  handler: string;
  description: string;
  amount: number;
  date: string;
  billAvailable: string;
}) {
  const endpoint = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/Expenses!A:E:append?valueInputOption=USER_ENTERED&key=${API_KEY}`;
  const body = {
    values: [[data.handler, data.description, data.amount, data.billAvailable, data.date]],
  };

  await axios.post(endpoint, body, {
    headers: { 'Content-Type': 'application/json' },
  });
}

// ------------------------
// Append Income
// ------------------------

export async function appendIncome(data: {
  owner: string;
  amountPaid: number;
  date: string;
}) {
  const endpoint = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/Payments!A:C:append?valueInputOption=USER_ENTERED&key=${API_KEY}`;
  const body = {
    values: [[data.owner, data.amountPaid, data.date]],
  };

  await axios.post(endpoint, body, {
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function submitExpenseToSheet(data: any) {
  try {
    const response = await fetch(`${GOOGLE_WEB_APP_URL}?sheet=Expenses`, {
      method: 'POST',
      body: JSON.stringify([
        data.handler,
        data.description,
        data.amount,
        data.billAvailable,
        data.date,
      ]),
    });

    const result = await response.json();
    return result;
  } catch (err) {
    console.error('Submit failed:', err);
    throw err;
  }
}