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
  CardMedia,
  Button,
  Chip,
  Tabs,
  Tab,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DownloadIcon from "@mui/icons-material/Download";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import PersonIcon from "@mui/icons-material/Person";
import BookIcon from "@mui/icons-material/Book";
import AssessmentIcon from "@mui/icons-material/Assessment";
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
  status: "pending" | "approved" | "rejected";
  licenseImage: string;
}

interface Booking {
  _id: string;
  carId: Car;
  customerId: {
    _id: string;
    name: string;
    phone: string;
  };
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
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState(0);

  // Lists
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [cars, setCars] = useState<Car[]>([]);

  // Loaders
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [driversLoading, setDriversLoading] = useState(true);
  const [carsLoading, setCarsLoading] = useState(true);

  // Financial Modifying State
  const [financialDialogOpen, setFinancialDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [editTotal, setEditTotal] = useState(0);
  const [editAdvance, setEditAdvance] = useState(0);
  const [editStatus, setEditStatus] = useState("");
  const [editDriverId, setEditDriverId] = useState("");
  const [financialLoading, setFinancialLoading] = useState(false);

  // Car Dialog State
  const [carDialogOpen, setCarDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [carName, setCarName] = useState("");
  const [carModel, setCarModel] = useState("Kia Carens");
  const [carPrice, setCarPrice] = useState(3000);
  const [carImage, setCarImage] = useState("");
  const [carImageName, setCarImageName] = useState("");
  const [carDialogError, setCarDialogError] = useState("");
  const [carDialogLoading, setCarDialogLoading] = useState(false);

  // Driver License Dialog State
  const [licenseDialogOpen, setLicenseDialogOpen] = useState(false);
  const [viewLicenseUrl, setViewLicenseUrl] = useState("");

  // Report Date range State
  const [reportFrom, setReportFrom] = useState("");
  const [reportTo, setReportTo] = useState("");
  const [reportLoading, setReportLoading] = useState(false);

  // Guard routing
  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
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
      console.error(err);
    } finally {
      setBookingsLoading(false);
    }
  };

  const fetchDrivers = async () => {
    setDriversLoading(true);
    try {
      const res = await fetch("/api/drivers");
      const data = await res.json();
      if (data.drivers) setDrivers(data.drivers);
    } catch (err) {
      console.error(err);
    } finally {
      setDriversLoading(false);
    }
  };

  const fetchCars = async () => {
    setCarsLoading(true);
    try {
      const res = await fetch("/api/cars");
      const data = await res.json();
      if (data.cars) setCars(data.cars);
    } catch (err) {
      console.error(err);
    } finally {
      setCarsLoading(false);
    }
  };

  // Load dashboard tables
  useEffect(() => {
    if (user && user.role === "admin") {
      setTimeout(() => {
        fetchBookings();
        fetchDrivers();
        fetchCars();
      }, 0);
    }
  }, [user]);

