import React, { useEffect, useState } from "react";
import "./style/NavBar.css";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const SearchIcon = () => (
  <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.6" />
    <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

function SearchForm({ id }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const location = useLocation();
  const [term, setTerm] = useState("");

  // Mirror the current search when on the Products page.
  useEffect(() => {
    setTerm(location.pathname === "/products" ? params.get("q") || "" : "");
  }, [location.pathname, params]);

  const submit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(location.pathname === "/products" ? params : undefined);
    if (term.trim()) next.set("q", term.trim());
    else next.delete("q");
    navigate(`/products${next.toString() ? `?${next}` : ""}`);
  };

  return (
    <form className="search-form" role="search" onSubmit={submit}>
      <label htmlFor={id} className="visually-hidden">
        Search products
      </label>
      <button type="submit" className="search-submit" aria-label="Search">
        <SearchIcon />
      </button>
      <input
        id={id}
        type="search"
        className="search"
        placeholder="Search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
    </form>
  );
}

const NavBar = () => {
  const { isLoggedIn } = useAuth();
  const { count } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu after navigating.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.search]);

  const cartLabel = count > 0 ? `Cart (${count})` : "Cart";

  return (
    <header>
      <nav className="nav-bar" aria-label="Main">
        <div className="left-nav">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
        </div>
        <div className="center">
          <SearchForm id="search-desktop" />
        </div>
        {isLoggedIn ? (
          <div className="right-nav">
            <Link to="/cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
              {cartLabel}
            </Link>
            <Link to="/profile">Profile</Link>
          </div>
        ) : (
          <div className="right-nav">
            <Link to="/login">Log In</Link>
          </div>
        )}
      </nav>
      <nav className="toggle-navbar" aria-label="Main (mobile)">
        <div className="top-of-toggle">
          <button
            type="button"
            className="hamburger"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? "✕" : "☰"}
          </button>
          <SearchForm id="search-mobile" />
        </div>
        <div id="mobile-menu" className={`sub-nav ${isMenuOpen ? "open" : ""}`}>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          {isLoggedIn ? (
            <>
              <Link to="/cart">{cartLabel}</Link>
              <Link to="/profile">Profile</Link>
            </>
          ) : (
            <Link to="/login">Log In</Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
