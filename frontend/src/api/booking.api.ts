import axios from "axios";

const API_URL = "http://localhost:5001/api/booking";

function unwrapError(error: any): Error {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong";

  return new Error(message);
}

export const getEvents = async () => {
  try {
    const res = await axios.get(`${API_URL}/events`);
    return res.data;
  } catch (error) {
    throw unwrapError(error);
  }
};

export const getEventById = async (id: string) => {
  try {
    const res = await axios.get(`${API_URL}/events/${id}`);
    return res.data;
  } catch (error) {
    throw unwrapError(error);
  }
};

export const createEvent = async (payload: {
  name: string;
  venue: string;
  dateTime: string;
  totalSeats: number;
}) => {
  try {
    const res = await axios.post(`${API_URL}/events`, payload);
    return res.data;
  } catch (error) {
    throw unwrapError(error);
  }
};

export const reserveSeats = async (payload: {
  userId: string;
  eventId: string;
  seatNumbers: string[];
}) => {
  try {
    const res = await axios.post(`${API_URL}/reserve`, payload);
    return res.data;
  } catch (error) {
    throw unwrapError(error);
  }
};

export const confirmBooking = async (payload: {
  reservationId: string;
}) => {
  try {
    const res = await axios.post(`${API_URL}/bookings`, payload);
    return res.data;
  } catch (error) {
    throw unwrapError(error);
  }
};