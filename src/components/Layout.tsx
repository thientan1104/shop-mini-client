import { useEffect } from "react";
import { useLocation } from "react-router";
import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
