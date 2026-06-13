USE vietexplore_db;

ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS product_stock INT DEFAULT NULL AFTER vehicle_type_detail;

ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS product_stock INT DEFAULT NULL AFTER vehicle_type_detail;
