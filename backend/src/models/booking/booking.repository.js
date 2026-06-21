const Event = require("./event.model");
const Seat = require("./seat.model");
const Reservation = require("./reservation.model");

class BookingRepository {
  static getEvents = async () => {
    return await Event.find();
  };

  static createEvent = async (payload) => {
    const event = await Event.create(payload);

    const seats = [];

    for (let i = 1; i <= payload.totalSeats; i++) {
      seats.push({
        eventId: event._id,
        seatNumber: `A${i}`,
        status: "available",
      });
    }

    await Seat.insertMany(seats);

    return event;
  };

  static getEventById = async (eventId) => {
  const event = await Event.findById(eventId);

  const seats = await Seat.find({
    eventId,
  });

  return {
    event,
    seats,
  };
};

static reserveSeats = async (payload) => {
  const {
    userId,
    eventId,
    seatNumbers
  } = payload;

  // Find seats
  const seats = await Seat.find({
    eventId,
    seatNumber: { $in: seatNumbers }
  });

  // Check if all seats available
  const unavailableSeats = seats.filter(
    seat => seat.status !== "available"
  );

  if (unavailableSeats.length) {
    throw new Error(
      "Some seats are already reserved/booked"
    );
  }

  // Mark seats reserved
  await Seat.updateMany(
    {
      eventId,
      seatNumber: { $in: seatNumbers }
    },
    {
      $set: {
        status: "reserved"
      }
    }
  );

  // Expire after 10 mins
  const expiresAt = new Date(
    Date.now() + 10 * 60 * 1000
  );

  const reservation =
    await Reservation.create({
      userId,
      eventId,
      seatNumbers,
      expiresAt
    });

  return reservation;
};


static confirmBooking = async (payload) => {
  const {
    reservationId
  } = payload;

  const reservation =
    await Reservation.findById(reservationId);

  if (!reservation) {
    throw new Error("Reservation not found");
  }

  if (reservation.expiresAt < new Date()) {
    throw new Error("Reservation expired");
  }

  await Seat.updateMany(
    {
      eventId: reservation.eventId,
      seatNumber: {
        $in: reservation.seatNumbers,
      },
    },
    {
      $set: {
        status: "booked",
      },
    }
  );

  await Reservation.findByIdAndDelete(reservationId);

  return {
    message: "Booking confirmed",
    reservation,
  };
};
}

module.exports = BookingRepository;