  // Driver Approval Handler
  const handleApproveDriver = async (driverId: string, status: "approved" | "rejected") => {
    try {
      const res = await fetch(`/api/drivers/${driverId}/approve`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchDrivers();
        fetchBookings(); // driver updates status
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Financial details edit modal
  const handleOpenFinancial = (booking: Booking) => {
    setSelectedBooking(booking);
    setEditTotal(booking.totalAmount);
    setEditAdvance(booking.advancePaid);
    setEditStatus(booking.status);
    setEditDriverId(booking.driverId?._id || "");
    setFinancialDialogOpen(true);
  };

  const handleSaveFinancials = async () => {
    setFinancialLoading(true);
    try {
      const res = await fetch(`/api/bookings/${selectedBooking?._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driverId: editDriverId || null,
          totalAmount: editTotal,
          advancePaid: editAdvance,
          status: editStatus,
        }),
      });

      if (res.ok) {
        fetchBookings();
        fetchDrivers(); // driver availability update
        setFinancialDialogOpen(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFinancialLoading(false);
    }
  };

  // Add / Edit Car
  const handleOpenCarDialog = (car: Car | null) => {
    setEditingCar(car);
    setCarDialogError("");
    setCarImage("");
    setCarImageName("");
    if (car) {
      setCarName(car.name);
      setCarModel(car.model);
      setCarPrice(car.pricePerDay);
    } else {
      setCarName("");
      setCarModel("Kia Carens");
      setCarPrice(3000);
    }
    setCarDialogOpen(true);
  };

  const handleCarImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCarImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCarImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCar = async () => {
    setCarDialogError("");
    setCarDialogLoading(true);

    if (!carName || !carModel || !carPrice) {
      setCarDialogError("Please fill in all details");
      setCarDialogLoading(false);
      return;
    }

    if (!editingCar && !carImage) {
      setCarDialogError("Please select a car photo image");
      setCarDialogLoading(false);
      return;
    }

    try {
      const url = editingCar ? `/api/cars/${editingCar._id}` : "/api/cars";
      const method = editingCar ? "PUT" : "POST";
      const payload = {
        name: carName,
        model: carModel,
        pricePerDay: carPrice,
        ...(carImage ? { image: carImage } : {}),
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Save car failed");
      }

      fetchCars();
      setCarDialogOpen(false);
    } catch (err: unknown) {
      const error = err as Error;
      setCarDialogError(error.message || "Failed to update car fleet.");
    } finally {
      setCarDialogLoading(false);
    }
  };

  const handleDeleteCar = async (carId: string) => {
    if (!confirm("Are you sure you want to delete this car?")) return;
    try {
      const res = await fetch(`/api/cars/${carId}`, { method: "DELETE" });
      if (res.ok) {
        fetchCars();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Download CSV report
  const handleDownloadReport = async () => {
    setReportLoading(true);
    try {
      let query = "";
      if (reportFrom || reportTo) {
        const params = new URLSearchParams();
        if (reportFrom) params.append("fromDate", reportFrom);
        if (reportTo) params.append("toDate", reportTo);
        query = `?${params.toString()}`;
      }

      window.open(`/api/reports${query}`);
    } catch (err) {
      console.error(err);
    } finally {
      setReportLoading(false);
    }
  };

  // Metric aggregates
  const calculateKPIs = () => {
    const total = bookings.length;
    const revenue = bookings
      .filter((b) => b.status === "completed" || b.status === "ongoing")
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const activeDrv = drivers.filter((d) => d.status === "approved" && d.availability).length;
    return { total, revenue, activeDrv };
  };

  const kpis = calculateKPIs();

  if (isLoading || !user) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 6, flexGrow: 1 }}>
        <Typography variant="h2" sx={{ fontWeight: 800, mb: 4 }}>
          Admin Dashboard
        </Typography>

        {/* METRICS CARDS */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{ bgcolor: "primary.main", color: "white", p: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ opacity: 0.8, fontWeight: 700 }}>
                  TOTAL RIDE BOOKINGS
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 800, mt: 1 }}>
                  {bookingsLoading ? <CircularProgress size={28} sx={{ color: "white" }} /> : kpis.total}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{ bgcolor: "secondary.main", color: "white", p: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ opacity: 0.8, fontWeight: 700 }}>
                  TOTAL REVENUE (₹)
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 800, mt: 1 }}>
                  {bookingsLoading ? <CircularProgress size={28} sx={{ color: "white" }} /> : `₹${kpis.revenue}`}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{ bgcolor: "#334155", color: "white", p: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ opacity: 0.8, fontWeight: 700 }}>
                  ACTIVE DRIVERS ONLINE
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 800, mt: 1 }}>
                  {driversLoading ? <CircularProgress size={28} sx={{ color: "white" }} /> : kpis.activeDrv}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 4 }}>
          <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)}>
            <Tab icon={<BookIcon />} label="Bookings Management" iconPosition="start" />
            <Tab icon={<PersonIcon />} label="Driver Verification" iconPosition="start" />
            <Tab icon={<DirectionsCarIcon />} label="Fleet Cars" iconPosition="start" />
            <Tab icon={<AssessmentIcon />} label="Financial Reports" iconPosition="start" />
          </Tabs>
        </Box>

        {/* TAB 0: BOOKINGS MANAGEMENT */}
        {activeTab === 0 && (
          <Box>
            {bookingsLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}><CircularProgress /></Box>
            ) : bookings.length === 0 ? (
              <Alert severity="info">No bookings exist in the database.</Alert>
            ) : (
              <TableContainer component={Paper} sx={{ border: "1px solid #e2e8f0" }}>
                <Table>
                  <TableHead sx={{ bgcolor: "#f8fafc" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Car / Route</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Customer Details</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Dates</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Assigned Driver</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Financial Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bookings.map((booking) => (
                      <TableRow key={booking._id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {booking.carId?.name || "Kia Fleet"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {booking.fromLocation} → {booking.toLocation}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{booking.customerId?.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{booking.customerId?.phone}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{new Date(booking.fromDate).toLocaleDateString()}</Typography>
                          <Typography variant="caption" color="text.secondary">to {new Date(booking.toDate).toLocaleDateString()}</Typography>
                        </TableCell>
                        <TableCell>
                          {booking.driverId ? (
                            <Chip label={booking.driverId.name} color="primary" size="small" variant="outlined" />
                          ) : (
                            <Chip label="Unassigned" color="warning" size="small" />
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" component="div">Total: ₹{booking.totalAmount}</Typography>
                          <Typography variant="caption" component="div" color="success.main">Paid: ₹{booking.advancePaid}</Typography>
                          <Typography variant="caption" component="div" color="error.main">Due: ₹{booking.remainingAmount}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={booking.status.toUpperCase()} size="small" color={booking.status === "completed" ? "success" : booking.status === "ongoing" ? "warning" : "default"} />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton onClick={() => handleOpenFinancial(booking)}>
                            <EditIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}

        {/* TAB 1: DRIVER VERIFICATION */}
        {activeTab === 1 && (
          <Box>
            {driversLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}><CircularProgress /></Box>
            ) : drivers.length === 0 ? (
              <Alert severity="info">No drivers are registered yet.</Alert>
            ) : (
              <TableContainer component={Paper} sx={{ border: "1px solid #e2e8f0" }}>
                <Table>
                  <TableHead sx={{ bgcolor: "#f8fafc" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Driver Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>City</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>License Image</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {drivers.map((driver) => (
                      <TableRow key={driver._id} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{driver.userId?.name}</TableCell>
                        <TableCell>{driver.userId?.phone}</TableCell>
                        <TableCell>{driver.location}</TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                              setViewLicenseUrl(driver.licenseImage);
                              setLicenseDialogOpen(true);
                            }}
                          >
                            View License
                          </Button>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={driver.status.toUpperCase()}
                            color={driver.status === "approved" ? "success" : driver.status === "rejected" ? "error" : "warning"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          {driver.status === "pending" && (
                            <Stack direction="row" spacing={1} sx={{ justifyContent: "center" }}>
                              <IconButton color="success" onClick={() => handleApproveDriver(driver._id, "approved")}>
                                <CheckIcon />
                              </IconButton>
                              <IconButton color="error" onClick={() => handleApproveDriver(driver._id, "rejected")}>
                                <CloseIcon />
                              </IconButton>
                            </Stack>
                          )}
                          {driver.status !== "pending" && (
                            <Typography variant="body2" color="text.secondary">Reviewed</Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}

        {/* TAB 2: CARS FLEET */}
        {activeTab === 2 && (
          <Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 3 }}>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenCarDialog(null)}>
                Add Fleet Car
              </Button>
            </Box>

            {carsLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}><CircularProgress /></Box>
            ) : (
              <Grid container spacing={3}>
                {cars.map((car) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={car._id}>
                    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                      <Box sx={{ position: "relative" }}>
                        <CardMedia component="img" height="180" image={car.image} alt={car.name} />
                        <Box sx={{ position: "absolute", top: 8, right: 8, bgcolor: "rgba(255,255,255,0.9)", borderRadius: 1.5, display: "flex" }}>
                          <IconButton size="small" color="primary" onClick={() => handleOpenCarDialog(car)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDeleteCar(car._id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>{car.name}</Typography>
                          <Chip label={car.available ? "Ready" : "Booked"} color={car.available ? "secondary" : "default"} size="small" />
                        </Stack>
                        <Typography variant="body2" color="text.secondary">Model: {car.model}</Typography>
                        <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 800, mt: 1 }}>₹{car.pricePerDay} / day</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* TAB 3: FINANCIAL REPORTS */}
        {activeTab === 3 && (
          <Box>
            <Paper sx={{ p: 4, borderRadius: 3, maxWidth: 600, border: "1px solid #e2e8f0" }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>Download CSV Booking Reports</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                Filter booking transactions by date ranges and export full financials as a spreadsheet.
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="From Date (Optional)"
                    type="date"
                    value={reportFrom}
                    onChange={(e) => setReportFrom(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    fullWidth
                    label="To Date (Optional)"
                    type="date"
                    value={reportTo}
                    onChange={(e) => setReportTo(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Stack>

                <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleDownloadReport} disabled={reportLoading} sx={{ py: 1.5 }}>
                  {reportLoading ? <CircularProgress size={24} color="inherit" /> : "Download CSV Report"}
                </Button>
              </Box>
            </Paper>
          </Box>
        )}
      </Container>

      {/* RIDE ASSIGNMENT & FINANCIAL DIALOG */}
      <Dialog open={financialDialogOpen} onClose={() => setFinancialDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>Modify Booking &amp; Assign Driver</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 1 }}>
            {/* Driver Assignment Dropdown */}
            <FormControl fullWidth>
              <InputLabel id="assign-driver-label">Assign Driver</InputLabel>
              <Select
                labelId="assign-driver-label"
                value={editDriverId}
                label="Assign Driver"
                onChange={(e) => setEditDriverId(e.target.value)}
              >
                <MenuItem value="">-- Unassign / None --</MenuItem>
                {drivers
                  .filter((d) => d.status === "approved" && (d.availability || d.userId?._id === selectedBooking?.driverId?._id))
                  .map((d) => (
                    <MenuItem key={d._id} value={d.userId?._id}>
                      {d.userId?.name} ({d.location})
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>

            <Divider />

            {/* Financial Details */}
            <TextField
              fullWidth
              label="Total Ride Price (₹)"
              type="number"
              value={editTotal}
              onChange={(e) => setEditTotal(Number(e.target.value))}
            />
            <TextField
              fullWidth
              label="Advance Paid (₹)"
              type="number"
              value={editAdvance}
              onChange={(e) => setEditAdvance(Number(e.target.value))}
            />

            <Divider />

            {/* Status */}
            <FormControl fullWidth>
              <InputLabel id="assign-status-label">Ride Status</InputLabel>
              <Select
                labelId="assign-status-label"
                value={editStatus}
                label="Ride Status"
                onChange={(e) => setEditStatus(e.target.value)}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="ongoing">Ongoing</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setFinancialDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSaveFinancials} disabled={financialLoading}>
            {financialLoading ? <CircularProgress size={24} /> : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* FLEET CAR DIALOG */}
      <Dialog open={carDialogOpen} onClose={() => setCarDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingCar ? `Edit Car: ${editingCar.name}` : "Add Fleet Car"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 1 }}>
            {carDialogError && <Alert severity="error">{carDialogError}</Alert>}

            <TextField
              fullWidth
              label="Car Name"
              value={carName}
              onChange={(e) => setCarName(e.target.value)}
              placeholder="e.g. Kia Carens IVT"
              required
            />

            <FormControl fullWidth required>
              <InputLabel id="car-model-label">Car Model</InputLabel>
              <Select
                labelId="car-model-label"
                value={carModel}
                label="Car Model"
                onChange={(e) => setCarModel(e.target.value)}
              >
                <MenuItem value="Kia Carens">Kia Carens</MenuItem>
                <MenuItem value="Kia Seltos">Kia Seltos</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Rent Price Per Day (₹)"
              type="number"
              value={carPrice}
              onChange={(e) => setCarPrice(Number(e.target.value))}
              required
            />

            <Box>
              <input
                accept="image/*"
                style={{ display: "none" }}
                id="car-upload-file"
                type="file"
                onChange={handleCarImageUpload}
              />
              <label htmlFor="car-upload-file">
                <Button variant="outlined" component="span" fullWidth startIcon={<CloudUploadIcon />} sx={{ py: 1.2, borderStyle: "dashed" }}>
                  Upload Car Image Photo
                </Button>
              </label>
              {carImageName && (
                <Typography variant="caption" component="div" sx={{ mt: 1, color: "text.secondary" }}>
                  Selected: {carImageName}
                </Typography>
              )}
              {carImage && (
                <Box component="img" src={carImage} alt="Car Preview" sx={{ mt: 2, width: "100%", maxHeight: 150, objectFit: "contain", borderRadius: 2, border: "1px solid #cbd5e1" }} />
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setCarDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSaveCar} disabled={carDialogLoading}>
            {carDialogLoading ? <CircularProgress size={24} /> : "Save Car"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DRIVER LICENSE VIEWER */}
      <Dialog open={licenseDialogOpen} onClose={() => setLicenseDialogOpen(false)} fullWidth maxWidth="md">
        <DialogTitle sx={{ fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          Driving License Document Preview
          <IconButton onClick={() => setLicenseDialogOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", justifyContent: "center", bgcolor: "#f1f5f9", p: 2, borderRadius: 2, minHeight: 300 }}>
            {viewLicenseUrl ? (
              <Box component="img" src={viewLicenseUrl} alt="Driving License" sx={{ maxWidth: "100%", maxHeight: 500, objectFit: "contain" }} />
            ) : (
              <Typography variant="body2" color="text.secondary">No document loaded</Typography>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      <Footer />
    </Box>
  );
}
