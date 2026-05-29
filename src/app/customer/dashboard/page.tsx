"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Button,
  Chip,
  Tab,
  Tabs,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Rating,
  Paper,
  Stack,
  Avatar,
} from "@mui/material";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import ListAltIcon from "@mui/icons-material/ListAlt";
import PersonIcon from "@mui/icons-material/Person";
import StarIcon from "@mui/icons-material/Star";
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

interface Car {
  _id: string;
  name: string;
  model: string;
  pricePerDay: number;
  available: boolean;
  image: string;
}

interface Driver {
  _id: string;
  userId: {
    _id: string;
    name: string;
    phone: string;
  };
  location: string;
  availability: boolean;
  rating: number;
  ratingCount: number;
  status: string;
}

interface Booking {
  _id: string;
  carId: Car;
  driverId: {
    _id: string;
    name: string;
    phone: string;
  } | null;
  fromLocation: string;
  toLocation: string;
  fromDate: string;
  toDate: string;
  advancePaid: number;
  totalAmount: number;
  remainingAmount: number;
  status: "pending" | "ongoing" | "completed" | "cancelled";
  hasRated?: boolean;
}

export default function CustomerDashboard() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState(0);

  // States
  const [cars, setCars] = useState<Car[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [carsLoading, setCarsLoading] = useState(true);
  const [driversLoading, setDriversLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  // Booking Modal State
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Rating Modal State
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [starRating, setStarRating] = useState<number | null>(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [ratingError, setRatingError] = useState("");
  const [ratingSuccess, setRatingSuccess] = useState("");
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratedBookings, setRatedBookings] = useState<string[]>([]); // local tracking of rated bookings

  // Guard routing logic
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  const fetchCars = async () => {
    setCarsLoading(true);
    try {
      const res = await fetch("/api/cars");
      const data = await res.json();
      if (data.cars) setCars(data.cars);
    } catch (err) {
      console.error("Error loading cars:", err);
    } finally {
      setCarsLoading(false);
    }
  };

  const fetchDrivers = async () => {
    setDriversLoading(true);
    try {
      const res = await fetch("/api/drivers");
      const data = await res.json();
      if (data.drivers) setDrivers(data.drivers);
    } catch (err) {
      console.error("Error loading drivers:", err);
    } finally {
      setDriversLoading(false);
    }
  };

  const fetchBookings = async () => {
    setBookingsLoading(true);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (data.bookings) setBookings(data.bookings);
    } catch (err) {
      console.error("Error loading bookings:", err);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Load data depending on tabs
  useEffect(() => {
    if (user && user.role === "customer") {
      setTimeout(() => {
        fetchCars();
        fetchDrivers();
        fetchBookings();
      }, 0);
    }
  }, [user]);

  const handleOpenBooking = (car: Car) => {
    setSelectedCar(car);
    setBookingDialogOpen(true);
    setBookingError("");
    setBookingSuccess("");
    // Set default dates (today and tomorrow)
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    setFromDate(today.toISOString().split("T")[0]);
    setToDate(tomorrow.toISOString().split("T")[0]);
  };

  const handleCloseBooking = () => {
    setBookingDialogOpen(false);
    setSelectedCar(null);
  };

  const calculateEstimate = () => {
    if (!selectedCar || !fromDate || !toDate) return 0;
    const start = new Date(fromDate);
    const end = new Date(toDate);
    const diff = end.getTime() - start.getTime();
    let days = Math.ceil(diff / (1000 * 3600 * 24));
    if (days <= 0) days = 1;
    return selectedCar.pricePerDay * days;
  };

  const handleConfirmBooking = async () => {
    setBookingError("");
    setBookingSuccess("");
    setBookingLoading(true);

    if (!fromLocation || !toLocation || !fromDate || !toDate) {
      setBookingError("Please fill out all booking details");
      setBookingLoading(false);
      return;
    }

    if (fromLocation === toLocation) {
      setBookingError("From and To locations cannot be the same");
      setBookingLoading(false);
      return;
    }

    if (new Date(fromDate) > new Date(toDate)) {
      setBookingError("From Date cannot be after To Date");
      setBookingLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: selectedCar?._id,
          fromLocation,
          toLocation,
          fromDate,
          toDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      setBookingSuccess("Booking submitted successfully! Admin will assign a driver soon.");
      fetchBookings(); // refresh history
      setTimeout(() => {
        setBookingDialogOpen(false);
        setActiveTab(1); // Switch to booking history tab
      }, 1500);
    } catch (err: unknown) {
      const error = err as Error;
      setBookingError(error.message || "Booking failed. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Open driver rating modal
  const handleOpenRating = (booking: Booking) => {
    setSelectedBooking(booking);
    setRatingDialogOpen(true);
    setRatingError("");
    setRatingSuccess("");
    setFeedbackText("");
    setStarRating(5);
  };

  const handleCloseRating = () => {
    setRatingDialogOpen(false);
    setSelectedBooking(null);
  };

  const handleSubmitRating = async () => {
    setRatingError("");
    setRatingSuccess("");
    setRatingLoading(true);

    if (!starRating) {
      setRatingError("Please select a rating score");
      setRatingLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/bookings/${selectedBooking?._id}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: starRating,
          feedback: feedbackText,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");

      setRatingSuccess("Driver rated successfully!");
      if (selectedBooking) {
        setRatedBookings([...ratedBookings, selectedBooking._id]);
      }
      fetchBookings(); // Refresh historical ratings
      fetchDrivers(); // Refresh drivers averages
      setTimeout(() => {
        setRatingDialogOpen(false);
      }, 1500);
    } catch (err: unknown) {
      const error = err as Error;
      setRatingError(error.message || "Failed to submit rating.");
    } finally {
      setRatingLoading(false);
    }
  };

  if (isLoading || !user) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (user.role !== "customer") {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Alert severity="warning">Unauthorized. Customer access only.</Alert>
        <Button variant="contained" sx={{ mt: 2 }} onClick={() => router.push("/")}>Go Home</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 6, flexGrow: 1 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 4 }}>
          <Box>
            <Typography variant="h2" sx={{ fontWeight: 800, color: "text.primary" }}>
              Welcome back, {user.name}!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Book rides, manage schedules, and review drivers.
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 4 }}>
          <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)}>
            <Tab icon={<DirectionsCarIcon />} label="Available Cars" iconPosition="start" />
            <Tab icon={<ListAltIcon />} label="My Bookings" iconPosition="start" />
            <Tab icon={<PersonIcon />} label="Drivers Directory" iconPosition="start" />
          </Tabs>
        </Box>

        {/* TAB 0: CAR FLEET */}
        {activeTab === 0 && (
          <Box>
            {carsLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box>
            ) : (
              <Grid container spacing={4}>
                {cars.map((car) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={car._id}>
                    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                      <CardMedia component="img" height="180" image={car.image} alt={car.name} />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                          <Typography variant="h5" sx={{ fontWeight: 700 }}>{car.name}</Typography>
                          <Chip
                            label={car.available ? "Available" : "Booked"}
                            color={car.available ? "secondary" : "default"}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Model: {car.model}</Typography>
                        <Typography variant="h6" color="primary" sx={{ fontWeight: 800 }}>₹{car.pricePerDay} / day</Typography>
                      </CardContent>
                      <CardActions sx={{ p: 2 }}>
                        <Button
                          fullWidth
                          variant="contained"
                          color="primary"
                          disabled={!car.available}
                          onClick={() => handleOpenBooking(car)}
                        >
                          Book Now
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* TAB 1: BOOKING HISTORY */}
        {activeTab === 1 && (
          <Box>
            {bookingsLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box>
            ) : bookings.length === 0 ? (
              <Alert severity="info" sx={{ borderRadius: 3 }}>You have no rides booked yet. Start exploring cars above!</Alert>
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

                        <Grid size={{ xs: 6, md: 3 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>Financial Status</Typography>
                          <Typography variant="body2" color="text.secondary">Total: ₹{booking.totalAmount}</Typography>
                          <Typography variant="body2" color="success.main">Paid Advance: ₹{booking.advancePaid}</Typography>
                          <Typography variant="body2" color="error.main">Remaining: ₹{booking.remainingAmount}</Typography>
                        </Grid>

                        <Grid size={{ xs: 6, md: 3 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>Driver Assigned</Typography>
                          {booking.driverId ? (
                            <Box>
                              <Typography variant="body2">{booking.driverId.name}</Typography>
                              <Typography variant="caption" color="text.secondary">{booking.driverId.phone}</Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">Awaiting Driver Assignment</Typography>
                          )}
                        </Grid>

                        <Grid size={{ xs: 12, md: 2 }} sx={{ textAlign: { md: "right" } }}>
                          <Chip
                            label={booking.status.toUpperCase()}
                            color={statusColors[booking.status] || "default"}
                            sx={{ mb: 1, fontWeight: 700 }}
                          />
                          {booking.status === "completed" && booking.driverId && (
                            <Box sx={{ mt: 1 }}>
                              {ratedBookings.includes(booking._id) ? (
                                <Chip label="Rated" color="success" size="small" variant="outlined" />
                              ) : (
                                <Button
                                  variant="outlined"
                                  color="secondary"
                                  size="small"
                                  onClick={() => handleOpenRating(booking)}
                                  startIcon={<StarIcon />}
                                >
                                  Rate Driver
                                </Button>
                              )}
                            </Box>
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

        {/* TAB 2: DRIVERS DIRECTORY */}
        {activeTab === 2 && (
          <Box>
            {driversLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box>
            ) : drivers.length === 0 ? (
              <Alert severity="info" sx={{ borderRadius: 3 }}>No approved drivers are currently online.</Alert>
            ) : (
              <Grid container spacing={3}>
                {drivers.map((driver) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={driver._id}>
                    <Paper sx={{ p: 3, border: "1px solid #e2e8f0" }}>
                      <Stack spacing={2}>
                        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                          <Avatar sx={{ bgcolor: "secondary.main" }}>
                            {driver.userId?.name.charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>{driver.userId?.name}</Typography>
                            <Typography variant="caption" color="text.secondary">Contact: {driver.userId?.phone}</Typography>
                          </Box>
                        </Stack>
                        <Divider />
                        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                          <Typography variant="body2" color="text.secondary">Location:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{driver.location}</Typography>
                        </Stack>
                        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                          <Typography variant="body2" color="text.secondary">Availability:</Typography>
                          <Chip
                            label={driver.availability ? "Available" : "On Ride / Busy"}
                            color={driver.availability ? "secondary" : "default"}
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </Stack>
                        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                          <Typography variant="body2" color="text.secondary">Driver Rating:</Typography>
                          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                            <StarIcon sx={{ color: "#f59e0b", fontSize: "1.1rem" }} />
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {driver.rating > 0 ? `${driver.rating} (${driver.ratingCount} reviews)` : "New (No reviews)"}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}
      </Container>

      {/* BOOKING DIALOG */}
      <Dialog open={bookingDialogOpen} onClose={handleCloseBooking} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>Book Ride: {selectedCar?.name}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 1 }}>
            {bookingError && <Alert severity="error">{bookingError}</Alert>}
            {bookingSuccess && <Alert severity="success">{bookingSuccess}</Alert>}

            {/* From Location dropdown */}
            <FormControl fullWidth required>
              <InputLabel id="booking-from-label">From Location</InputLabel>
              <Select
                labelId="booking-from-label"
                value={fromLocation}
                label="From Location"
                onChange={(e) => setFromLocation(e.target.value)}
              >
                {INDIAN_CITIES.map((city) => (
                  <MenuItem key={city} value={city}>{city}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* To Location dropdown */}
            <FormControl fullWidth required>
              <InputLabel id="booking-to-label">To Location</InputLabel>
              <Select
                labelId="booking-to-label"
                value={toLocation}
                label="To Location"
                onChange={(e) => setToLocation(e.target.value)}
              >
                {INDIAN_CITIES.map((city) => (
                  <MenuItem key={city} value={city}>{city}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Dates */}
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label="From Date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <TextField
                fullWidth
                label="To Date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
            </Stack>

            <Divider />

            {/* Summary */}
            <Box sx={{ bgcolor: "#f8fafc", p: 2, borderRadius: 3 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Price Per Day:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>₹{selectedCar?.pricePerDay}</Typography>
              </Stack>
              <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Typography variant="body1" sx={{ fontWeight: 700 }}>Estimated Total:</Typography>
                <Typography variant="h6" color="primary" sx={{ fontWeight: 800 }}>₹{calculateEstimate()}</Typography>
              </Stack>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseBooking} variant="text" color="inherit">Cancel</Button>
          <Button
            onClick={handleConfirmBooking}
            variant="contained"
            color="primary"
            disabled={bookingLoading}
          >
            {bookingLoading ? <CircularProgress size={24} color="inherit" /> : "Confirm Booking"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* RATING DIALOG */}
      <Dialog open={ratingDialogOpen} onClose={handleCloseRating} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>Rate Your Driver</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 1, alignItems: "center" }}>
            {ratingError && <Alert severity="error" sx={{ width: "100%" }}>{ratingError}</Alert>}
            {ratingSuccess && <Alert severity="success" sx={{ width: "100%" }}>{ratingSuccess}</Alert>}

            <Typography variant="body1">
              How was your ride with **{selectedBooking?.driverId?.name}**?
            </Typography>

            <Rating
              name="star-rating"
              value={starRating}
              onChange={(event, newValue) => setStarRating(newValue)}
              size="large"
            />

            <TextField
              fullWidth
              label="Leave comments / feedback"
              multiline
              rows={4}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Tell us about the driving, punctuality, or car cleanliness..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseRating} variant="text" color="inherit">Close</Button>
          <Button
            onClick={handleSubmitRating}
            variant="contained"
            color="secondary"
            disabled={ratingLoading}
          >
            {ratingLoading ? <CircularProgress size={24} color="inherit" /> : "Submit Rating"}
          </Button>
        </DialogActions>
      </Dialog>

      <Footer />
    </Box>
  );
}
