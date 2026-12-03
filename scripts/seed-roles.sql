-- Roles only. NO users, NO passwords, NO admin account.
-- The owner creates the first admin by hand after this seed is applied.
INSERT OR IGNORE INTO roles (id, name, description) VALUES
  ('role_admin', 'admin', 'Full showroom administration access'),
  ('role_staff', 'staff', 'Showroom staff access'),
  ('role_customer', 'customer', 'Customer access');
