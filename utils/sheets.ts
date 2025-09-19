
export type BillItem = {
  name: string;
  price: number;
  qty: number;
  gst: number;        // GST percentage for this item
  discount: number;   // Discount percentage for this item
  availableQty?: number; // optional, if you track stock
  image?: any;        // local or remote image
};

export async function fetchMenu(): Promise<BillItem[]> {
  const BASE_URL = "https://script.google.com/macros/s/AKfycbxfKkxiuvioOV4Zw1OsOvzWlXSVHQOM7ABDek4164d9dEh-aimjk-DwuPp559ZcUrSu/exec";
  const localPlaceholder = require("../assets/images/placeholder.png"); // local fallback

  try {
    console.log("Fetching menu...");
    const res = await fetch(BASE_URL);
    if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
    const data = await res.json();

    if (!data || data.length === 0) {
      console.warn("No data received from the menu API");
      return [];
    }

    return data.map((item: any) => ({
      name: item.name,
      price: Number(item.price),
      qty: 0,
      gst: Number(item.gst || 0),
      discount: Number(item.discount || 0),
      availableQty: Number(item.availableQty || 0),
      image:
        item.image && item.image.startsWith("http")
          ? item.image
          : localPlaceholder, // ✅ use placeholder if missing
    }));
  } catch (err: any) {
    console.error("Fetch error:", err.message);
    return [];
  }
}
