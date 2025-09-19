import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { PDFDocument, PDFPage } from 'react-native-pdf-lib';
import { BillItem } from './sheets';

export async function generateBillPDF(
  restaurantName: string,
  token: string,
  cart: BillItem[],
  gstPercent = 5,
  discountPercent = 0
) {
  const page = PDFPage.create().setMediaBox(200, 350)
    .drawText(restaurantName, { x: 5, y: 330, fontSize: 14 })
    .drawText(`Token: ${token}`, { x: 5, y: 320, fontSize: 10 })
    .drawText(`Date: ${new Date().toLocaleString()}`, { x: 5, y: 310, fontSize: 10 });

  let y = 295;
  cart.forEach((item) => {
    page.drawText(`${item.name} x ${item.qty} = ₹${item.qty * item.price}`, { x: 5, y, fontSize: 10 });
    y -= 12;
  });

  const subtotal = cart.reduce((sum, i) => sum + i.qty * i.price, 0);
  const discount = (subtotal * discountPercent) / 100;
  const gst = ((subtotal - discount) * gstPercent) / 100;
  const grandTotal = subtotal - discount + gst;

  page.drawText(`Subtotal: ₹${subtotal}`, { x: 5, y: y - 10, fontSize: 10 });
  page.drawText(`Discount (${discountPercent}%): ₹${discount}`, { x: 5, y: y - 20, fontSize: 10 });
  page.drawText(`GST (${gstPercent}%): ₹${gst}`, { x: 5, y: y - 30, fontSize: 10 });
  page.drawText(`Grand Total: ₹${grandTotal}`, { x: 5, y: y - 40, fontSize: 12 });

  const docsDir = FileSystem.documentDirectory || '';
  const pdfPath = docsDir + `Bill_${token}.pdf`;

  await PDFDocument.create(pdfPath).addPages(page).write();
  console.log('PDF saved:', pdfPath);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(pdfPath);
  }
}
