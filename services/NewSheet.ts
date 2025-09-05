import axios from 'axios';

const SHEET_ID = '1C00DVY31L58XJFY9HkUeckwYpvu7RMERUCK5INYlLYA';
const API_KEY = 'AIzaSyB8Z2CsQuCI4AeVMqjmb_ScgN54LalKd-s';

const getSheetUrl = (sheetName: string) =>
  `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${sheetName}?key=${API_KEY}`;

// ------------------------
// Interfaces
// ------------------------
//1
export interface Announcement {
  id: string;
  title: string;
  message: string;
}

export const fetchAnnouncements = async (): Promise<Announcement[]> => {
  try {
    const res = await axios.get(getSheetUrl('Announcements'));
    const rows = res.data.values.slice(1) as string[][]; // skip headers row
    return rows
      .filter(r => r[0]) // ensure ID exists
      .map(([id, title, message]) => ({
        id: String(id),
        title: title || '',
        message: message || '',
      }));
  } catch (err) {
    console.error('Error fetching Announcements:', err);
    return [];
  }
};





export interface PaymentEntry {
  owner: string;
  amountPaid: number;
  status?: string;
  date: string;
}

export interface LiftDeposit {
  amount: number;
  note: string;
}

export interface MonthlyData {
  month: string;
  openingBalance: number;
  income: number;
  expenses: number;
  closingBalance: number;
  notes: string;
}


// Helper: parse number safely and remove commas
const parseNumber = (value: string | undefined) => {
  const n = Number(value?.replace(/,/g, '') || 0);
  return isNaN(n) ? 0 : n;
};

export const fetchAllMonthlyData = async (): Promise<MonthlyData[]> => {
  try {
    const res = await axios.get(getSheetUrl('All_Data'));
    const rows = res.data.values.slice(1) as string[][]; // skip header

    return rows
      .filter(r => r[0])
      .map(([month, opening, income, expenses, closing, notes]) => ({
        month,
        openingBalance: parseNumber(opening),
        income: parseNumber(income),
        expenses: parseNumber(expenses),
        closingBalance: parseNumber(closing),
        notes: notes || '',
      }));
  } catch (err) {
    console.error('Error fetching All_Data:', err);
    return [];
  }
};


export interface Vendor {
  id:any;
  name: string;
  category: string;
  phone: string;
}

export const fetchVendorDetails = async (): Promise<Vendor[]> => {
  try {
    const res = await axios.get(getSheetUrl('Vendors'));
    const rows: string[][] = res.data.values.slice(1); // explicitly type as string[][]
    
    return rows.map(([id, name, category, phone]: string[]) => ({
      id,
      name,
      category,
      phone,
    }));
  } catch {
    return [];
  }
};



export interface ExpenseItem {
  month: string;
  date: string;
  handler: string;
  description: string;
  amount: number;
  billAvailable: string;
}

export interface MonthGroup {
  month: string;
  total: number;
  items: ExpenseItem[];
}
// ------------------------
// Fetchers
// ------------------------

// services/sheet.ts
export const fetchExpenseHistory = async (): Promise<ExpenseItem[]> => {
  try {
    const res = await axios.get(getSheetUrl('Detailed_Expenses'));
    const rows: string[][] = res.data.values.slice(1);
    return rows.map(([month, date, handler, description, amount, billStatus]: string[]) => ({
      month,
      date,
      handler,
      description,
      amount: Number(amount || 0),
      billAvailable: billStatus || 'No',
    }));
  } catch {
    return [];
  }
};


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


export const fetchLiftDeposit = async (): Promise<LiftDeposit> => {
  try {
    const res = await axios.get(getSheetUrl('Lift_Deposit'));
    const rows = res.data.values.slice(1) as string[][];
    if (rows.length === 0) return { amount: 0, note: '' };
    const [amount, note] = rows[0];
    return { amount: Number(amount || 0), note: note || '' };
  } catch {
    return { amount: 0, note: '' };
  }
};
