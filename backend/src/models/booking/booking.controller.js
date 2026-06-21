const BookingRepository = require("./booking.repository");

class BookingController {
  static getEvents = async (req, res, next) => {
    try {
      const data = await BookingRepository.getEvents();

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };

static createEvent = async (req, res, next) => {
  try {
    const event = await BookingRepository.createEvent(req.body);

    return res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

static getEventById = async (req, res, next) => {
  try {
    const data = await BookingRepository.getEventById(
      req.params.id
    );

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

static reserveSeats = async (req, res, next) => {
  try {
    const data =
      await BookingRepository.reserveSeats(req.body);

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

  static confirmBooking = async (req, res, next) => {
  try {
    const data =
      await BookingRepository.confirmBooking(req.body);

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

}

module.exports = BookingController;