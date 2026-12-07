-- =====================================================================
-- HomeEase - PostgreSQL schema
-- Based on the company schema, corrected and aligned with the frontend.
-- Run with:  psql homeease -f db/schema.sql
-- WARNING: the DROP line below deletes ALL data. Development only.
-- =====================================================================

DROP TABLE IF EXISTS notifications, complaints, payments, bookings, availability,
  provider_services, provider_profiles, services, service_categories, addresses, users CASCADE;
DROP FUNCTION IF EXISTS set_updated_at() CASCADE;

-- Keeps updated_at correct automatically on every UPDATE
CREATE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ---------------------------------------------------------------------
-- USERS: every login account (customer, provider, admin)
-- ---------------------------------------------------------------------
CREATE TABLE users (
  user_id       SERIAL PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  phone         VARCHAR(15)  NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'customer'
                CHECK (role IN ('customer', 'provider', 'admin')),
  city          VARCHAR(50),
  avatar_url    TEXT,
  is_active     BOOLEAN      NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);


-- ---------------------------------------------------------------------
-- ADDRESSES: saved addresses of a user
-- ---------------------------------------------------------------------
CREATE TABLE addresses (
  address_id  SERIAL PRIMARY KEY,
  user_id     INT          NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  house_no    VARCHAR(50),
  street      VARCHAR(150),
  landmark    VARCHAR(150),
  city        VARCHAR(100) NOT NULL,
  state       VARCHAR(100),
  pincode     VARCHAR(10),
  is_default  BOOLEAN      NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_addresses_user_id ON addresses(user_id);


-- ---------------------------------------------------------------------
-- SERVICE CATEGORIES: Home Cleaning, Plumbing, ...
-- ---------------------------------------------------------------------
CREATE TABLE service_categories (
  category_id    SERIAL PRIMARY KEY,
  category_name  VARCHAR(100) NOT NULL UNIQUE,
  slug           VARCHAR(100) NOT NULL UNIQUE,
  description    TEXT,
  image_url      TEXT,
  is_active      BOOLEAN      NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);


-- ---------------------------------------------------------------------
-- SERVICES: AC Repair, Kitchen Cleaning, ... (defined ONCE)
-- ---------------------------------------------------------------------
CREATE TABLE services (
  service_id         SERIAL PRIMARY KEY,
  category_id        INT           NOT NULL REFERENCES service_categories(category_id) ON DELETE RESTRICT,
  service_name       VARCHAR(100)  NOT NULL,
  slug               VARCHAR(100)  NOT NULL UNIQUE,
  subcategory_slug   VARCHAR(100),
  description        TEXT,
  image_url          TEXT,
  base_price         NUMERIC(10,2) NOT NULL CHECK (base_price >= 0),
  min_duration_mins  INT           CHECK (min_duration_mins > 0),
  max_duration_mins  INT           CHECK (max_duration_mins >= min_duration_mins),
  is_active          BOOLEAN       NOT NULL DEFAULT true,
  created_at         TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_services_category_active ON services(category_id, is_active);


-- ---------------------------------------------------------------------
-- PROVIDER PROFILES: extra details for users with role = 'provider'
-- provider_id is what every other table means by "provider_id"
-- ---------------------------------------------------------------------
CREATE TABLE provider_profiles (
  provider_id          SERIAL PRIMARY KEY,
  user_id              INT          NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  specialty            VARCHAR(150),
  qualification        VARCHAR(150),
  experience_years     INT          NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  city                 VARCHAR(50),
  is_available         BOOLEAN      NOT NULL DEFAULT true,
  verification_status  VARCHAR(20)  NOT NULL DEFAULT 'pending'
                       CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  created_at           TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_provider_profiles_matching
  ON provider_profiles(city, verification_status, is_available);


-- ---------------------------------------------------------------------
-- PROVIDER SERVICES: which services each provider offers
-- ---------------------------------------------------------------------
CREATE TABLE provider_services (
  provider_service_id  SERIAL PRIMARY KEY,
  provider_id          INT           NOT NULL REFERENCES provider_profiles(provider_id) ON DELETE CASCADE,
  service_id           INT           NOT NULL REFERENCES services(service_id) ON DELETE CASCADE,
  price                NUMERIC(10,2) CHECK (price >= 0),   -- optional; bookings use services.base_price
  description          TEXT,
  experience_years     INT           NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  created_at           TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ   NOT NULL DEFAULT now(),
  UNIQUE (provider_id, service_id)
);

CREATE INDEX idx_provider_services_service_id ON provider_services(service_id);


-- ---------------------------------------------------------------------
-- AVAILABILITY: time slots a provider can work
-- ---------------------------------------------------------------------
CREATE TABLE availability (
  availability_id  SERIAL PRIMARY KEY,
  provider_id      INT         NOT NULL REFERENCES provider_profiles(provider_id) ON DELETE CASCADE,
  available_date   DATE        NOT NULL,
  start_time       TIME        NOT NULL,
  end_time         TIME        NOT NULL,
  is_available     BOOLEAN     NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_time > start_time),
  UNIQUE (provider_id, available_date, start_time)
);


-- ---------------------------------------------------------------------
-- BOOKINGS
-- provider_id is NULL until a provider accepts the job.
-- total_amount, address_text, contact_* are SNAPSHOTS taken at booking
-- time, so old bookings never change when prices or addresses change.
-- Booking code shown in UI:  'HE-' || (booking_id + 1000)  -> HE-1001
-- ---------------------------------------------------------------------
CREATE TABLE bookings (
  booking_id            SERIAL PRIMARY KEY,
  user_id               INT           NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
  provider_id           INT           REFERENCES provider_profiles(provider_id) ON DELETE SET NULL,
  service_id            INT           NOT NULL REFERENCES services(service_id) ON DELETE RESTRICT,
  address_id            INT           REFERENCES addresses(address_id) ON DELETE SET NULL,
  contact_name          VARCHAR(100)  NOT NULL,
  contact_phone         VARCHAR(15)   NOT NULL,
  address_text          TEXT          NOT NULL,
  city                  VARCHAR(50)   NOT NULL,
  booking_date          DATE          NOT NULL,
  start_time            TIME          NOT NULL,
  end_time              TIME          NOT NULL,
  total_amount          NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  status                VARCHAR(20)   NOT NULL DEFAULT 'Pending'
                        CHECK (status IN ('Pending', 'Accepted', 'In Progress',
                                          'Completed', 'Rejected', 'Cancelled')),
  special_instructions  TEXT,
  cancel_reason         TEXT,
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ   NOT NULL DEFAULT now(),
  CHECK (end_time > start_time)
);

CREATE INDEX idx_bookings_user_id     ON bookings(user_id, created_at DESC);
CREATE INDEX idx_bookings_provider_id ON bookings(provider_id, status);
CREATE INDEX idx_bookings_open_pool   ON bookings(status, city);


-- ---------------------------------------------------------------------
-- PAYMENTS
-- ---------------------------------------------------------------------
CREATE TABLE payments (
  payment_id      SERIAL PRIMARY KEY,
  booking_id      INT           NOT NULL REFERENCES bookings(booking_id) ON DELETE RESTRICT,
  user_id         INT           NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
  amount          NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
  payment_method  VARCHAR(50),
  payment_status  VARCHAR(20)   NOT NULL DEFAULT 'Pending'
                  CHECK (payment_status IN ('Pending', 'Successful', 'Failed', 'Refunded')),
  transaction_id  VARCHAR(150)  UNIQUE,
  payment_date    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_booking_id ON payments(booking_id);


-- ---------------------------------------------------------------------
-- COMPLAINTS
-- ---------------------------------------------------------------------
CREATE TABLE complaints (
  complaint_id    SERIAL PRIMARY KEY,
  user_id         INT          NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  booking_id      INT          REFERENCES bookings(booking_id) ON DELETE SET NULL,
  service_id      INT          REFERENCES services(service_id) ON DELETE SET NULL,
  subject         VARCHAR(150) NOT NULL,
  description     TEXT         NOT NULL,
  complaint_type  VARCHAR(50),
  status          VARCHAR(20)  NOT NULL DEFAULT 'Pending'
                  CHECK (status IN ('Pending', 'In Progress', 'Resolved', 'Rejected')),
  priority        VARCHAR(20)  NOT NULL DEFAULT 'Medium'
                  CHECK (priority IN ('Low', 'Medium', 'High')),
  admin_response  TEXT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_complaints_user_id ON complaints(user_id);
CREATE INDEX idx_complaints_status  ON complaints(status);


-- ---------------------------------------------------------------------
-- NOTIFICATIONS
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
  notification_id    SERIAL PRIMARY KEY,
  user_id            INT          NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title              VARCHAR(150) NOT NULL,
  message            TEXT         NOT NULL,
  notification_type  VARCHAR(50),
  related_id         INT,
  is_read            BOOLEAN      NOT NULL DEFAULT false,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT now(),
  read_at            TIMESTAMPTZ
);

CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);


-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
CREATE TRIGGER trg_users_updated_at             BEFORE UPDATE ON users             FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_services_updated_at          BEFORE UPDATE ON services          FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_provider_profiles_updated_at BEFORE UPDATE ON provider_profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_provider_services_updated_at BEFORE UPDATE ON provider_services FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_bookings_updated_at          BEFORE UPDATE ON bookings          FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_complaints_updated_at        BEFORE UPDATE ON complaints        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
