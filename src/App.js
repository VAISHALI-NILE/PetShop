import React, { lazy } from "react";
import { Route, BrowserRouter, Routes } from "react-router-dom";
// The original stylesheets share some global rules (e.g. Profile.css styles
// every h1/h2/table). Load them all up front, in the original order, so the
// look is identical even though pages are now code-split.
import "./components/style/NavBar.css";
import "./components/style/Home.css";
import "./components/style/Card.css";
import "./components/style/Footer.css";
import "./components/style/Products.css";
import "./components/style/Cart.css";
import "./components/style/Profile.css";
import "./App.css";
import "./components/style/ProductDetails.css";
import "./components/style/CheckOut.css";
import "./components/style/Login.css";
import "./components/style/SignUp.css";
import "./components/style/Common.css";
import Home from "./components/Home";
import Layout from "./components/common/Layout";
import RequireAuth from "./components/common/RequireAuth";
import ScrollToTop from "./components/common/ScrollToTop";
import { AuthProvider } from "./context/AuthContext";
import { CatalogProvider } from "./context/CatalogContext";
import { CartProvider } from "./context/CartContext";

// Pages other than Home are loaded on demand to keep the first load small.
const Products = lazy(() => import("./components/Products"));
const ProductDetails = lazy(() => import("./components/ProductDetails"));
const LegacyProductDetails = lazy(() =>
  import("./components/ProductDetails").then((m) => ({ default: m.LegacyProductDetails }))
);
const Cart = lazy(() => import("./components/Cart"));
const CheckOut = lazy(() => import("./components/CheckOut"));
const OrderConfirmation = lazy(() => import("./components/OrderConfirmation"));
const Profile = lazy(() => import("./components/Profile"));
const Login = lazy(() => import("./components/Login"));
const SignUp = lazy(() => import("./components/SignUp"));
const NotFound = lazy(() => import("./components/NotFound"));

const App = () => {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CartProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/product-details" element={<LegacyProductDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/sign-up" element={<SignUp />} />
                <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
                <Route path="/checkout" element={<RequireAuth><CheckOut /></RequireAuth>} />
                <Route path="/order/:id" element={<RequireAuth><OrderConfirmation /></RequireAuth>} />
                <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  );
};

export default App;
