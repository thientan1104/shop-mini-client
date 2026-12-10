import type { Product } from "../data/products";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const PAGE_SIZE = 50;

type ProductPage = { items: Product[]; totalPages: number };

export type OrderInput = {
  customerName: string;
  phone: string;
  address: string;
  items: { productId: number; quantity: number }[];
};

export type CreatedOrder = { id: number; total: number; status: string };

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.errors?.[0]?.message || error?.message || `Yêu cầu thất bại (mã lỗi ${response.status}).`);
  }
  return response.json();
}

export async function getProducts(): Promise<Product[]> {
  const readPage = (page: number) =>
    fetch(`${API_URL}/products?page=${page}&limit=${PAGE_SIZE}`).then(readResponse<ProductPage>);
  const first = await readPage(1);
  const products = [...first.items];
  for (let page = 2; page <= first.totalPages; page += 1) {
    products.push(...(await readPage(page)).items);
  }
  return products.sort((a, b) => a.id - b.id);
}

export async function getProductById(id: number): Promise<Product | undefined> {
  if (!Number.isSafeInteger(id) || id <= 0) return undefined;
  const response = await fetch(`${API_URL}/products/${id}`);
  if (response.status === 404) return undefined;
  return readResponse<Product>(response);
}

export async function placeOrder(input: OrderInput): Promise<CreatedOrder> {
  const response = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readResponse<CreatedOrder>(response);
}
