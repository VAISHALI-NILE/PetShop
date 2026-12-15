import React, { Suspense } from "react";
import { Outlet } from "react-router-dom";
import NavBar from "../NavBar";
import Footer from "../Footer";
import StatusMessage from "./StatusMessage";

// Every page keeps the original nav bar and footer.
export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <NavBar />
      <main id="main">
        <Suspense fallback={<StatusMessage type="loading" title="Loading…" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
