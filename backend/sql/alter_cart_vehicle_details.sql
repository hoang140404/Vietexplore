USE vietexplore_db;

ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS vehicle_pickup_point VARCHAR(255) AFTER nights,
  ADD COLUMN IF NOT EXISTS dropoff_point VARCHAR(255) AFTER vehicle_pickup_point,
  ADD COLUMN IF NOT EXISTS rental_date DATE NULL AFTER dropoff_point,
  ADD COLUMN IF NOT EXISTS rental_days INT DEFAULT NULL AFTER rental_date,
  ADD COLUMN IF NOT EXISTS vehicle_type_detail VARCHAR(100) AFTER rental_days;

ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS vehicle_pickup_point VARCHAR(255) AFTER nights,
  ADD COLUMN IF NOT EXISTS dropoff_point VARCHAR(255) AFTER vehicle_pickup_point,
  ADD COLUMN IF NOT EXISTS rental_date DATE NULL AFTER dropoff_point,
  ADD COLUMN IF NOT EXISTS rental_days INT DEFAULT NULL AFTER rental_date,
  ADD COLUMN IF NOT EXISTS vehicle_type_detail VARCHAR(100) AFTER rental_days;
