-- =====================================================================
-- HomeEase - seed data (generated from frontend/src/data)
-- Run AFTER schema.sql:  psql homeease -f db/seed.sql
-- Demo logins (same as the frontend):
--   customer@homeease.demo / Customer@123
--   provider@homeease.demo / Provider@123
--   admin@homeease.demo    / Admin@123
-- =====================================================================

BEGIN;

TRUNCATE notifications, complaints, payments, bookings, availability, provider_services,
  provider_profiles, services, service_categories, addresses, users RESTART IDENTITY CASCADE;

-- ---------------- CATEGORIES ----------------
INSERT INTO service_categories (category_name, slug, description, image_url) VALUES
  ('Home Cleaning', 'home-cleaning', 'Bathroom cleaning, sofa cleaning, floor cleaning and full home care.', '/images/home-cleaning.jpg'),
  ('Appliance Repair', 'appliance-repair', 'AC, refrigerator, washing machine and television repair services.', '/images/Appliance Repair.jpg'),
  ('Electrician', 'electrician', 'Electrical wiring, ceiling fans, lights and switch installations.', '/images/Electrician.jpg'),
  ('Plumbing', 'plumbing', 'Tap repair, pipe leakage fixes, bathroom fittings and drainage.', '/images/plumbing.jpg'),
  ('Salon & Spa', 'salon-spa', 'At-home haircut, facial and personal grooming services.', '/images/Salon & Spa.jpg'),
  ('Painting', 'painting', 'Interior, exterior and decorative wall texture painting.', '/images/painting.jpg'),
  ('Carpenter', 'carpenter', 'Furniture repair, door adjustments and furniture assembly.', '/images/carpenter.jpg');

-- ---------------- SERVICES ----------------
INSERT INTO services (category_id, service_name, slug, subcategory_slug, description, image_url,
                      base_price, min_duration_mins, max_duration_mins, is_active) VALUES
  ((SELECT category_id FROM service_categories WHERE slug = 'home-cleaning'), 'Full Home Cleaning', 'full-home-cleaning', 'full-home-cleaning',
   'Complete home cleaning covering living areas, bedrooms, floors and common spaces.', '/images/subcategories/full-home-cleaning.jpg', 1499, 180, 300, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'home-cleaning'), 'Kitchen Cleaning', 'kitchen-cleaning', 'kitchen-cleaning',
   'Cleaning of kitchen surfaces, cabinets, countertops and cooking areas.', '/images/subcategories/kitchen-cleaning.jpg', 799, 120, 180, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'home-cleaning'), 'Bathroom Cleaning', 'bathroom-cleaning', 'bathroom-cleaning',
   'Cleaning of bathroom floors, fittings, washbasins and other surfaces.', '/images/subcategories/bathroom-cleaning.jpg', 599, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'home-cleaning'), 'Sofa Cleaning', 'sofa-carpet-cleaning', 'sofa-cleaning',
   'Cleaning services for sofas, carpets and household upholstery.', '/images/subcategories/sofa-cleaning.jpg', 899, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'home-cleaning'), 'Floor Cleaning', 'floor-cleaning', 'floor-cleaning',
   'Cleaning and care for floors throughout your home.', '/images/subcategories/floor-cleaning.jpg', 699, 90, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'home-cleaning'), 'Dish Washing', 'dish-washing', 'dish-washing',
   'Washing and cleaning household dishes and kitchen utensils.', '/images/subcategories/dish-washing.jpg', 349, 45, 60, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'home-cleaning'), 'Laundry and Clothes Washing', 'laundry-clothes-washing', 'laundry-clothes-washing',
   'Washing and care for everyday household clothes and laundry.', '/images/subcategories/laundry-clothes-washing.jpg', 449, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'appliance-repair'), 'AC Repair', 'ac-repair', NULL,
   'Home air conditioner inspection, troubleshooting and repair.', '/images/subcategories/ac-repair.jpg', 499, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'appliance-repair'), 'Refrigerator Repair', 'refrigerator-repair', NULL,
   'Inspection and repair of refrigerator-related problems.', '/images/subcategories/refrigerator-repair.jpg', 449, 60, 90, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'appliance-repair'), 'Washing Machine Repair', 'washing-machine-repair', NULL,
   'Troubleshooting and repair of washing machine issues.', '/images/subcategories/washing-machine-repair.jpg', 499, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'appliance-repair'), 'Television Repair', 'television-repair', NULL,
   'Inspection and repair of television-related issues.', '/images/subcategories/television-repair.jpg', 549, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'electrician'), 'Electrical Wiring', 'electrical-wiring', NULL,
   'Electrical wiring inspection and related installation work.', '/images/subcategories/electrical-wiring.jpg', 599, 90, 180, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'electrician'), 'Fan Installation', 'fan-installation', NULL,
   'Installation of household ceiling and electrical fans.', '/images/subcategories/fan-installation.jpg', 349, 45, 60, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'electrician'), 'Lights and Switches', 'lights-switches', NULL,
   'Installation and repair of lights, switches and electrical sockets.', '/images/subcategories/lights-switches.jpg', 299, 30, 60, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'plumbing'), 'Tap Repair', 'tap-repair', NULL,
   'Inspection and repair of leaking or damaged water taps.', '/images/subcategories/tap-repair.jpg', 399, 45, 60, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'plumbing'), 'Pipe Leakage Repair', 'pipe-leakage', NULL,
   'Inspection and repair of household water pipe leakage.', '/images/subcategories/pipe-leakage.jpg', 549, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'plumbing'), 'Bathroom Fittings', 'bathroom-fittings', NULL,
   'Installation and maintenance of bathroom plumbing fittings.', '/images/subcategories/bathroom-fittings.jpg', 499, 60, 90, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'plumbing'), 'Drainage Service', 'drainage-service', NULL,
   'Inspection and assistance with household drainage issues.', '/images/subcategories/drainage-service.jpg', 649, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'salon-spa'), 'Haircut', 'haircut', NULL,
   'At-home haircut and grooming service.', '/images/subcategories/haircut.jpg', 399, 45, 60, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'salon-spa'), 'Facial', 'facial', NULL,
   'At-home facial and eligible personal grooming services.', '/images/subcategories/facial.jpg', 999, 60, 75, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'salon-spa'), 'Personal Grooming', 'personal-grooming', NULL,
   'Eligible at-home personal grooming services.', '/images/subcategories/personal-grooming.jpg', 699, 60, 90, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'painting'), 'Interior Painting', 'interior-painting', NULL,
   'Interior wall painting for residential spaces.', '/images/subcategories/interior-painting.jpg', 2499, 240, 360, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'painting'), 'Exterior Painting', 'exterior-painting', NULL,
   'Exterior painting for residential properties.', '/images/subcategories/exterior-painting.jpg', 3499, 300, 480, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'painting'), 'Wall Texture Painting', 'wall-texture-painting', NULL,
   'Decorative wall texture and painting services.', '/images/subcategories/wall-texture-painting.jpg', 2999, 240, 360, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'carpenter'), 'Furniture Repair', 'furniture-repair', NULL,
   'Repair and maintenance of household furniture.', '/images/subcategories/furniture-repair.jpg', 499, 60, 120, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'carpenter'), 'Door Repair', 'door-repair', NULL,
   'Repair and adjustment of household doors.', '/images/subcategories/door-repair.jpg', 449, 60, 90, true),
  ((SELECT category_id FROM service_categories WHERE slug = 'carpenter'), 'Furniture Assembly', 'furniture-assembly', NULL,
   'Assembly of household furniture and related fittings.', '/images/subcategories/furniture-assembly.jpg', 599, 90, 150, true);

