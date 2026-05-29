import React from "react";
import { Box, Typography, Container, Grid, Link, Divider } from "@mui/material";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";

export default function Footer() {
  return (
    <Box sx={{ bgcolor: "background.paper", borderTop: "1px solid #f1f5f9", pt: 6, pb: 4, mt: "auto" }}>
      <Container maxWidth="lg">
        <Grid container spacing={4} sx={{ justifyContent: "space-between" }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <Box
                sx={{
                  background: "linear-gradient(135deg, #1e3a8a 0%, #10b981 100%)",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                }}
              >
                <TravelExploreIcon sx={{ fontSize: "1.1rem" }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: "primary.main" }}>
                Annapurna Tours
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 300 }}>
              Premium car rental booking platform facilitating safe, dependable rides with top-tier driver support.
            </Typography>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Typography variant="subtitle2" color="text.primary" sx={{ fontWeight: 700, mb: 2 }}>
              Quick Links
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Link href="/" color="text.secondary" variant="body2" underline="none" sx={{ "&:hover": { color: "primary.main" } }}>
                Home
              </Link>
              <Link href="/login" color="text.secondary" variant="body2" underline="none" sx={{ "&:hover": { color: "primary.main" } }}>
                Book a Ride
              </Link>
              <Link href="/signup" color="text.secondary" variant="body2" underline="none" sx={{ "&:hover": { color: "primary.main" } }}>
                Become a Driver
              </Link>
            </Box>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Typography variant="subtitle2" color="text.primary" sx={{ fontWeight: 700, mb: 2 }}>
              Support
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Email: support@annapurnatours.com
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Phone: +91 98765 43210
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Hours: 24/7 Helpline
              </Typography>
            </Box>
          </Grid>
        </Grid>
        <Divider sx={{ my: 4 }} />
        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Annapurna Tours and Travels. All rights reserved.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Made with ❤️ for premium travel experiences.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
