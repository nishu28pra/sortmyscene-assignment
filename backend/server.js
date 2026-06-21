const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cron = require("node-cron");
require("dotenv").config();


const Reservation = require("./src/models/booking/reservation.model");
const Seat = require("./src/models/booking/seat.model");
const bookingRoutes = require("./src/models/booking/booking.router");

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
  })
  .catch((err) => {
    console.log("❌ MongoDB Error", err);
  });

app.get("/", (req, res) => {
  res.send("Booking Event API Running");
});


cron.schedule("* * * * *", async () => {
  try {
    const expiredReservations = await Reservation.find({
      expiresAt: { $lt: new Date() },
    });

    for (const reservation of expiredReservations) {
      await Seat.updateMany(
        {
          eventId: reservation.eventId,
          seatNumber: {
            $in: reservation.seatNumbers,
          },
          status: "reserved",
        },
        {
          $set: {
            status: "available",
          },
        }
      );

      await Reservation.findByIdAndDelete(
        reservation._id
      );
    }

    if (expiredReservations.length > 0) {
      console.log(
        `Released ${expiredReservations.length} expired reservation(s)`
      );
    }
  } catch (error) {
    console.error("Cron Error:", error);
  }
});

// Register Routes
app.use("/api/booking", bookingRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});