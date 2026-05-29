"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  Paper,
  CircularProgress,
} from "@mui/material";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuthStore } from "@/lib/store";

interface Car {
  _id: string;
  name: string;
  model: string;
  pricePerDay: number;
  available: boolean;
  image: string;
}

export default function LandingPage() {
  const { user, isLoading } = useAuthStore();
  const [cars, setCars] = useState<Car[]>([]);
  const [carsLoading, setCarsLoading] = useState(true);

  // Fetch seeded cars
  useEffect(() => {
    async function getCars() {
      try {
        const res = await fetch("/api/cars");
        const data = await res.json();
        if (data.cars) {
          setCars(data.cars);
        }
      } catch (err) {
        console.error("Error loading cars:", err);
      } finally {
        setCarsLoading(false);
      }
    }
    getCars();
  }, []);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero Section */}
      <Box
        sx={{
          position: "relative",
          background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0284c7 100%)",
          color: "white",
          pt: { xs: 12, md: 16 },
          pb: { xs: 12, md: 16 },
          overflow: "hidden",
        }}
      >
        {/* Subtle decorative background circles */}
        <Box
          sx={{
            position: "absolute",
            top: "-20%",
            right: "-10%",
            width: 500,
            height: 500,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(0,0,0,0) 70%)",
            filter: "blur(40px)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: "-10%",
            left: "-10%",
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59,130,246,0.15) 0%, rgba(0,0,0,0) 70%)",
            filter: "blur(40px)",
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Grid container spacing={4} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Chip
                label="Premium Cab Rentals in India"
                color="secondary"
                sx={{
                  fontWeight: 600,
                  mb: 3,
                  px: 1,
                  background: "rgba(16, 185, 129, 0.2)",
                  border: "1px solid rgba(16, 185, 129, 0.4)",
                  color: "#34d399",
                }}
              />
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: "2.5rem", sm: "3.5rem", md: "4rem" },
                  fontWeight: 800,
                  lineHeight: 1.1,
                  letterSpacing: "-1px",
                  mb: 3,
                }}
              >
                Journey with Comfort &amp; Elegance
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  color: "rgba(255, 255, 255, 0.8)",
                  fontWeight: 400,
                  mb: 5,
                  lineHeight: 1.6,
                  maxWidth: 600,
                }}
              >
                Experience premium travel with **Annapurna Tours and Travels**. Choose our signature Kia fleets with professional, verified drivers.
              </Typography>

              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                {isLoading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : user ? (
                  <Link href={`/${user.role}/dashboard`} style={{ textDecoration: "none" }}>
                    <Button
                      variant="contained"
                      color="secondary"
                      size="large"
                      endIcon={<ChevronRightIcon />}
                      sx={{ py: 1.8, px: 4, fontSize: "1rem" }}
                    >
                      Go to Dashboard
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/signup" style={{ textDecoration: "none" }}>
                      <Button
                        variant="contained"
                        color="secondary"
                        size="large"
                        sx={{ py: 1.8, px: 4, fontSize: "1rem" }}
                      >
                        Book a Ride Now
                      </Button>
                    </Link>
                    <Link href="/login" style={{ textDecoration: "none" }}>
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="large"
                        sx={{
                          py: 1.8,
                          px: 4,
                          fontSize: "1rem",
                          borderColor: "rgba(255, 255, 255, 0.3)",
                          "&:hover": { borderColor: "white", background: "rgba(255,255,255,0.05)" },
                        }}
                      >
                        Login Account
                      </Button>
                    </Link>
                  </>
                )}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Fleet Section */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Box sx={{ textAlign: "center", mb: 8 }}>
          <Typography variant="h2" sx={{ fontWeight: 800, color: "text.primary", mb: 2 }}>
            Our Signature Fleets
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: "auto" }}>
            Meticulously maintained premium utility vehicles prepared for local travels, long-distance round trips, and family tours.
          </Typography>
        </Box>

        {carsLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : (
          <Grid container spacing={4} sx={{ justifyContent: "center" }}>
            {cars.map((car) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={car._id}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    transition: "transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      boxShadow: "0px 12px 30px rgba(0, 0, 0, 0.08)",
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="200"
                    image={car.image}
                    alt={car.name}
                    sx={{ objectFit: "cover" }}
                  />
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                      <Typography variant="h5" component="div" sx={{ fontWeight: 700 }}>
                        {car.name}
                      </Typography>
                      <Chip
                        label={car.available ? "Available" : "Booked"}
                        color={car.available ? "secondary" : "default"}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Model: **{car.model}**
                    </Typography>
                    <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800 }}>
                      ₹{car.pricePerDay} <Typography component="span" variant="body2" color="text.secondary">/ day</Typography>
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ p: 3, pt: 0 }}>
                    <Link
                      href={user ? "/customer/dashboard" : "/signup"}
                      style={{ textDecoration: "none", width: "100%" }}
                    >
                      <Button
                        fullWidth
                        variant={car.available ? "contained" : "outlined"}
                        color="primary"
                        disabled={!car.available}
                      >
                        {car.available ? "Book Ride" : "Fully Booked"}
                      </Button>
                    </Link>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Features Section */}
      <Box sx={{ bgcolor: "#f1f5f9", py: 12 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 8 }}>
            <Typography variant="h2" sx={{ fontWeight: 800, color: "text.primary", mb: 2 }}>
              Why Travel With Us?
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: "auto" }}>
              Annapurna Tours guarantees premium standards of passenger comfort, driver ethics, and transparent fees.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 4, height: "100%", borderRadius: 4, display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    bgcolor: "rgba(30, 58, 138, 0.1)",
                    color: "primary.main",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <DirectionsCarIcon />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Signature Fleets
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Enjoy trips in our high-end SUVs (Kia Carens, Kia Seltos) featuring top-class infotainment, seating, and clean air filtration.
                </Typography>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 4, height: "100%", borderRadius: 4, display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    bgcolor: "rgba(16, 185, 129, 0.1)",
                    color: "secondary.main",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <VerifiedUserIcon />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Verified Drivers
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Our professional drivers are background-checked, license-verified, and highly rated by customers for safe and reliable routes.
                </Typography>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 4, height: "100%", borderRadius: 4, display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    bgcolor: "rgba(30, 58, 138, 0.1)",
                    color: "primary.main",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AccountBalanceWalletIcon />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Transparent Pricing
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No hidden surcharges. Enjoy pre-calculated pricing based on your cities and booking duration. Easily track paid advances and balances.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
}
