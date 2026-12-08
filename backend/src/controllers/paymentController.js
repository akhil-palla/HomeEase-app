import crypto from "node:crypto";
import ApiError from "../utils/ApiError.js";
import { STATUS } from "./bookingController.js";
import { findBookingById } from "../models/bookingModel.js";
import { notify } from "../models/notificationModel.js";
import {
    findSuccessfulPayment,
    createPayment,
    findPaymentsByUser,
    findAllPayments,
    findPaymentById,
    refundPayment
} from "../models/paymentModel.js";

export const PAYMENT_METHODS = ["UPI", "Card", "NetBanking", "Cash"];

// A booking can be paid once a provider has accepted it
const PAYABLE = [STATUS.ACCEPTED, STATUS.IN_PROGRESS, STATUS.COMPLETED];

// POST /api/payments   body: { booking_id, payment_method }
// DEMO: there is no real payment gateway. Every payment succeeds and gets a
// fake transaction id. A real app would call Razorpay/Stripe here and only
// save "Successful" after the gateway confirms it.
export const payForBooking = async (req, res) => {
    const { booking_id, payment_method } = req.body;

    const booking = await findBookingById(booking_id);
    if (!booking || booking.user_id !== req.user.user_id) {
        throw new ApiError(404, "Booking not found");
    }
    if (!PAYABLE.includes(booking.status)) {
        throw new ApiError(400, `A booking that is ${booking.status} can't be paid`);
    }
    if (await findSuccessfulPayment(booking.booking_id)) {
        throw new ApiError(409, "This booking is already paid");
    }

    let payment;
    try {
        payment = await createPayment({
            booking_id: booking.booking_id,
            user_id: req.user.user_id,
            amount: booking.total_amount,          // always the booking's saved price
            payment_method,
            payment_status: "Successful",
            transaction_id: `TXN-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`
        });
    } catch (error) {
        // Two "Pay" clicks at once: the second one hits the unique index
        if (error.code === "23505") {
            throw new ApiError(409, "This booking is already paid");
        }
        throw error;
    }

    await notify(req.user.user_id, "Payment successful",
        `₹${payment.amount} paid for ${payment.booking_code} (${payment.service_name}).`,
        "payment", booking.booking_id);
    if (booking.provider_user_id) {
        await notify(booking.provider_user_id, "Payment received",
            `${booking.customer_name} paid ₹${payment.amount} for ${payment.booking_code}.`,
            "payment", booking.booking_id);
    }

    res.status(201).json({ success: true, message: "Payment successful", payment });
};

// GET /api/payments/my
export const getMyPayments = async (req, res) => {
    const payments = await findPaymentsByUser(req.user.user_id);
    res.status(200).json({ success: true, count: payments.length, payments });
};

// GET /api/payments?status=Successful&page=1&limit=20   (admin)
export const getAllPayments = async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const { payments, total } = await findAllPayments({
        status: req.query.status,
        limit,
        offset: (page - 1) * limit
    });
    res.status(200).json({ success: true, page, limit, total, count: payments.length, payments });
};

// PATCH /api/payments/:id/refund   (admin)
export const refund = async (req, res) => {
    const existing = await findPaymentById(req.params.id);
    if (!existing) {
        throw new ApiError(404, "Payment not found");
    }
    const payment = await refundPayment(existing.payment_id);
    if (!payment) {
        throw new ApiError(400, `A ${existing.payment_status} payment can't be refunded`);
    }

    await notify(payment.user_id, "Payment refunded",
        `₹${payment.amount} for ${payment.booking_code} has been refunded.`,
        "payment", payment.booking_id);

    res.status(200).json({ success: true, message: "Payment refunded", payment });
};
