import ApiError from "../utils/ApiError.js";
import { ROLES, CITIES } from "../constants/enums.js";
import {
    findActiveService,
    findAddressOfUser,
    createBooking,
    findBookingById,
    findBookingsByCustomer,
    findBookingsByProvider,
    findOpenBookingsForProvider,
    findProviderByUserId,
    providerOffersService,
    decideOpenBooking,
    moveProviderBooking,
    cancelCustomerBooking
} from "../models/bookingModel.js";
import { notify } from "../models/notificationModel.js";
import { refundBookingPayment } from "../models/paymentModel.js";

// Booking statuses exactly as the database stores them.
// TODO: switch to BOOKING_STATUS from enums.js once Pavani updates it
// to these values (it currently has lowercase ones the DB rejects).
export const STATUS = {
    PENDING: "Pending",
    ACCEPTED: "Accepted",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled"
};

// Which step a provider is allowed to take from each status
const PROVIDER_NEXT_STEP = {
    [STATUS.ACCEPTED]: STATUS.IN_PROGRESS,     // "Start Job"
    [STATUS.IN_PROGRESS]: STATUS.COMPLETED     // "Complete"
};

// Every slot on the frontend is one hour, from 09:00 to 19:00 IST
export const SLOT_MINUTES = 60;
export const FIRST_SLOT = "09:00";
export const LAST_SLOT = "18:00";

// "10:00" + 60 -> "11:00"
const addMinutes = (time, minutes) => {
    const [h, m] = time.split(":").map(Number);
    const total = h * 60 + m + minutes;
    const hh = String(Math.floor(total / 60)).padStart(2, "0");
    const mm = String(total % 60).padStart(2, "0");
    return `${hh}:${mm}`;
};

// Today's date and time in India, e.g. { date: "2026-12-07", time: "18:10" }
const nowInIST = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
};

// Logged-in provider's profile, checked to be allowed to work
const getActiveProvider = async (userId) => {
    const provider = await findProviderByUserId(userId);
    if (!provider) {
        throw new ApiError(403, "Provider profile not found");
    }
    if (provider.verification_status !== "approved") {
        throw new ApiError(403, "Your provider account is not approved yet");
    }
    return provider;
};

// ---------------------------------------------------------------------
// CUSTOMER
// ---------------------------------------------------------------------

// POST /api/bookings
export const createNewBooking = async (req, res) => {
    const {
        service_id,
        service_slug,
        booking_date,
        start_time,
        address_id,
        contact_name,
        contact_phone,
        special_instructions
    } = req.body;
    let { address_text, city } = req.body;

    // 1. The service must exist and be active. The PRICE comes from here,
    //    never from the request body.
    const service = await findActiveService({ serviceId: service_id, serviceSlug: service_slug });
    if (!service) {
        throw new ApiError(404, "Service not found or not available");
    }

    // 2. A saved address can fill in address_text and city
    if (address_id) {
        const address = await findAddressOfUser(address_id, req.user.user_id);
        if (!address) {
            throw new ApiError(404, "Address not found");
        }
        address_text = address_text || [address.house_no, address.street, address.landmark,
            address.city, address.state, address.pincode].filter(Boolean).join(", ");
        city = city || address.city;
    }
    if (!address_text) {
        throw new ApiError(400, "Address is required");
    }
    if (!CITIES.includes(city)) {
        throw new ApiError(400, `We don't serve ${city || "this city"} yet`);
    }

    // 3. No bookings in the past (dates and times are IST)
    const now = nowInIST();
    if (booking_date < now.date || (booking_date === now.date && start_time <= now.time)) {
        throw new ApiError(400, "Please choose a future date and time slot");
    }

    // 4. Save it. end_time is the end of the one-hour slot.
    const booking = await createBooking({
        user_id: req.user.user_id,
        service_id: service.service_id,
        address_id,
        contact_name,
        contact_phone,
        address_text,
        city,
        booking_date,
        start_time,
        end_time: addMinutes(start_time, SLOT_MINUTES),
        total_amount: service.base_price,
        special_instructions
    });

    await notify(req.user.user_id, "Booking received",
        `Your ${booking.service_name} booking ${booking.booking_code} is waiting for a provider.`,
        "booking", booking.booking_id);

    res.status(201).json({
        success: true,
        message: "Booking created successfully",
        booking
    });
};

// GET /api/bookings/my?status=Pending
export const getMyBookings = async (req, res) => {
    const bookings = await findBookingsByCustomer(req.user.user_id, req.query.status);
    res.status(200).json({ success: true, count: bookings.length, bookings });
};

