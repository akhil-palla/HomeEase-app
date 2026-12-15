// Bookings for whoever is logged in, loaded from the backend.
//
//   Customer -> GET /api/bookings/my
//   Provider -> GET /api/bookings/open  (new requests anyone can accept)
//             + GET /api/bookings/assigned (jobs this provider accepted)
//   Admin    -> GET /api/admin/bookings
//
// Each booking is reshaped to the fields the dashboards already used
// (id, service, amountInr, date, time, status, payment, ...).

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";
import {
  formatISTDateTime,
  getISTDateISO,
  IST_TIME_SLOTS,
} from "../utils/formatters";

// "10:00 AM – 11:00 AM IST" -> "10:00" (what the backend expects)
export function slotLabelToStartTime(label) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(label || "");
  if (!match) return "";
  let hours = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hours += 12;
  return `${String(hours).padStart(2, "0")}:${match[2]}`;
}

// "10:00:00" -> "10:00 AM – 11:00 AM IST"
function startTimeToSlotLabel(startTime) {
  const start = String(startTime || "").slice(0, 5);
  return (
    IST_TIME_SLOTS.find((label) => slotLabelToStartTime(label) === start) ||
    `${start} IST`
  );
}

// The backend says "Successful"; the dashboards show "Paid"
const PAYMENT_LABELS = { Successful: "Paid" };

export function toFrontendBooking(apiBooking) {
  return {
    id: apiBooking.booking_code || `HE-${apiBooking.booking_id}`,
    bookingId: apiBooking.booking_id,
    customer: apiBooking.customer_name || apiBooking.contact_name,
    customerEmail: apiBooking.customer_email,
    customerPhone: apiBooking.contact_phone,
    customerAvatar: "/images/avatars/customer.jpg",
    provider: apiBooking.provider_name || "Not assigned yet",
    providerPhone: apiBooking.provider_phone,
    providerAvatar: "/images/avatars/provider.jpg",
    isAssigned: Boolean(apiBooking.provider_id),
    serviceSlug: apiBooking.service_slug,
    service: apiBooking.service_name,
    image: apiBooking.service_image,
    amountInr: Number(apiBooking.total_amount) || 0,
    date: getISTDateISO(new Date(apiBooking.booking_date)),
    time: startTimeToSlotLabel(apiBooking.start_time),
    address: apiBooking.address_text,
    city: apiBooking.city,
    status: apiBooking.status,
    payment: PAYMENT_LABELS[apiBooking.payment_status] || apiBooking.payment_status || "Pending",
    instructions: apiBooking.special_instructions,
    createdAtIST: formatISTDateTime(apiBooking.created_at),
  };
}

async function fetchBookingsFor(role) {
  if (role === "Customer") {
    const data = await api.get("/api/bookings/my");
    return data.bookings;
  }
  if (role === "Provider") {
    const [open, assigned] = await Promise.all([
      api.get("/api/bookings/open"),
      api.get("/api/bookings/assigned"),
    ]);
    return [...open.bookings, ...assigned.bookings];
  }
  if (role === "Admin") {
    const data = await api.get("/api/admin/bookings?limit=100");
    return data.bookings;
  }
  return [];
}

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const { currentUser } = useAuth();
  const role = currentUser?.role;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshBookings = useCallback(async () => {
    if (!role) {
      setBookings([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const list = await fetchBookingsFor(role);
      // newest first, and no duplicates
      const unique = [...new Map(list.map((b) => [b.booking_id, b])).values()];
      unique.sort((a, b) => b.booking_id - a.booking_id);
      setBookings(unique.map(toFrontendBooking));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [role]);

  // Reload whenever a different user logs in (or logs out)
  const userId = currentUser?.id;
  useEffect(() => {
    refreshBookings();
  }, [refreshBookings, userId]);

  // Customer: POST /api/bookings. Throws an Error with the backend's message on failure.
  async function addBooking(bookingInput) {
    const data = await api.post("/api/bookings", {
      service_slug: bookingInput.serviceSlug,
      booking_date: bookingInput.appointmentDate,
      start_time: slotLabelToStartTime(bookingInput.appointmentTime),
      contact_name: bookingInput.fullName.trim(),
      contact_phone: bookingInput.phone,
      address_text: [bookingInput.address.trim(), bookingInput.state, bookingInput.postalCode]
        .filter(Boolean)
        .join(", "),
      city: bookingInput.city.trim(),
      special_instructions: bookingInput.instructions?.trim() || undefined,
    });
    const booking = toFrontendBooking(data.booking);
    setBookings((previous) => [booking, ...previous]);
    return booking;
  }

  // Customer: PATCH /api/bookings/:id/cancel
  async function cancelBooking(bookingId, reason = "") {
    await api.patch(`/api/bookings/${bookingId}/cancel`, {
      cancel_reason: reason || undefined,
    });
    await refreshBookings();
  }

  // Customer: POST /api/payments (simulated payment)
  async function payForBooking(bookingId, paymentMethod = "UPI") {
    await api.post("/api/payments", {
      booking_id: bookingId,
      payment_method: paymentMethod,
    });
    await refreshBookings();
  }

  // Provider: accept / reject / start / complete
  async function updateBookingStatus(bookingId, newStatus) {
    if (newStatus === "Accepted") {
      await api.patch(`/api/bookings/${bookingId}/accept`);
    } else if (newStatus === "Rejected") {
      await api.patch(`/api/bookings/${bookingId}/reject`);
    } else {
      await api.patch(`/api/bookings/${bookingId}/status`, { status: newStatus });
    }
    await refreshBookings();
  }

  return (
    <BookingContext.Provider
      value={{
        bookings,
        loading,
        error,
        refreshBookings,
        addBooking,
        cancelBooking,
        payForBooking,
        updateBookingStatus,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  return useContext(BookingContext);
}
