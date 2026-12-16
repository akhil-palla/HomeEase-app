import ApiError from "../utils/ApiError.js";
import { ROLES, COMPLAINT_STATUS as STATUS_NAMES } from "../constants/enums.js";
import { findBookingById, findProviderByUserId } from "../models/bookingModel.js";
import { notify } from "../models/notificationModel.js";
import {
    createComplaint,
    findComplaintById,
    findComplaintsByUser,
    findAllComplaints,
    updateComplaint,
    findAdminIds
} from "../models/complaintModel.js";

export const COMPLAINT_STATUS = Object.values(STATUS_NAMES);
export const COMPLAINT_PRIORITY = ["Low", "Medium", "High"];
const CLOSED = ["Resolved", "Rejected"];

// Is this user part of the booking? (the customer who booked it, or its provider)
const isInvolved = async (booking, user) => {
    if (booking.user_id === user.user_id) return true;
    if (user.role === ROLES.PROVIDER) {
        const provider = await findProviderByUserId(user.user_id);
        return Boolean(provider) && booking.provider_id === provider.provider_id;
    }
    return false;
};

// POST /api/complaints   (customer or provider)
export const raiseComplaint = async (req, res) => {
    const { booking_id, subject, description, complaint_type } = req.body;

    let service_id = null;
    if (booking_id) {
        const booking = await findBookingById(booking_id);
        if (!booking || !(await isInvolved(booking, req.user))) {
            throw new ApiError(404, "Booking not found");
        }
        service_id = booking.service_id;
    }

    const complaint = await createComplaint({
        user_id: req.user.user_id,
        booking_id,
        service_id,
        subject,
        description,
        complaint_type
    });

    // Tell every admin there is something new to look at
    const adminIds = await findAdminIds();
    await Promise.all(adminIds.map((adminId) =>
        notify(adminId, "New complaint", `${complaint.user_name}: ${complaint.subject}`, "complaint", complaint.complaint_id)
    ));

    res.status(201).json({ success: true, message: "Complaint submitted", complaint });
};

// GET /api/complaints/my
export const getMyComplaints = async (req, res) => {
    const complaints = await findComplaintsByUser(req.user.user_id);
    res.status(200).json({ success: true, count: complaints.length, complaints });
};

// GET /api/complaints/:id   (the person who raised it, or an admin)
export const getComplaint = async (req, res) => {
    const complaint = await findComplaintById(req.params.id);
    if (!complaint || (req.user.role !== ROLES.ADMIN && complaint.user_id !== req.user.user_id)) {
        throw new ApiError(404, "Complaint not found");
    }
    res.status(200).json({ success: true, complaint });
};

// GET /api/complaints?status=Pending&priority=High&page=1&limit=20   (admin)
export const getAllComplaints = async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const { complaints, total } = await findAllComplaints({
        status: req.query.status,
        priority: req.query.priority,
        limit,
        offset: (page - 1) * limit
    });
    res.status(200).json({ success: true, page, limit, total, count: complaints.length, complaints });
};

// PATCH /api/complaints/:id   body: { status?, priority?, admin_response? }   (admin)
export const respondToComplaint = async (req, res) => {
    const current = await findComplaintById(req.params.id);
    if (!current) {
        throw new ApiError(404, "Complaint not found");
    }

    const { status, priority, admin_response } = req.body;
    if (status === undefined && priority === undefined && admin_response === undefined) {
        throw new ApiError(400, "Send at least one of: status, priority, admin_response");
    }
    // Moving a Resolved/Rejected complaint back to Pending/In Progress is allowed
    const reopened = CLOSED.includes(current.status) && status !== undefined && !CLOSED.includes(status);
    if (CLOSED.includes(status) && !(admin_response || current.admin_response)) {
        throw new ApiError(400, `Add an admin_response when marking a complaint ${status}`);
    }

    const complaint = await updateComplaint(current.complaint_id, { status, priority, admin_response });

    // Tell the user when the status changes or the admin replies
    if ((status && status !== current.status) || admin_response) {
        await notify(complaint.user_id, `Complaint ${complaint.status.toLowerCase()}`,
            admin_response
                ? `Re: ${complaint.subject} — ${admin_response}`
                : `Your complaint "${complaint.subject}" is now ${complaint.status}.`,
            "complaint", complaint.complaint_id);
    }

    res.status(200).json({
        success: true,
        message: reopened ? "Complaint re-opened" : "Complaint updated",
        complaint
    });
};
