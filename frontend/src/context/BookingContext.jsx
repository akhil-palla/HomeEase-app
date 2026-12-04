import { createContext, useContext, useState } from "react";
import { services } from "../data/services";
import { formatISTDateTime, getISTDateISO } from "../utils/formatters";

const BOOKINGS_STORAGE_KEY = "homeease_demo_bookings_v1";

function findServiceMeta(slug) {
  return services.find((item) => item.slug === slug) || services[0];
}

const INITIAL_BOOKINGS = [
  {
    id: "HE-1001",
    customer: "Rahul Sharma",
    customerEmail: "customer@homeease.demo",
    customerAvatar: "/images/avatars/customer.jpg",
    provider: "Arjun Kumar",
    providerAvatar: "/images/avatars/provider.jpg",
    serviceSlug: "full-home-cleaning",
    service: "Full Home Cleaning",
    image: findServiceMeta("full-home-cleaning").image,
    amountInr: 1499,
    date: getISTDateISO(),
    time: "10:00 AM – 11:00 AM IST",
    address: "Madhapur, Hyderabad",
    city: "Hyderabad",
    status: "Pending",
    payment: "Pending",
    createdAtIST: "03 Dec 2026, 09:15 AM IST",
  },
  {
    id: "HE-1002",
    customer: "Priya Reddy",
    customerEmail: "priya@example.com",
    customerAvatar: "/images/avatars/customer.jpg",
    provider: "Ravi Kumar",
    providerAvatar: "/images/avatars/provider.jpg",
    serviceSlug: "bathroom-cleaning",
    service: "Bathroom Cleaning",
    image: findServiceMeta("bathroom-cleaning").image,
    amountInr: 599,
    date: getISTDateISO(),
    time: "02:00 PM – 03:00 PM IST",
    address: "Kondapur, Hyderabad",
    city: "Hyderabad",
    status: "Accepted",
    payment: "Paid",
    createdAtIST: "03 Dec 2026, 10:30 AM IST",
  },
  {
    id: "HE-1003",
    customer: "Kiran Kumar",
    customerEmail: "kiran@example.com",
    customerAvatar: "/images/avatars/customer.jpg",
    provider: "Arjun Kumar",
    providerAvatar: "/images/avatars/provider.jpg",
    serviceSlug: "kitchen-cleaning",
    service: "Kitchen Cleaning",
    image: findServiceMeta("kitchen-cleaning").image,
    amountInr: 799,
    date: getISTDateISO(),
    time: "11:00 AM – 12:00 PM IST",
    address: "Gachibowli, Hyderabad",
    city: "Hyderabad",
    status: "Completed",
    payment: "Paid",
    createdAtIST: "02 Dec 2026, 04:45 PM IST",
  },
  {
    id: "HE-1004",
    customer: "Rahul Sharma",
    customerEmail: "customer@homeease.demo",
    customerAvatar: "/images/avatars/customer.jpg",
    provider: "Arjun Kumar",
    providerAvatar: "/images/avatars/provider.jpg",
    serviceSlug: "ac-repair",
    service: "AC Repair",
    image: findServiceMeta("ac-repair").image,
    amountInr: 499,
    date: getISTDateISO(),
    time: "04:00 PM – 05:00 PM IST",
    address: "Banjara Hills, Hyderabad",
    city: "Hyderabad",
    status: "Completed",
    payment: "Paid",
    createdAtIST: "01 Dec 2026, 01:20 PM IST",
  },
];

function loadBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : INITIAL_BOOKINGS;
  } catch {
    return INITIAL_BOOKINGS;
  }
}

function persistBookings(bookings) {
  try {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage issues
  }
}

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState(() => loadBookings());

  function addBooking(bookingInput) {
    const serviceMeta = findServiceMeta(bookingInput.serviceSlug);
    const newBooking = {
      id: `HE-${1005 + bookings.length}`,
      customer: bookingInput.fullName,
      customerEmail: bookingInput.customerEmail || "customer@homeease.demo",
      customerAvatar: "/images/avatars/customer.jpg",
      provider: bookingInput.provider || "Arjun Kumar",
      providerAvatar: "/images/avatars/provider.jpg",
      serviceSlug: serviceMeta.slug,
      service: serviceMeta.name,
      image: serviceMeta.image,
      amountInr: serviceMeta.priceInr,
      date: bookingInput.appointmentDate,
      time: bookingInput.appointmentTime,
      address: `${bookingInput.address}, ${bookingInput.city}`,
      city: bookingInput.city,
      status: "Pending",
      payment: "Pending",
      createdAtIST: formatISTDateTime(new Date()),
    };

    setBookings((previous) => {
      const updated = [newBooking, ...previous];
      persistBookings(updated);
      return updated;
    });

    return newBooking;
  }

  function updateBookingStatus(id, newStatus) {
    setBookings((previous) => {
      const updated = previous.map((booking) =>
        booking.id === id
          ? {
              ...booking,
              status: newStatus,
              payment: newStatus === "Completed" ? "Paid" : booking.payment,
            }
          : booking
      );
      persistBookings(updated);
      return updated;
    });
  }

  return (
    <BookingContext.Provider
      value={{
        bookings,
        addBooking,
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
