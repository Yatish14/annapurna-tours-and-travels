"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
} from "@mui/material";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import PhoneIcon from "@mui/icons-material/Phone";
import LockIcon from "@mui/icons-material/Lock";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useAuthStore } from "@/lib/store";

const INDIAN_CITIES = [
  "Delhi",
  "Mumbai",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Chandigarh",
  "Siliguri",
  "Kathmandu",
];

export default function SignupPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [location, setLocation] = useState("");
  const [licenseImage, setLicenseImage] = useState("");
  const [licenseName, setLicenseName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // If user is already logged in, redirect to their dashboard
  useEffect(() => {
    if (user) {
      router.push(`/${user.role}/dashboard`);
    }
  }, [user, router]);

  // Handle License File Upload to base64
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("File size too large. Limit is 2MB.");
        return;
      }
      setLicenseName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLicenseImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!name || !phone || !password || !role) {
      setError("Please fill in all general fields");
      setLoading(false);
      return;
    }

    if (role === "driver" && (!location || !licenseImage)) {
      setError("Drivers must select location and upload a driving license image");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name,
        phone,
        password,
        role,
        ...(role === "driver" ? { location, licenseImage } : {}),
      };

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setSuccess("Account registered successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: unknown) {
      const error = err as Error;
      setError(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        py: 6,
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 4 }}>
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 1, marginBottom: 12 }}>
            <Box
              sx={{
                background: "linear-gradient(135deg, #1e3a8a 0%, #10b981 100%)",
                borderRadius: "50%",
                width: 44,
                height: 44,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
            >
              <TravelExploreIcon sx={{ fontSize: "1.4rem" }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "primary.main" }}>
              Annapurna Tours
            </Typography>
          </Link>
          <Typography variant="h6" color="text.secondary">
            Create an account to book rides or start driving
          </Typography>
        </Box>

        <Card sx={{ border: "1px solid #e2e8f0", boxShadow: "0px 8px 30px rgba(0, 0, 0, 0.03)" }}>
          <CardContent sx={{ p: 4 }}>
            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>{success}</Alert>}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Name input */}
              <TextField
                fullWidth
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccountCircleIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {/* Phone input */}
              <TextField
                fullWidth
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit number"
                required
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {/* Password input */}
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {/* Role selector dropdown */}
              <FormControl fullWidth required>
                <InputLabel id="role-select-label">Register As</InputLabel>
                <Select
                  labelId="role-select-label"
                  value={role}
                  label="Register As"
                  onChange={(e) => setRole(e.target.value)}
                >
                  <MenuItem value="customer">Customer</MenuItem>
                  <MenuItem value="driver">Driver</MenuItem>
                </Select>
              </FormControl>

              {/* Conditional fields for Driver */}
              {role === "driver" && (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2.5, borderRadius: 3, border: "1px dashed #cbd5e1", bgcolor: "#f8fafc" }}>
                  <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700 }}>
                    Driver Details
                  </Typography>

                  <FormControl fullWidth required>
                    <InputLabel id="city-select-label">Location (City)</InputLabel>
                    <Select
                      labelId="city-select-label"
                      value={location}
                      label="Location (City)"
                      onChange={(e) => setLocation(e.target.value)}
                      startAdornment={<LocationOnIcon sx={{ mr: 1, color: "action.active" }} />}
                    >
                      {INDIAN_CITIES.map((city) => (
                        <MenuItem key={city} value={city}>
                          {city}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* License Image Upload */}
                  <Box>
                    <input
                      accept="image/*"
                      style={{ display: "none" }}
                      id="license-file-button"
                      type="file"
                      onChange={handleFileUpload}
                    />
                    <label htmlFor="license-file-button">
                      <Button
                        variant="outlined"
                        component="span"
                        fullWidth
                        startIcon={<CloudUploadIcon />}
                        sx={{ py: 1.2, borderStyle: "dashed" }}
                      >
                        Upload Driving License Image
                      </Button>
                    </label>
                    {licenseName && (
                      <Typography variant="caption" component="div" sx={{ mt: 1, color: "text.secondary", fontWeight: 500 }}>
                        Selected: {licenseName}
                      </Typography>
                    )}
                    {licenseImage && (
                      <Box
                        component="img"
                        src={licenseImage}
                        alt="License Preview"
                        sx={{ mt: 2, width: "100%", maxHeight: 150, objectFit: "contain", borderRadius: 2, border: "1px solid #cbd5e1", bgcolor: "white" }}
                      />
                    )}
                  </Box>
                </Box>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="primary"
                size="large"
                disabled={loading}
                sx={{ py: 1.5, mt: 1 }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : "Sign Up"}
              </Button>
            </Box>

            <Box sx={{ mt: 3, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                Already have an account?{" "}
                <Link href="/login" style={{ textDecoration: "none", color: "#1e3a8a", fontWeight: 600 }}>
                  Login Here
                </Link>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
