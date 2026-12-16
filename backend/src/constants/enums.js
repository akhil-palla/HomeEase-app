export const ROLES = {
    CUSTOMER: "customer",
    PROVIDER: "provider",
    ADMIN: "admin"
};

// Values must match the CHECK rules in db/schema.sql exactly
// (capitalised, with a space in "In Progress"), or PostgreSQL rejects them.
export const BOOKING_STATUS = {
    PENDING: "Pending",
    ACCEPTED: "Accepted",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled"
};

export const PAYMENT_STATUS = {
    PENDING: "Pending",
    SUCCESSFUL: "Successful",
    FAILED: "Failed",
    REFUNDED: "Refunded"
};

export const COMPLAINT_STATUS = {
    PENDING: "Pending",
    IN_PROGRESS: "In Progress",
    RESOLVED: "Resolved",
    REJECTED: "Rejected"
};

export const CITIES = [
    "Hyderabad"
];