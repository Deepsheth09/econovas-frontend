import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Person,
  ListColumns,
  CurrencyRupee,
  Bell,
  Download,
} from "react-bootstrap-icons";
import "../style.css";

const SettingsLayout = () => {
  return (
    <div className="d-flex w-100 h-100 my-settings">
      {/* INTERNAL SIDEBAR — SAME LIKE MAIN SIDEBAR */}
      <div className="settings-sidebar position-relative">
        <h5 className="brand mb-4">Settings</h5>

        <nav className="settings-menu">
          <NavLink to="profile" className="settings-item">
            <Person className="icon" /> Profile
          </NavLink>

          <NavLink to="categories" className="settings-item">
            <ListColumns className="icon" /> Categories
          </NavLink>

          <NavLink to="currency" className="settings-item">
            <CurrencyRupee className="icon" /> Currency
          </NavLink>

          <NavLink to="export" className="settings-item">
            <Download className="icon" /> Export Data
          </NavLink>
        </nav>
      </div>

      {/* RIGHT CONTENT AREA */}
      <div className="settings-content flex-grow-1">
        <Outlet />
      </div>
    </div>
  );
};

export default SettingsLayout;
