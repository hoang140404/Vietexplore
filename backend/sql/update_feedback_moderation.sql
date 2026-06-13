USE vietexplore_db;
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

ALTER TABLE feedbacks
  ADD COLUMN IF NOT EXISTS status ENUM('pending','approved','rejected') DEFAULT 'pending' AFTER content,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP NULL AFTER status;

UPDATE feedbacks
SET status = 'approved'
WHERE status IS NULL;
