import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  IconButton,
  useMediaQuery,
  Toolbar,
  AppBar,
  Typography,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import {
  Menu as MenuIcon,
  Dashboard,
  TrendingDown,
  TrendingUp,
  SwapHoriz,
  BarChart,
  Savings,
  Settings,
  ExpandLess,
  ExpandMore,
  Person,
  Category,
  CurrencyRupee,
  Logout,
} from "@mui/icons-material";

import { useDispatch } from "react-redux";
import { logout } from "../../features/authSlice";

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const drawerWidth = 240;

  const mainLinks = [
    { label: "Dashboard", to: "/", icon: <Dashboard /> },
    { label: "Expenses", to: "/expenses", icon: <TrendingDown /> },
    { label: "Income", to: "/income", icon: <TrendingUp /> },
    { label: "Transactions", to: "/transactions", icon: <SwapHoriz /> },
    { label: "Budget", to: "/budget", icon: <BarChart /> },
    { label: "Savings", to: "/saving", icon: <Savings /> },
    { label: "Analytics", to: "/analytics", icon: <BarChart /> },
  ];

  const settingsLinks = [
    { label: "Profile", to: "/settings/profile", icon: <Person /> },
    { label: "Categories", to: "/settings/categories", icon: <Category /> },
    { label: "Currency", to: "/settings/currency", icon: <CurrencyRupee /> },
  ];

  const handleLogout = () => {
    dispatch(logout());
    localStorage.clear();
    navigate("/login");
  };

  const drawerContent = (
    <Box sx={{ width: drawerWidth }}>
      <Toolbar>
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          Econova
        </Typography>
      </Toolbar>

      <List>
        {mainLinks.map((link) => (
          <NavItem key={link.to} {...link} />
        ))}

        {/* SETTINGS DROPDOWN */}
        <ListItemButton onClick={() => setSettingsOpen(!settingsOpen)}>
          <ListItemIcon>
            <Settings />
          </ListItemIcon>
          <ListItemText primary="Settings" />
          {settingsOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>

        <Collapse in={settingsOpen}>
          {settingsLinks.map((link) => (
            <NavItem key={link.to} {...link} nested />
          ))}

          {/* 🔥 Logout Button */}
          <ListItemButton
            sx={{ pl: 4, color: "#d32f2f" }}
            onClick={() => setShowLogoutConfirm(true)}
          >
            <ListItemIcon>
              <Logout sx={{ color: "#d32f2f" }} />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </Collapse>
      </List>
    </Box>
  );

  return (
    <>
      {/* ⬇️ LOGOUT CONFIRMATION DIALOG */}
      <Dialog
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
      >
        <DialogTitle>Confirm Logout</DialogTitle>
        <DialogContent>Are you sure you want to logout?</DialogContent>
        <DialogActions>
          <Button onClick={() => setShowLogoutConfirm(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleLogout}>
            Logout
          </Button>
        </DialogActions>
      </Dialog>

      {/* TOP BAR FOR MOBILE */}
      {isMobile && (
        <AppBar position="fixed" sx={{ zIndex: 1201 }}>
          <Toolbar>
            <IconButton color="inherit" onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6">Econova</Typography>
          </Toolbar>
        </AppBar>
      )}

      {/* MOBILE DRAWER */}
      <Drawer
        sx={{ display: { xs: "block", md: "none" } }}
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      >
        {drawerContent}
      </Drawer>

      {/* DESKTOP DRAWER */}
      <Drawer
        sx={{
          display: { xs: "none", md: "block" },
          width: drawerWidth,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
          },
        }}
        variant="permanent"
        open
      >
        {drawerContent}
      </Drawer>

      <Box
        sx={{
          marginLeft: { md: drawerWidth },
          padding: 0,
          marginTop: isMobile ? "64px" : 0,
        }}
      />
    </>
  );
}

function NavItem({ to, label, icon, nested }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        textDecoration: "none",
        color: isActive ? "#1976d2" : "#555",
      })}
    >
      <ListItemButton sx={{ pl: nested ? 4 : 2 }}>
        <ListItemIcon>{icon}</ListItemIcon>
        <ListItemText primary={label} />
      </ListItemButton>
    </NavLink>
  );
}
