-- =========================================================
-- hecutss.in — Database Schema for Vendor Registration & Portal
-- Compatible with MySQL / MariaDB (PHP MySQL Backends)
-- =========================================================

CREATE DATABASE IF NOT EXISTS `hecutss` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `hecutss`;

-- ---------------------------------------------------------
-- Table: vendors (Stores Vendor Registration Data)
-- Used by register.php and login.php
-- ---------------------------------------------------------
DROP TABLE IF EXISTS `vendors`;

CREATE TABLE IF NOT EXISTS `vendors` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `vendor_id` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Public Unique Vendor ID e.g. v101',
  `username` VARCHAR(100) NOT NULL UNIQUE COMMENT 'Login Username',
  `email` VARCHAR(255) NOT NULL UNIQUE COMMENT 'Vendor Contact Email',
  `password` VARCHAR(255) NOT NULL COMMENT 'Bcrypt Hashed Password',
  `number` VARCHAR(20) NOT NULL COMMENT 'Contact Phone Number',
  `location` VARCHAR(255) NOT NULL COMMENT 'City / Locality Address',
  `shop_name` VARCHAR(255) NOT NULL COMMENT 'Salon / Shop Name',
  `category` VARCHAR(100) DEFAULT 'Haircut & Beard' COMMENT 'Primary Salon Category',
  `rating` DECIMAL(3, 2) DEFAULT 5.00 COMMENT 'Average Rating (1.00 to 5.00)',
  `reviews_count` INT DEFAULT 0 COMMENT 'Total Reviews Received',
  `shop_image` TEXT DEFAULT NULL COMMENT 'Shop Image URL',
  `lat` DECIMAL(10, 8) DEFAULT NULL COMMENT 'Latitude for Leaflet Map',
  `lng` DECIMAL(11, 8) DEFAULT NULL COMMENT 'Longitude for Leaflet Map',
  `status` ENUM('pending', 'active', 'suspended') DEFAULT 'active' COMMENT 'Account Status',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Registration Date',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_username` (`username`),
  INDEX `idx_email` (`email`),
  INDEX `idx_shop_name` (`shop_name`),
  INDEX `idx_location` (`location`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Table: customer_sessions (Stores Active Customer Sessions)
-- ---------------------------------------------------------
DROP TABLE IF EXISTS `customer_sessions`;

CREATE TABLE IF NOT EXISTS `customer_sessions` (
  `session_id` VARCHAR(100) PRIMARY KEY,
  `phone` VARCHAR(20) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `user_agent` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Sample Seed Data for Vendors
-- ---------------------------------------------------------
INSERT INTO `vendors` 
  (`vendor_id`, `username`, `email`, `password`, `number`, `location`, `shop_name`, `category`, `rating`, `reviews_count`, `shop_image`, `lat`, `lng`, `status`)
VALUES
  ('v101', 'urbangroomer', 'urban@hecutss.in', '$2y$10$e8T/oH.K5n1g.vG9U7Vz.eWzJ1G7fR9qG1X8X8X8X8X8X8X8X8X8X', '9876543210', 'Indiranagar 100ft Road, Bengaluru', 'The Urban Groomer Salon & Barber', 'Haircut & Beard', 4.80, 142, 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80', 12.9784, 77.6408, 'active'),
  ('v102', 'velvetcuts', 'velvet@hecutss.in', '$2y$10$e8T/oH.K5n1g.vG9U7Vz.eWzJ1G7fR9qG1X8X8X8X8X8X8X8X8X8X', '9812376543', 'Koramangala 5th Block, Bengaluru', 'Velvet Cuts & Spa Lounge', 'Styling & Spa', 4.90, 210, 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80', 12.9352, 77.6245, 'active'),
  ('v103', 'bladecomb', 'blade@hecutss.in', '$2y$10$e8T/oH.K5n1g.vG9U7Vz.eWzJ1G7fR9qG1X8X8X8X8X8X8X8X8X8X', '9988711223', 'MG Road, Brigade Junction, Bengaluru', 'Blade & Comb Heritage Barber', 'Classic Barber', 4.70, 98, 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=800&q=80', 12.9756, 77.6066, 'active');
