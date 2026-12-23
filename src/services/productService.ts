import { api } from "./api";
import type { Product } from "../data/products";
export type Category = { id: number; name: string };
export type ProductPage = {
  items: Product[];
  totalPages: number;
  total: number;
  page: number;
};
export const getCategories = async () =>
  (await api.get<Category[]>("/categories")).data;
export const getPage = async (params: Record<string, unknown>) =>
  (await api.get<ProductPage>("/products", { params })).data;
export type OrderInput = {
  customerName: string;
  phone: string;
  address: string;
  items: { productId: number; quantity: number }[];
};

export type CreatedOrder = Omit<OrderInput, "items"> & {
  id: number;
  total: number;
  createdAt: string;
  status: string;
  items: {
    productId: number;
    quantity: number;
    unitPrice: number;
    name: string;
    image?: string;
    details?: string;
  }[];
};
export async function getProducts() {
  const first = await getPage({ page: 1, limit: 50 });
  for (let page = 2; page <= first.totalPages; page++)
    first.items.push(...(await getPage({ page, limit: 50 })).items);
  return first.items;
}
export const getProductById = async (id: number) =>
  (await api.get<Product>("/products/" + id)).data;
export const placeOrder = async (input: OrderInput) =>
  (await api.post<CreatedOrder>("/orders", input)).data;
export const getOrderById = async (id: number) =>
  (await api.get<CreatedOrder>("/orders/" + id)).data;
