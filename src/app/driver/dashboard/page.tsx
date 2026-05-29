"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import StarIcon from "@mui/icons-material/Star";
import UpdateIcon from "@mui/icons-material/Update";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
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

interface Booking {
  _id: string;
  carId: {
    name: string;
    model: string;
  };
  customerId: {
    name: string;
    phone: string;
  };
  fromLocation: string;
  toLocation: string;
  fromDate: string;
  toDate: string;
  advancePaid: number;
  totalAmount: number;
  remainingAmount: number;
  status: "pending" | "ongoing" | "completed" | "cancelled";
}

export default function DriverDashboard() {
  const router = useRouter();
  const { user, isLoading, fetchSession } = useAuthStore();
  const [activeTab, setActiveTab] = useState(0);

  // Driver data
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  // Profile update state (for pending/rejected drivers)
  const [location, setLocation] = useState("");
  const [licenseImage, setLicenseImage] = useState("");
  const [licenseName, setLicenseName] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);

  // Availability state
  const [available, setAvailable] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Guard routing logic
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  const fetchBookings = async () => {
    setBookingsLoading(true);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (data.bookings) setBookings(data.bookings);
    } catch (err) {
      console.error("Error fetching driver bookings:", err);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Load driver data on mount
  useEffect(() => {
    if (user && user.role === "driver") {
      setTimeout(() => {
        setAvailable(user.driverAvailability ?? true);
        setLocation(user.driverLocation ?? "");

        if (user.driverStatus === "approved") {
          fetchBookings();
        }
      }, 0);
    }
  }, [user]);

  // Toggle availability
  const handleAvailabilityToggle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.checked;
    setAvailable(nextVal);
    setStatusUpdating(true);
    try {
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability: nextVal }),
      });
      if (res.ok) {
        // Refresh session to get updated availability state
        await fetchSession();
      }
    } catch (err) {
      console.error("Error setting availability:", err);
    } finally {
      setStatusUpdating(false);
    }
  };

  // Update booking status
  const handleUpdateStatus = async (bookingId: string, nextStatus: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Refresh bookings
      fetchBookings();
      // Refresh session as well since availability may change on complete
      await fetchSession();
    } catch (err) {
      console.error("Error updating ride status:", err);
    }
  };

  // File Upload base64 helper
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setUpdateError("File size too large. Limit is 2MB.");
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

  // Re-submit verification profile
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateError("");
    setUpdateSuccess("");
    setUpdateLoading(true);

    if (!location || !licenseImage) {
      setUpdateError("Please select location and upload your driving license image");
      setUpdateLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, licenseImage }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setUpdateSuccess("Licensing documents uploaded successfully! Re-verify request sent to admin.");
      // Refresh session
      await fetchSession();
    } catch (err: unknown) {
      const error = err as Error;
      setUpdateError(error.message || "Failed to submit documents.");
    } finally {
      setUpdateLoading(false);
    }
  };

  if (isLoading || !user) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (user.role !== "driver") {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Alert severity="warning">Unauthorized. Driver access only.</Alert>
        <Button variant="contained" sx={{ mt: 2 }} onClick={() => router.push("/")}>Go Home</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 6, flexGrow: 1 }}>
        {/* CASE 1: DRIVER PENDING APPROVAL */}
        {user.driverStatus === "pending" && (
          <Container maxWidth="sm" sx={{ py: 4 }}>
            <Card sx={{ p: 4, textAlign: "center", border: "1px solid #cbd5e1" }}>
              <UpdateIcon color="warning" sx={{ fontSize: 60, mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
                Verification In Progress
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Thank you for registering as a driver! Our administrators are currently reviewing your uploaded driving license documents.
              </Typography>
              <Alert severity="info" sx={{ borderRadius: 3, mb: 1, textAlign: "left" }}>
                You will be able to access your ride assignments and activate your duty status as soon as you are approved.
              </Alert>
              <Button variant="outlined" sx={{ mt: 3 }} onClick={() => fetchSession()}>
                Refresh Status
              </Button>
            </Card>
          </Container>
        )}

        {/* CASE 2: DRIVER REJECTED APPROVAL */}
        {user.driverStatus === "rejected" && (
          <Container maxWidth="sm" sx={{ py: 4 }}>
            <Card sx={{ p: 4, border: "1px solid #fee2e2" }}>
              <Box sx={{ textAlign: "center", mb: 3 }}>
                <ErrorIcon color="error" sx={{ fontSize: 60, mb: 2 }} />
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
                  Verification Failed
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Your driving license document was rejected by the admin. Please re-submit a clear photo of your license below.
                </Typography>
              </Box>

              {updateError && <Alert severity="error" sx={{ mb: 3 }}>{updateError}</Alert>}
              {updateSuccess && <Alert severity="success" sx={{ mb: 3 }}>{updateSuccess}</Alert>}

              <Box component="form" onSubmit={handleProfileSubmit} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <FormControl fullWidth required>
                  <InputLabel id="driver-city-label">Location (City)</InputLabel>
                  <Select
                    labelId="driver-city-label"
                    value={location}
                    label="Location (City)"
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    {INDIAN_CITIES.map((city) => (
                      <MenuItem key={city} value={city}>{city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Box>
                  <input
                    accept="image/*"
                    style={{ display: "none" }}
                    id="driver-license-file"
                    type="file"
                    onChange={handleFileUpload}
                  />
                  <label htmlFor="driver-license-file">
                    <Button variant="outlined" component="span" fullWidth startIcon={<CloudUploadIcon />} sx={{ py: 1.2, borderStyle: "dashed" }}>
                      Upload New License Image
                    </Button>
                  </label>
                  {licenseName && (
                    <Typography variant="caption" component="div" sx={{ mt: 1, color: "text.secondary" }}>
                      Selected: {licenseName}
                    </Typography>
                  )}
                  {licenseImage && (
                    <Box component="img" src={licenseImage} alt="License Preview" sx={{ mt: 2, width: "100%", maxHeight: 150, objectFit: "contain", borderRadius: 2, border: "1px solid #cbd5e1" }} />
                  )}
                </Box>

                <Button type="submit" variant="contained" color="primary" disabled={updateLoading} sx={{ py: 1.5 }}>
                  {updateLoading ? <CircularProgress size={24} color="inherit" /> : "Re-Submit Verification"}
                </Button>
              </Box>
            </Card>
          </Container>
        )}

        {/* CASE 3: APPROVED DRIVER VIEW */}
        {user.driverStatus === "approved" && (
          <Box>
            <Grid container spacing={4} sx={{ alignItems: "center", mb: 4 }}>
              <Grid size={{ xs: 12, md: 7 }}>
                <Typography variant="h2" sx={{ fontWeight: 800 }}>
                  Driver Command Center
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Manage active trips, accept bookings, and view earnings.
                </Typography>
              </Grid>

              {/* Duty Toggle and Rating aggregates */}
              <Grid size={{ xs: 12, md: 5 }}>
                <Paper sx={{ p: 2, border: "1px solid #e2e8f0" }}>
                  <Stack direction="row" spacing={3} divider={<Divider orientation="vertical" flexItem />} sx={{ alignItems: "center", justifyContent: "space-around" }}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="caption" color="text.secondary" component="div">Duty Status</Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={available}
                            onChange={handleAvailabilityToggle}
                            disabled={statusUpdating}
                            color="secondary"
                          />
                        }
                        label={available ? "Online" : "Offline"}
                        sx={{ m: 0 }}
                      />
                    </Box>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="caption" color="text.secondary" component="div">Location</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>{user.driverLocation}</Typography>
                    </Box>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="caption" color="text.secondary" component="div">Rating</Typography>
                      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt: 0.5 }}>
                        <StarIcon sx={{ color: "#f59e0b", fontSize: "1.1rem" }} />
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {user.driverRating && user.driverRating > 0 ? user.driverRating : "New"}
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>

            <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 4 }}>
              <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)}>
                <Tab label="Assigned Rides" />
                <Tab label="Duty Guidelines" />
              </Tabs>
            </Box>

            {/* Tab 0: Assigned Bookings */}
            {activeTab === 0 && (
              <Box>
                {bookingsLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box>
                ) : bookings.length === 0 ? (
                  <Alert severity="info" sx={{ borderRadius: 3 }}>No rides have been assigned to you yet by the admin.</Alert>
                ) : (
                  <Stack spacing={3}>
                    {bookings.map((booking) => {
                      const statusColors: Record<string, "info" | "warning" | "success" | "error"> = {
                        pending: "info",
                        ongoing: "warning",
                        completed: "success",
                        cancelled: "error",
                      };

                      return (
                        <Card key={booking._id} sx={{ p: 3 }}>
                          <Grid container spacing={3} sx={{ alignItems: "center" }}>
                            <Grid size={{ xs: 12, md: 4 }}>
                              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                {booking.carId?.name || "Kia Fleet"}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                Route: **{booking.fromLocation}** to **{booking.toLocation}**
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Date: {new Date(booking.fromDate).toLocaleDateString()} - {new Date(booking.toDate).toLocaleDateString()}
                              </Typography>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>Passenger Details</Typography>
                              <Typography variant="body2">{booking.customerId?.name}</Typography>
                              <Typography variant="caption" color="text.secondary">Phone: {booking.customerId?.phone}</Typography>
                            </Grid>

                            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>Payments</Typography>
                              <Typography variant="body2" color="success.main">Advance Paid: ₹{booking.advancePaid}</Typography>
                              <Typography variant="body2" color="error.main">Collect Balance: ₹{booking.remainingAmount}</Typography>
                              <Typography variant="caption" color="text.secondary">Total: ₹{booking.totalAmount}</Typography>
                            </Grid>

                            <Grid size={{ xs: 12, md: 2 }} sx={{ textAlign: { md: "right" } }}>
                              <Chip
                                label={booking.status.toUpperCase()}
                                color={statusColors[booking.status] || "default"}
                                sx={{ mb: 2, fontWeight: 700 }}
                              />

                              {/* Ride Control Buttons */}
                              {booking.status === "pending" && (
                                <Button
                                  fullWidth
                                  variant="contained"
                                  color="warning"
                                  size="small"
                                  onClick={() => handleUpdateStatus(booking._id, "ongoing")}
                                >
                                  Start Trip
                                </Button>
                              )}
                              {booking.status === "ongoing" && (
                                <Button
                                  fullWidth
                                  variant="contained"
                                  color="success"
                                  size="small"
                                  onClick={() => handleUpdateStatus(booking._id, "completed")}
                                >
                                  End Trip (Complete)
                                </Button>
                              )}
                              {booking.status === "completed" && (
                                <Chip label="Trip Completed" color="success" variant="outlined" size="small" sx={{ width: "100%" }} />
                              )}
                              {booking.status === "cancelled" && (
                                <Chip label="Cancelled" color="error" variant="outlined" size="small" sx={{ width: "100%" }} />
                              )}
                            </Grid>
                          </Grid>
                        </Card>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            )}

            {/* Tab 1: Guidelines */}
            {activeTab === 1 && (
              <Box>
                <Paper sx={{ p: 4, borderRadius: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Duty &amp; Driving Guidelines</Typography>
                  <List sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <ListItem disablePadding>
                      <CheckCircleIcon color="secondary" sx={{ mr: 1.5, fontSize: "1.2rem" }} />
                      <ListItemText primary="Keep your duty status set to 'Online' when you are available for work." />
                    </ListItem>
                    <ListItem disablePadding>
                      <CheckCircleIcon color="secondary" sx={{ mr: 1.5, fontSize: "1.2rem" }} />
                      <ListItemText primary="Call the passenger prior to departing for the pickup location." />
                    </ListItem>
                    <ListItem disablePadding>
                      <CheckCircleIcon color="secondary" sx={{ mr: 1.5, fontSize: "1.2rem" }} />
                      <ListItemText primary="Ensure that the vehicle's remaining balance is collected upon completing the ride." />
                    </ListItem>
                    <ListItem disablePadding>
                      <CheckCircleIcon color="secondary" sx={{ mr: 1.5, fontSize: "1.2rem" }} />
                      <ListItemText primary="Maintain a safe speed limit and wear seatbelts at all times." />
                    </ListItem>
                  </List>
                </Paper>
              </Box>
            )}
          </Box>
        )}
      </Container>

      <Footer />
    </Box>
  );
}