-- ---------------- DEMO USERS (passwords are bcrypt hashes) ----------------
INSERT INTO users (full_name, email, phone, password_hash, role, city, avatar_url) VALUES
  ('Rahul Sharma', 'customer@homeease.demo', '9876501234', '$2b$10$uflcLBldoIPkggqn8gpGZenfS/X/XkoTsZHHOWn0N1gRHyHDPTL2G', 'customer', 'Hyderabad', '/images/avatars/customer.jpg'),
  ('Arjun Kumar', 'provider@homeease.demo', '9876543210', '$2b$10$QY2AXhNIPhozsYKMNEaD/ut2a..yfe5hP07BJ1NJk90XHaj9qQjhi', 'provider', 'Hyderabad', '/images/avatars/provider.jpg'),
  ('HomeEase Admin', 'admin@homeease.demo', '9999999999', '$2b$10$kksXhB6y4eBT7gxpgVQnxuf2CqBruQWYTZO2bmc7nhlckNWjACZw.', 'admin', 'Hyderabad', '/images/avatars/admin.svg');

-- ---------------- DEMO PROVIDER PROFILE ----------------
INSERT INTO provider_profiles (user_id, specialty, experience_years, city, verification_status)
SELECT user_id, 'Home Cleaning & Appliance Care', 5, 'Hyderabad', 'approved'
FROM users WHERE email = 'provider@homeease.demo';

-- Arjun offers every Home Cleaning and Appliance Repair service
INSERT INTO provider_services (provider_id, service_id)
SELECT p.provider_id, s.service_id
FROM provider_profiles p
JOIN users u ON u.user_id = p.user_id AND u.email = 'provider@homeease.demo'
JOIN services s ON s.category_id IN (
  SELECT category_id FROM service_categories WHERE slug IN ('home-cleaning', 'appliance-repair')
);

-- ---------------- DEMO ADDRESS ----------------
INSERT INTO addresses (user_id, house_no, street, city, state, pincode, is_default)
SELECT user_id, 'Flat 302', 'Madhapur Main Road', 'Hyderabad', 'Telangana', '500081', true
FROM users WHERE email = 'customer@homeease.demo';

COMMIT;
