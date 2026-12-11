import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ROUTES } from "./routes.js";
import SiteLayout from "../layouts/site-layout/site_layout.jsx";
import HomePage from "../pages/home/home_page.jsx";
import CompoundInterestPage from "../pages/compound-interest/compound_interest_page.jsx";
import NotFoundPage from "../pages/not-found/not_found_page.jsx";
import AhorrosPage from "../pages/ahorros/ahorros_page.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path={ROUTES.compoundInterest}
            element={<CompoundInterestPage />}
          />
          <Route path="*" element={<NotFoundPage />} />
          <Route path={ROUTES.savings} element={<AhorrosPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
