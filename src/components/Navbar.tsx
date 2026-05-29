"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Box,
  Container,
  Avatar,
  Menu,
  MenuItem,
  Divider,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import { useAuthStore } from "@/lib/store";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    router.push("/");
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    return `/${user.role}/dashboard`;
  };

  const navLinks = [
    { label: "Home", href: "/" },
    ...(user ? [{ label: "Dashboard", href: getDashboardLink() }] : []),
  ];

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: "center", p: 2 }}>
      <Typography
        variant="h6"
        sx={{
          my: 2,
          fontWeight: 800,
          color: "primary.main",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
        }}
      >
        <TravelExploreIcon /> Annapurna
      </Typography>
      <Divider />
      <List>
        {navLinks.map((item) => (
          <ListItem key={item.label} disablePadding>
            <Link href={item.href} style={{ textDecoration: "none", width: "100%", color: "inherit" }}>
              <ListItemButton sx={{ textAlign: "center" }}>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </Link>
          </ListItem>
        ))}
        {!user ? (
          <>
            <ListItem disablePadding>
              <Link href="/login" style={{ textDecoration: "none", width: "100%", color: "inherit" }}>
                <ListItemButton sx={{ textAlign: "center" }}>
                  <ListItemText primary="Login" />
                </ListItemButton>
              </Link>
            </ListItem>
            <ListItem disablePadding>
              <Link href="/signup" style={{ textDecoration: "none", width: "100%", color: "inherit" }}>
                <ListItemButton sx={{ textAlign: "center" }}>
                  <ListItemText primary="Sign Up" />
                </ListItemButton>
              </Link>
            </ListItem>
          </>
        ) : (
          <ListItem disablePadding>
            <ListItemButton sx={{ textAlign: "center", color: "error.main" }} onClick={handleLogout}>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        )}
      </List>
    </Box>
  );

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        backgroundColor: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid #f1f5f9",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ height: 72 }}>
          {/* Mobile hamburger icon */}
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>

          {/* Elegant Text Logo */}
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}>
            <Box
              sx={{
                background: "linear-gradient(135deg, #1e3a8a 0%, #10b981 100%)",
                borderRadius: "50%",
                width: 38,
                height: 38,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
            >
              <TravelExploreIcon />
            </Box>
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 800,
                letterSpacing: "-0.5px",
                background: "linear-gradient(90deg, #1e3a8a 0%, #047857 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Annapurna Tours
            </Typography>
          </Link>

          {/* Desktop Nav Items */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" }, ml: 4, gap: 2 }}>
            {navLinks.map((link) => (
              <Link href={link.href} key={link.label} style={{ textDecoration: "none" }}>
                <Button color="inherit" sx={{ color: "text.secondary", "&:hover": { color: "primary.main" } }}>
                  {link.label}
                </Button>
              </Link>
            ))}
          </Box>

          <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1.5, alignItems: "center" }}>
            {!user ? (
              <>
                <Link href="/login" style={{ textDecoration: "none" }}>
                  <Button variant="text" color="primary">
                    Login
                  </Button>
                </Link>
                <Link href="/signup" style={{ textDecoration: "none" }}>
                  <Button variant="contained" color="primary">
                    Register
                  </Button>
                </Link>
              </>
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary", mr: 1 }}>
                  Hi, {user.name} ({user.role})
                </Typography>
                <IconButton onClick={handleMenuOpen} size="small" sx={{ ml: 1 }}>
                  <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36, fontSize: "1rem" }}>
                    {user.name.charAt(0).toUpperCase()}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  id="account-menu"
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                  onClick={handleMenuClose}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                  slotProps={{
                    paper: {
                      elevation: 0,
                      sx: {
                        overflow: "visible",
                        filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.08))",
                        mt: 1.5,
                        borderRadius: 2,
                        width: 200,
                        border: "1px solid #f1f5f9",
                      },
                    },
                  }}
                >
                  <MenuItem onClick={() => router.push(getDashboardLink())}>
                    <DashboardIcon fontSize="small" sx={{ mr: 1.5, color: "text.secondary" }} />
                    Dashboard
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                    <ExitToAppIcon fontSize="small" sx={{ mr: 1.5 }} />
                    Logout
                  </MenuItem>
                </Menu>
              </Box>
            )}
          </Box>
        </Toolbar>
      </Container>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: 250 },
        }}
      >
        {drawer}
      </Drawer>
    </AppBar>
  );
}
