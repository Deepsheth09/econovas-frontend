// src/App.jsx
import React, { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Register from "./components/Auth/Register";
import VerifyEmail from "./components/Auth/VerifyEmail";
import Login from "./components/Auth/Login";
import Dashboard from "./pages/Dashboard";
import { ToastContainer } from "react-toastify";
import { useSelector } from "react-redux";
import "react-toastify/dist/ReactToastify.css";
import AppLayout from "./components/Layout/AppLayout";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import CurrencySettings from "./pages/CurrencySettings";
import CategoriesPage from "./pages/CategoriesPage";
import TransactionsPage from "./pages/TransactionsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ExpenseAnalytics from "./pages/ExpenseAnalytics";
import IncomeAnalytics from "./pages/IncomeAnalytics";
import BudgetPage from "./pages/BudgetPage";
import registerFCM from "./utils/registerFCM";
import SavingsGoalPage from "./pages/SavingsGoalPage";
import ResetPasswordPage from "./components/Auth/ResetPasswordPage";

function App() {
  const { status, accessToken, userData } = useSelector((state) => state.auth);

  const [userAvailable, setUserAvailable] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  const isAuthenticated = status && accessToken;

  useEffect(() => {
    if (isAuthenticated && userData) {
      console.log("🔥 User logged in → registering FCM");
      registerFCM();
    }
  }, [isAuthenticated, userData]);

  useEffect(() => {
    if (isAuthenticated && userData) {
      setUserAvailable(userData);
    } else {
      setUserAvailable(null);
    }
    setLoading(false);
  }, [isAuthenticated, userData]);

  useEffect(() => {
    if (loading) return;

    if (
      !userAvailable &&
      location.pathname !== "/login" &&
      location.pathname !== "/register" &&
      !location.pathname.startsWith("/reset-password") &&
      !location.pathname.startsWith("/verify-email")
    ) {
      navigate("/login");
    }

    if (
      userAvailable &&
      (location.pathname === "/login" || location.pathname === "/register")
    ) {
      navigate("/");
    }
  }, [userAvailable, loading, location.pathname, navigate]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={2500} />

      <Routes>
        {/* Sidebar Layout (Protected Routes) */}
        <Route
          path="/"
          element={
            isAuthenticated ? <AppLayout /> : <Navigate to="/login" replace />
          }
        >
          <Route index element={<Dashboard />} />

          {/* Transactions */}
          <Route path="expenses" element={<ExpenseAnalytics />} />
          <Route path="income" element={<IncomeAnalytics />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="saving" element={<SavingsGoalPage />} />

          {/* Budget */}

          {/* Analytics */}
          <Route path="analytics" element={<AnalyticsPage />} />

          <Route path="/settings">
            <Route path="profile" element={<Profile />} />
            <Route path="currency" element={<CurrencySettings />} />
            <Route path="categories" element={<CategoriesPage />} />
          </Route>
        </Route>

        {/* Public Routes */}
        <Route
          path="/login"
          element={userAvailable ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={userAvailable ? <Navigate to="/" replace /> : <Register />}
        />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />

        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default App;
