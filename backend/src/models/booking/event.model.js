const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema(
  {
    name: String,
    venue: String,
    dateTime: Date,
    totalSeats: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", EventSchema);