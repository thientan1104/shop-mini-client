import { Route, Routes } from "react-router";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import AccountPage from "./pages/AccountPage";
import Orders from "./pages/Orders";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProducts from "./pages/AdminProducts";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import CategoryPage from "./pages/CategoryPage";
import "./App.css";
import "./storefront.css";
import "./inventory.css";
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="login" element={<AccountPage key="login" />} />
        <Route path="register" element={<AccountPage key="register" />} />
        <Route element={<ProtectedRoute admin />}>
          <Route path="admin/products" element={<AdminProducts />} />
          <Route path="admin/orders" element={<Orders admin />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="password" element={<AccountPage key="password" />} />
          <Route path="my-orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderSuccessPage />} />
          <Route path="checkout" element={<CartPage checkout />} />
        </Route>
        <Route path="cart" element={<CartPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="category/:name" element={<CategoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
