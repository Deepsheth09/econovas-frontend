import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Box } from "@mui/material";

export default function AppLayout() {
  return (
    <>
      <Sidebar />

      <Box
        component="main"
        sx={{
          ml: { md: "240px" }, // matches drawerWidth
          p: 0,
          mt: { xs: "64px", md: 0 }, // prevent overlapping with mobile AppBar
        }}
      >
        <Outlet />
      </Box>
    </>
  );
}
