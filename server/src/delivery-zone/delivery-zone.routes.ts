
import express from "express";

const router = express.Router();

// =====================================================
// DELIVERY ZONE CONFIGURATION
// =====================================================

const DELIVERY_CENTER = {
  latitude: 14.48571,
  longitude: -17.07560
};

const DELIVERY_RADIUS_KM = 5;

// =====================================================
// CALCULATE DISTANCE USING HAVERSINE FORMULA
// =====================================================

const calculateDistance = (
  latitude: number,
  longitude: number
): number => {
  const earthRadiusKm = 6371;

  const toRadians = (degrees: number): number =>
    degrees * (Math.PI / 180);

  const latitudeDifference = toRadians(
    latitude - DELIVERY_CENTER.latitude
  );

  const longitudeDifference = toRadians(
    longitude - DELIVERY_CENTER.longitude
  );

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(DELIVERY_CENTER.latitude)) *
    Math.cos(toRadians(latitude)) *
    Math.sin(longitudeDifference / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
};

// =====================================================
// GET DELIVERY ZONE CONFIGURATION
// GET /api/delivery-zone
// PUBLIC
// =====================================================

router.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Delivery zone configuration retrieved successfully.",
    data: {
      center: DELIVERY_CENTER,
      radiusKm: DELIVERY_RADIUS_KM,
      city: "Somone",
      country: "Senegal"
    }
  });
});

// =====================================================
// CHECK DELIVERY AVAILABILITY
// POST /api/delivery-zone/check
// PUBLIC
// =====================================================

router.post("/check", (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      res.status(400).json({
        success: false,
        message: "Valid GPS latitude and longitude are required."
      });
      return;
    }

    const distance = calculateDistance(latitude, longitude);

    const isDeliverable = distance <= DELIVERY_RADIUS_KM;

    res.json({
      success: true,
      message: isDeliverable
        ? "Great! Your location is inside our delivery zone."
        : "Sorry, your location is outside our delivery zone.",
      data: {
        isDeliverable,
        distanceKm: Number(distance.toFixed(2)),
        radiusKm: DELIVERY_RADIUS_KM,
        center: DELIVERY_CENTER
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to check delivery availability."
    });
  }
});

export default router;