// PATCH /api/bookings/:id/cancel
export const cancelBooking = async (req, res) => {
    const booking = await cancelCustomerBooking(req.params.id, req.user.user_id, req.body.cancel_reason);
    if (!booking) {
        throw new ApiError(400, "Only your own Pending or Accepted bookings can be cancelled");
    }
    // Already paid? Give the money back automatically.
    const refunded = await refundBookingPayment(booking.booking_id);
    if (refunded) {
        booking.payment_status = "Refunded";
        await notify(req.user.user_id, "Payment refunded",
            `₹${refunded.amount} for ${booking.booking_code} will be refunded.`,
            "payment", booking.booking_id);
    }
    if (booking.provider_user_id) {
        await notify(booking.provider_user_id, "Booking cancelled",
            `${booking.customer_name} cancelled ${booking.booking_code} (${booking.service_name}).`,
            "booking", booking.booking_id);
    }
    res.status(200).json({ success: true, message: "Booking cancelled", booking });
};

// ---------------------------------------------------------------------
// ANYONE INVOLVED (customer who booked, assigned provider, admin)
// ---------------------------------------------------------------------

// GET /api/bookings/:id
export const getBookingById = async (req, res) => {
    const booking = await findBookingById(req.params.id);
    if (!booking) {
        throw new ApiError(404, "Booking not found");
    }

    const { user_id, role } = req.user;
    let allowed = role === ROLES.ADMIN || booking.user_id === user_id;

    if (!allowed && role === ROLES.PROVIDER) {
        const provider = await findProviderByUserId(user_id);
        allowed = Boolean(provider) && booking.provider_id === provider.provider_id;
    }
    if (!allowed) {
        // 404 instead of 403, so people can't guess which booking ids exist
        throw new ApiError(404, "Booking not found");
    }

    res.status(200).json({ success: true, booking });
};

// ---------------------------------------------------------------------
// PROVIDER
// ---------------------------------------------------------------------

// GET /api/bookings/open
export const getOpenBookings = async (req, res) => {
    const provider = await getActiveProvider(req.user.user_id);
    const bookings = provider.is_available ? await findOpenBookingsForProvider(provider) : [];
    res.status(200).json({ success: true, count: bookings.length, bookings });
};

// GET /api/bookings/assigned?status=Accepted
export const getAssignedBookings = async (req, res) => {
    const provider = await getActiveProvider(req.user.user_id);
    const bookings = await findBookingsByProvider(provider.provider_id, req.query.status);
    res.status(200).json({ success: true, count: bookings.length, bookings });
};

// PATCH /api/bookings/:id/accept   and   PATCH /api/bookings/:id/reject
const decide = (newStatus) => async (req, res) => {
    const provider = await getActiveProvider(req.user.user_id);
    const current = await findBookingById(req.params.id);

    if (!current || current.city !== provider.city ||
        !(await providerOffersService(provider.provider_id, current.service_id))) {
        throw new ApiError(404, "Booking not found");
    }
    if (newStatus === STATUS.ACCEPTED && !provider.is_available) {
        throw new ApiError(400, "Set yourself as available before accepting jobs");
    }

    const booking = await decideOpenBooking(current.booking_id, provider.provider_id, newStatus);
    if (!booking) {
        throw new ApiError(409, "This booking is no longer open");
    }
    await notify(booking.user_id,
        newStatus === STATUS.ACCEPTED ? "Booking accepted" : "Booking not accepted",
        newStatus === STATUS.ACCEPTED
            ? `${booking.provider_name} accepted your ${booking.service_name} booking ${booking.booking_code}.`
            : `Your ${booking.service_name} booking ${booking.booking_code} could not be accepted. Please book another slot.`,
        "booking", booking.booking_id);

    res.status(200).json({
        success: true,
        message: `Booking ${newStatus.toLowerCase()}`,
        booking
    });
};
export const acceptBooking = decide(STATUS.ACCEPTED);
export const rejectBooking = decide(STATUS.REJECTED);

// PATCH /api/bookings/:id/status   body: { "status": "In Progress" | "Completed" }
export const updateBookingStatus = async (req, res) => {
    const provider = await getActiveProvider(req.user.user_id);
    const current = await findBookingById(req.params.id);

    if (!current || current.provider_id !== provider.provider_id) {
        throw new ApiError(404, "Booking not found");
    }

    const allowedNext = PROVIDER_NEXT_STEP[current.status];
    if (req.body.status !== allowedNext) {
        throw new ApiError(400,
            allowedNext
                ? `A booking that is ${current.status} can only move to ${allowedNext}`
                : `A booking that is ${current.status} can't be changed`);
    }

    const booking = await moveProviderBooking(current.booking_id, provider.provider_id, current.status, allowedNext);
    if (!booking) {
        throw new ApiError(409, "Booking was changed by someone else, please refresh");
    }
    await notify(booking.user_id,
        allowedNext === STATUS.COMPLETED ? "Job completed" : "Job started",
        allowedNext === STATUS.COMPLETED
            ? `${booking.provider_name} completed ${booking.booking_code}. You can now pay for the service.`
            : `${booking.provider_name} has started working on ${booking.booking_code}.`,
        "booking", booking.booking_id);

    res.status(200).json({ success: true, message: `Booking marked ${allowedNext}`, booking });
};
