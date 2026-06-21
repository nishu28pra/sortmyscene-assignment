const router = require("express").Router();
const BookingController = require("./booking.controller");

router.get("/events", BookingController.getEvents);

router.post("/events", BookingController.createEvent);

router.get("/events/:id", BookingController.getEventById);

router.post(
  "/reserve",
  BookingController.reserveSeats
);

router.post(
  "/bookings",
  BookingController.confirmBooking
);

module.exports = router;