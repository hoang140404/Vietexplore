DROP DATABASE IF EXISTS vietexplore_db;
CREATE DATABASE vietexplore_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vietexplore_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') DEFAULT 'user',
  avatar VARCHAR(255),
  address VARCHAR(255),
  last_login_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chat_conversations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  status ENUM('open','closed') DEFAULT 'open',
  last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_chat_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chat_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT NOT NULL,
  sender_id INT NOT NULL,
  sender_role ENUM('user','admin') NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tours (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  location VARCHAR(150) NOT NULL,
  region VARCHAR(100),
  category VARCHAR(100),
  duration VARCHAR(100),
  departure VARCHAR(150),
  price DECIMAL(12,2) NOT NULL,
  old_price DECIMAL(12,2),
  image VARCHAR(255),
  description TEXT,
  itinerary TEXT,
  rating DECIMAL(2,1) DEFAULT 5.0,
  available_slots INT DEFAULT 20,
  is_featured TINYINT(1) DEFAULT 0,
  is_hot_deal TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hotels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE,
  city VARCHAR(100),
  address VARCHAR(255),
  price_per_night DECIMAL(12,2),
  star INT DEFAULT 3,
  image VARCHAR(255),
  description TEXT,
  amenities TEXT,
  rating DECIMAL(2,1) DEFAULT 5.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE flights (
  id INT AUTO_INCREMENT PRIMARY KEY,
  airline VARCHAR(100),
  from_city VARCHAR(100),
  to_city VARCHAR(100),
  departure_date DATE,
  return_date DATE NULL,
  departure_time TIME,
  arrival_time TIME,
  price DECIMAL(12,2),
  ticket_class VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE visas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  country VARCHAR(100),
  visa_type VARCHAR(100),
  processing_time VARCHAR(100),
  price DECIMAL(12,2),
  required_documents TEXT,
  description TEXT,
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_type VARCHAR(100),
  seats INT,
  price_per_day DECIMAL(12,2),
  description TEXT,
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  slug VARCHAR(255) UNIQUE,
  category VARCHAR(100),
  price DECIMAL(12,2),
  image VARCHAR(255),
  description TEXT,
  stock INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  item_type ENUM('tour','hotel','flight','visa','vehicle','product') NOT NULL,
  item_id INT NOT NULL,
  title VARCHAR(255),
  price DECIMAL(12,2),
  quantity INT DEFAULT 1,
  image VARCHAR(255),
  departure_date DATE NULL,
  adults INT DEFAULT NULL,
  children INT DEFAULT NULL,
  pickup_point VARCHAR(255),
  item_note TEXT,
  check_in_date DATE NULL,
  check_out_date DATE NULL,
  rooms INT DEFAULT NULL,
  guests INT DEFAULT NULL,
  nights INT DEFAULT NULL,
  vehicle_pickup_point VARCHAR(255),
  dropoff_point VARCHAR(255),
  rental_date DATE NULL,
  rental_days INT DEFAULT NULL,
  vehicle_type_detail VARCHAR(100),
  product_stock INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(12,2),
  status ENUM('pending','awaiting_payment','paid','confirmed','cancelled','completed') DEFAULT 'pending',
  payment_method ENUM('cash','bank_transfer') DEFAULT 'cash',
  payment_confirmed_at TIMESTAMP NULL,
  booking_code VARCHAR(30) UNIQUE,
  confirmed_at TIMESTAMP NULL,
  customer_name VARCHAR(100),
  customer_phone VARCHAR(20),
  customer_email VARCHAR(100),
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  item_type ENUM('tour','hotel','flight','visa','vehicle','product') NOT NULL,
  item_id INT NOT NULL,
  title VARCHAR(255),
  price DECIMAL(12,2),
  quantity INT DEFAULT 1,
  departure_date DATE NULL,
  adults INT DEFAULT NULL,
  children INT DEFAULT NULL,
  pickup_point VARCHAR(255),
  item_note TEXT,
  check_in_date DATE NULL,
  check_out_date DATE NULL,
  rooms INT DEFAULT NULL,
  guests INT DEFAULT NULL,
  nights INT DEFAULT NULL,
  vehicle_pickup_point VARCHAR(255),
  dropoff_point VARCHAR(255),
  rental_date DATE NULL,
  rental_days INT DEFAULT NULL,
  vehicle_type_detail VARCHAR(100),
  product_stock INT DEFAULT NULL,
  service_code VARCHAR(40),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feedbacks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email_or_phone VARCHAR(100) NOT NULL,
  feedback_type VARCHAR(100),
  rating INT DEFAULT 5,
  content TEXT NOT NULL,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE,
  category VARCHAR(100),
  image VARCHAR(255),
  summary TEXT,
  content TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Password mẫu cho các tài khoản seed: 123456
INSERT INTO users (full_name, email, phone, password, role, address) VALUES
('Quản trị VietExplore', 'admin@vietexplore.com', '0328623316', '$2a$10$YpRgFAUWR6I1syzPbLZE4eqoTdKSy9y04E7JOTE.dQUR2/128dEcG', 'admin', 'TP.HCM'),
('Nguyễn Văn A', 'user@gmail.com', '03328623316', '$2a$10$YpRgFAUWR6I1syzPbLZE4eqoTdKSy9y04E7JOTE.dQUR2/128dEcG', 'user', 'Hà Nội'),
('Trần Thị B', 'customer@vietexplore.com', '0912345678', '$2a$10$YpRgFAUWR6I1syzPbLZE4eqoTdKSy9y04E7JOTE.dQUR2/128dEcG', 'user', 'Đà Nẵng');

INSERT INTO tours
(title, slug, location, region, category, duration, departure, price, old_price, image, description, itinerary, rating, available_slots, is_featured, is_hot_deal)
VALUES
('Tour Đà Nẵng - Hội An - Bà Nà Hills 3N2Đ', 'tour-da-nang-hoi-an-ba-na-hills-3n2d', 'Đà Nẵng, Hội An', 'Miền Trung', 'Tour gia đình', '3 ngày 2 đêm', 'Hàng tuần từ TP.HCM/Hà Nội', 2990000, 3590000, '/images/tours/1.jpg', 'Khám phá Đà Nẵng năng động, phố cổ Hội An và Bà Nà Hills.', 'Ngày 1: Đà Nẵng - Sơn Trà. Ngày 2: Bà Nà Hills - Hội An. Ngày 3: Tự do mua sắm.', 4.9, 18, 1, 1),
('Tour Đà Lạt ngàn hoa 3N2Đ', 'tour-da-lat-ngan-hoa-3n2d', 'Đà Lạt', 'Miền Nam', 'Tour nghỉ dưỡng', '3 ngày 2 đêm', 'Thứ 6 hàng tuần', 2390000, 2890000, '/images/tours/2.jpg', 'Không khí cao nguyên, vườn hoa và các điểm check-in nổi bật.', 'Ngày 1: Langbiang. Ngày 2: Thác Datanla - Puppy Farm. Ngày 3: Chợ Đà Lạt.', 4.8, 20, 1, 0),
('Tour Phú Quốc nghỉ dưỡng 4N3Đ', 'tour-phu-quoc-nghi-duong-4n3d', 'Phú Quốc', 'Miền Nam', 'Tour biển đảo', '4 ngày 3 đêm', 'Hàng tuần', 4590000, 5290000, '/images/tours/3.jpg', 'Nghỉ dưỡng biển đảo, vui chơi và khám phá Nam đảo Phú Quốc.', 'Ngày 1: Nhận phòng. Ngày 2: Nam đảo. Ngày 3: VinWonders. Ngày 4: Tự do.', 5.0, 12, 1, 1),
('Tour Hà Nội - Hạ Long - Ninh Bình 4N3Đ', 'tour-ha-noi-ha-long-ninh-binh-4n3d', 'Hà Nội, Hạ Long, Ninh Bình', 'Miền Bắc', 'Tour văn hóa', '4 ngày 3 đêm', 'Thứ 5 hàng tuần', 5290000, NULL, '/images/tours/4.jpg', 'Hành trình miền Bắc qua thủ đô, vịnh Hạ Long và Tràng An.', 'Ngày 1: Hà Nội. Ngày 2: Hạ Long. Ngày 3: Ninh Bình. Ngày 4: Tự do.', 4.9, 16, 1, 0),
('Tour Sapa săn mây 3N2Đ', 'tour-sapa-san-may-3n2d', 'Sapa', 'Miền Bắc', 'Tour khám phá', '3 ngày 2 đêm', 'Thứ 7 hàng tuần', 3490000, 3990000, '/images/tours/5.jpg', 'Săn mây Sapa, chinh phục Fansipan và khám phá bản làng.', 'Ngày 1: Sapa - Cát Cát. Ngày 2: Fansipan. Ngày 3: Tự do.', 4.9, 14, 1, 1),
('Tour miền Tây sông nước 2N1Đ', 'tour-mien-tay-song-nuoc-2n1d', 'Cần Thơ, Mỹ Tho', 'Miền Nam', 'Tour ngắn ngày', '2 ngày 1 đêm', 'Hàng ngày', 1690000, NULL, '/images/tours/6.jpg', 'Trải nghiệm chợ nổi, vườn trái cây và văn hóa sông nước.', 'Ngày 1: Mỹ Tho - Cần Thơ. Ngày 2: Chợ nổi Cái Răng.', 4.7, 25, 0, 0),
('Tour Thái Lan Bangkok Pattaya 5N4Đ', 'tour-thai-lan-bangkok-pattaya-5n4d', 'Bangkok, Pattaya', 'Quốc tế', 'Tour quốc tế', '5 ngày 4 đêm', 'Theo lịch bay', 7990000, 8990000, '/images/tours/7.jpg', 'Khám phá Bangkok, Pattaya, mua sắm và show giải trí.', 'Ngày 1: Bangkok. Ngày 2: Pattaya. Ngày 3: Đảo Coral. Ngày 4: Bangkok. Ngày 5: Về Việt Nam.', 4.8, 10, 0, 1),
('Tour Hàn Quốc Seoul - Nami 5N4Đ', 'tour-han-quoc-seoul-nami-5n4d', 'Seoul, đảo Nami', 'Quốc tế', 'Tour quốc tế', '5 ngày 4 đêm', 'Theo lịch bay', 15990000, 17990000, '/images/tours/8.jpg', 'Trải nghiệm Seoul, đảo Nami, văn hóa Hàn Quốc và mua sắm.', 'Ngày 1: Seoul. Ngày 2: Nami. Ngày 3: City tour. Ngày 4: Mua sắm. Ngày 5: Về Việt Nam.', 4.9, 8, 1, 0);

INSERT INTO hotels (name, slug, city, address, price_per_night, star, image, description, amenities, rating) VALUES
('Khách sạn biển Nha Trang 4 sao', 'khach-san-bien-nha-trang-4-sao', 'Nha Trang', 'Đường Trần Phú, Nha Trang', 1200000, 4, '/images/hotels/1.jpg', 'Khách sạn gần biển, phòng rộng và có buffet sáng.', 'Wifi, hồ bơi, buffet sáng, đưa đón sân bay', 4.7),
('Resort Phú Quốc 5 sao', 'resort-phu-quoc-5-sao', 'Phú Quốc', 'Bãi Trường, Phú Quốc', 3200000, 5, '/images/hotels/2.jpg', 'Resort nghỉ dưỡng cao cấp với bãi biển riêng.', 'Bãi biển riêng, spa, hồ bơi, nhà hàng', 4.9),
('Khách sạn Đà Lạt trung tâm', 'khach-san-da-lat-trung-tam', 'Đà Lạt', 'Phường 1, Đà Lạt', 850000, 3, '/images/hotels/3.jpg', 'Gần chợ Đà Lạt, thuận tiện di chuyển.', 'Wifi, bãi xe, lễ tân 24/7', 4.5),
('Khách sạn Đà Nẵng gần biển', 'khach-san-da-nang-gan-bien', 'Đà Nẵng', 'Mỹ Khê, Đà Nẵng', 1100000, 4, '/images/hotels/4.jpg', 'Cách biển Mỹ Khê vài phút đi bộ.', 'Wifi, hồ bơi, buffet sáng', 4.6),
('Khách sạn Hà Nội phố cổ', 'khach-san-ha-noi-pho-co', 'Hà Nội', 'Hoàn Kiếm, Hà Nội', 950000, 3, '/images/hotels/5.jpg', 'Khách sạn boutique ngay trung tâm phố cổ.', 'Wifi, ăn sáng, tour desk', 4.6);

INSERT INTO flights (airline, from_city, to_city, departure_date, return_date, departure_time, arrival_time, price, ticket_class) VALUES
('Vietnam Airlines', 'Hà Nội', 'TP.HCM', '2026-07-10', NULL, '08:00:00', '10:10:00', 1890000, 'Economy'),
('Vietjet Air', 'TP.HCM', 'Đà Nẵng', '2026-07-12', NULL, '09:30:00', '10:50:00', 1290000, 'Economy'),
('Bamboo Airways', 'Hà Nội', 'Phú Quốc', '2026-07-15', NULL, '13:00:00', '15:10:00', 2190000, 'Economy'),
('Vietnam Airlines', 'Đà Nẵng', 'Hà Nội', '2026-07-18', NULL, '16:30:00', '17:50:00', 1490000, 'Business'),
('Vietjet Air', 'TP.HCM', 'Nha Trang', '2026-07-20', NULL, '07:15:00', '08:15:00', 990000, 'Economy');

INSERT INTO visas (country, visa_type, processing_time, price, required_documents, description, image) VALUES
('Hàn Quốc', 'Du lịch', '7-10 ngày làm việc', 2500000, 'Hộ chiếu, ảnh, chứng minh tài chính, lịch trình', 'Dịch vụ tư vấn và hoàn thiện hồ sơ visa Hàn Quốc.', '/images/visas/1.jpg'),
('Nhật Bản', 'Du lịch', '5-7 ngày làm việc', 2200000, 'Hộ chiếu, ảnh, đơn xin visa, giấy tờ công việc', 'Hỗ trợ hồ sơ visa Nhật Bản du lịch tự túc hoặc theo tour.', '/images/visas/2.jpg'),
('Trung Quốc', 'Du lịch', '4-6 ngày làm việc', 1800000, 'Hộ chiếu, ảnh, lịch trình, đặt phòng', 'Dịch vụ visa Trung Quốc nhanh, rõ quy trình.', '/images/visas/3.jpg'),
('Schengen', 'Du lịch', '15-20 ngày làm việc', 4200000, 'Hộ chiếu, ảnh, bảo hiểm, chứng minh tài chính', 'Tư vấn hồ sơ visa Schengen cho chuyến đi châu Âu.', '/images/visas/4.jpg'),
('Úc', 'Du lịch', '20-30 ngày làm việc', 4900000, 'Hộ chiếu, ảnh, tài chính, công việc, thư mời nếu có', 'Hỗ trợ hồ sơ visa Úc online và theo dõi kết quả.', '/images/visas/5.jpg');

INSERT INTO vehicles (vehicle_type, seats, price_per_day, description, image) VALUES
('Xe 4 chỗ', 4, 900000, 'Phù hợp gia đình nhỏ, đưa đón sân bay hoặc city tour.', '/images/vehicles/1.jpg'),
('Xe 7 chỗ', 7, 1200000, 'Xe rộng rãi cho gia đình hoặc nhóm bạn.', '/images/vehicles/2.jpg'),
('Xe 16 chỗ', 16, 1800000, 'Phù hợp đoàn nhỏ, tour trong ngày.', '/images/vehicles/3.jpg'),
('Xe 29 chỗ', 29, 2800000, 'Phục vụ đoàn công ty và khách đoàn.', '/images/vehicles/4.jpg'),
('Xe 45 chỗ', 45, 4200000, 'Xe du lịch lớn cho đoàn đông người.', '/images/vehicles/5.jpg');

INSERT INTO products (name, slug, category, price, image, description, stock) VALUES
('Gối cổ du lịch', 'goi-co-du-lich', 'Phụ kiện', 150000, '/images/products/1.jpg', 'Gối cổ mềm, tiện mang theo khi đi máy bay hoặc xe khách.', 50),
('Vali kéo 20 inch', 'vali-keo-20-inch', 'Hành lý', 890000, '/images/products/2.jpg', 'Vali cabin 20 inch, bánh xe xoay 360 độ.', 25),
('Sim 4G du lịch', 'sim-4g-du-lich', 'Kết nối', 250000, '/images/products/3.jpg', 'Sim data tốc độ cao cho chuyến du lịch.', 100),
('Ổ cắm chuyển đổi quốc tế', 'o-cam-chuyen-doi-quoc-te', 'Phụ kiện', 320000, '/images/products/4.jpg', 'Ổ cắm đa chuẩn dùng tại nhiều quốc gia.', 40),
('Áo mưa du lịch', 'ao-mua-du-lich', 'Tiện ích', 90000, '/images/products/5.jpg', 'Áo mưa gọn nhẹ, phù hợp trekking và city tour.', 80),
('Balo chống nước', 'balo-chong-nuoc', 'Hành lý', 450000, '/images/products/6.jpg', 'Balo chống nước dung tích vừa cho chuyến đi ngắn.', 35),
('Túi đựng mỹ phẩm', 'tui-dung-my-pham', 'Phụ kiện', 120000, '/images/products/7.jpg', 'Túi chia ngăn tiện lợi cho đồ cá nhân.', 60),
('Kem chống nắng du lịch', 'kem-chong-nang-du-lich', 'Chăm sóc cá nhân', 210000, '/images/products/8.jpg', 'Kem chống nắng nhỏ gọn, dễ mang lên máy bay.', 45);

INSERT INTO news (title, slug, category, image, summary, content) VALUES
('Kinh nghiệm du lịch Đà Lạt mùa hoa', 'kinh-nghiem-du-lich-da-lat-mua-hoa', 'Cẩm nang', '/images/news/1.jpg', 'Gợi ý thời điểm, điểm check-in và lịch trình Đà Lạt mùa hoa.', 'Đà Lạt mùa hoa phù hợp cho chuyến đi 3 ngày 2 đêm với các điểm như vườn hoa, đồi chè và quảng trường.'),
('Top điểm đến biển đảo hè này', 'top-diem-den-bien-dao-he-nay', 'Điểm đến', '/images/news/2.jpg', 'Danh sách các điểm biển đảo nổi bật cho kỳ nghỉ hè.', 'Phú Quốc, Nha Trang, Quy Nhơn và Côn Đảo là những lựa chọn đáng cân nhắc cho mùa hè.'),
('Cẩm nang xin visa Hàn Quốc', 'cam-nang-xin-visa-han-quoc', 'Visa', '/images/news/3.jpg', 'Các giấy tờ thường gặp và lưu ý khi chuẩn bị hồ sơ visa Hàn Quốc.', 'Hồ sơ visa Hàn Quốc cần chuẩn bị rõ lịch trình, chứng minh tài chính và thông tin công việc.'),
('Du lịch xanh là gì?', 'du-lich-xanh-la-gi', 'Xu hướng', '/images/news/4.jpg', 'Tìm hiểu xu hướng du lịch xanh và cách đi du lịch có trách nhiệm.', 'Du lịch xanh khuyến khích giảm rác thải, tôn trọng văn hóa địa phương và ưu tiên dịch vụ bền vững.'),
('Bí quyết săn tour giá tốt', 'bi-quyet-san-tour-gia-tot', 'Khuyến mãi', '/images/news/5.jpg', 'Mẹo chọn thời điểm, so sánh lịch khởi hành và tận dụng ưu đãi.', 'Đặt sớm, theo dõi flash sale và linh hoạt ngày khởi hành giúp tiết kiệm chi phí tour.');
