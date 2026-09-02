-- =====================================================================
-- PAILA NEPAL — MySQL schema for cPanel (import via phpMyAdmin)
-- 1. In cPanel create database `pailanepal_db` + user, grant privileges
-- 2. Import this file in phpMyAdmin (Import tab)
-- 3. Run backend/create_admin.php once to create the admin account
--
-- UPGRADING an existing install? Run once in the SQL tab:
--   ALTER TABLE `packages` ADD COLUMN `on_request` TINYINT(1) NOT NULL DEFAULT 0 AFTER `price`;
--   ALTER TABLE `packages` ADD COLUMN `departures` MEDIUMTEXT AFTER `excludes`;
--   CREATE TABLE IF NOT EXISTS `activity_log` (`id` INT UNSIGNED NOT NULL AUTO_INCREMENT, `kind` VARCHAR(20) NOT NULL DEFAULT 'settings', `action` VARCHAR(120) NOT NULL, `target` VARCHAR(200) DEFAULT NULL, `user` VARCHAR(80) NOT NULL DEFAULT 'admin', `ip` VARCHAR(45) DEFAULT NULL, `country` VARCHAR(80) DEFAULT NULL, `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`id`), KEY `idx_activity_created` (`created_at`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--   ALTER TABLE `packages` ADD COLUMN `region` ENUM('Domestic','International') NOT NULL DEFAULT 'Domestic' AFTER `category`;
--   ALTER TABLE `packages` ADD COLUMN `custom` TINYINT(1) NOT NULL DEFAULT 0 AFTER `region`;
-- (New settings fields are stored inside the `settings` JSON blob and
--  merge automatically with defaults — no schema change needed.)
-- =====================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- Admin users
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL DEFAULT '',
  `username` VARCHAR(60) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Tour packages
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `packages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'Trekking',
  `region` ENUM('Domestic','International') NOT NULL DEFAULT 'Domestic',  -- Domestic = within Nepal
  `custom` TINYINT(1) NOT NULL DEFAULT 0,              -- 1 = custom group package (schools/college/corporate)
  `duration_days` INT UNSIGNED NOT NULL DEFAULT 1,
  `group_size` INT UNSIGNED NOT NULL DEFAULT 10,
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0,
  `on_request` TINYINT(1) NOT NULL DEFAULT 0,          -- 1 = hide price, show "On Request"
  `difficulty` ENUM('Easy','Moderate','Challenging','Hard') NOT NULL DEFAULT 'Moderate',
  `max_altitude` INT UNSIGNED NOT NULL DEFAULT 0,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  `reviews` INT UNSIGNED NOT NULL DEFAULT 0,
  `short` VARCHAR(400) NOT NULL DEFAULT '',
  `description` MEDIUMTEXT,
  `highlights` MEDIUMTEXT,                             -- JSON array of strings
  `itinerary` MEDIUMTEXT,                              -- JSON array of {day,title,desc}
  `includes` MEDIUMTEXT,                               -- JSON array of strings
  `excludes` MEDIUMTEXT,                               -- JSON array of strings
  `departures` MEDIUMTEXT,                             -- JSON array of {date,seats}
  `image` VARCHAR(500) NOT NULL DEFAULT '',
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_packages_slug` (`slug`),
  KEY `idx_packages_active_featured` (`active`, `featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Bookings & inquiries
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ref` VARCHAR(20) NOT NULL,
  `package_id` INT UNSIGNED NULL,
  `package_title` VARCHAR(160) NOT NULL DEFAULT '',
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(40) NOT NULL DEFAULT '',
  `country` VARCHAR(80) NOT NULL DEFAULT '',
  `travel_date` DATE NULL,
  `travelers` INT UNSIGNED NOT NULL DEFAULT 1,
  `total` DECIMAL(10,2) NOT NULL DEFAULT 0,
  `notes` TEXT,
  `type` ENUM('booking','inquiry') NOT NULL DEFAULT 'booking',
  `status` ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_bookings_ref` (`ref`),
  KEY `idx_bookings_status` (`status`),
  KEY `idx_bookings_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Blog posts
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `blogs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'Trail Notes',
  `excerpt` VARCHAR(500) NOT NULL DEFAULT '',
  `content` MEDIUMTEXT,
  `image` VARCHAR(500) NOT NULL DEFAULT '',
  `author` VARCHAR(100) NOT NULL DEFAULT 'Paila Desk Team',
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `read_mins` INT UNSIGNED NOT NULL DEFAULT 5,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blogs_slug` (`slug`),
  KEY `idx_blogs_published` (`published`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Site settings (single-row JSON blob, merged over PHP defaults)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `settings` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `data` LONGTEXT,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `src` VARCHAR(600) NOT NULL,
  `caption` VARCHAR(300) NOT NULL DEFAULT '',
  `tag` VARCHAR(60) NOT NULL DEFAULT '',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CMS activity log: every action with the acting user, IP and country
CREATE TABLE IF NOT EXISTS `activity_log` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kind` VARCHAR(20) NOT NULL DEFAULT 'settings',
  `action` VARCHAR(120) NOT NULL,
  `target` VARCHAR(200) DEFAULT NULL,
  `user` VARCHAR(80) NOT NULL DEFAULT 'admin',
  `ip` VARCHAR(45) DEFAULT NULL,
  `country` VARCHAR(80) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activity_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- OPTIONAL sample content — delete any rows you don't want from the CMS
-- =====================================================================

INSERT INTO `packages` (`slug`, `title`, `category`, `region`, `custom`, `duration_days`, `group_size`, `price`, `difficulty`, `max_altitude`, `rating`, `reviews`, `short`, `description`, `highlights`, `itinerary`, `includes`, `excludes`, `departures`, `image`, `featured`) VALUES
('everest-base-camp-trek', 'Everest Base Camp Trek', 'Trekking', 'Domestic', 0, 14, 10, 1650.00, 'Challenging', 5364, 4.90, 212,
 'The classic two-week walk to the foot of the world — Lukla flights, Namche nights and Kala Patthar sunrise.',
 'Fly into Lukla''s legendary airstrip and walk the Khumbu''s stone-paved trail through pine forest, suspension bridges and Sherpa villages. Two full acclimatisation days, daily oximeter checks and teahouse comfort all the way to 5,364 m.',
 '["Kala Patthar sunrise over Everest","Tengboche Monastery","Namche Bazaar acclimatisation","Khumbu Icefall viewpoint"]',
 '[{"day":1,"title":"Kathmandu → Lukla → Phakding","desc":"35-minute mountain flight, gentle riverside warm-up."},{"day":2,"title":"Phakding → Namche Bazaar","desc":"Hillary Suspension Bridge and the climb to the Sherpa capital."},{"day":3,"title":"Acclimatisation in Namche","desc":"Everest View Hotel hike and museum visit."}]',
 '["Kathmandu–Lukla return flights","Sagarmatha permit + TIMS","11 nights teahouse lodging","All meals on trek","Sherpa guide + porters (insured)"]',
 '["Nepal visa & travel insurance","Kathmandu hotel nights","Drinks & hot showers on trail"]',
 '[{"date":"2026-03-14","seats":4},{"date":"2026-10-10","seats":10}]',
 'https://image.qwenlm.ai/generated-images/e81b5dda-9433-4776-b1a5-d8f220db254a/_result.png', 1),
('annapurna-circuit', 'Annapurna Circuit & Thorong La', 'Trekking', 'Domestic', 0, 15, 10, 1495.00, 'Challenging', 5416, 4.80, 164,
 'Sub-tropical foothills to a 5,416 m pass — the greatest variety of any long trek on Earth.',
 'Rice terraces, apple orchards, Manang''s high desert and the wall-to-wall Annapurna giants. Cross Thorong La early when the snow is firm and finish with Tatopani''s natural hot springs.',
 '["Thorong La Pass (5,416 m)","Muktinath temple","Manang acclimatisation","Tatopani hot springs"]',
 '[{"day":1,"title":"Kathmandu → Besisahar","desc":"Scenic drive along the Trisuli and Marsyangdi."},{"day":10,"title":"Thorong La → Muktinath","desc":"A 3 a.m. start and a 5,416 m celebration."}]',
 '["All transport","ACAP + TIMS permits","11 nights teahouse lodging","All meals on trek","Guide + porters"]',
 '["Nepal visa & insurance","Hotels in cities","Tips"]',
 '[{"date":"2026-03-28","seats":6},{"date":"2026-11-07","seats":10}]',
 'https://image.qwenlm.ai/generated-images/184c0b5d-4398-422b-962a-caf00d1c2e57/_result.png', 1),
('himalayan-classroom-school-college', 'Himalayan Classroom — School & College Trek', 'School & College', 'Domestic', 1, 6, 40, 540.00, 'Easy', 3210, 5.00, 36,
 'A curriculum-linked Ghorepani–Poon Hill trek built for students — field lessons, chaperones and a certificate ceremony.',
 'Designed with teachers, run like an expedition. Students trek the rhododendron forests to Poon Hill with daily field lessons in geography, ecology and culture. 1:8 leader-to-student ratio and nightly debrief circles.',
 '["Poon Hill sunrise (3,210 m)","Curriculum-linked field lessons","1:8 leader-to-student ratio","Signed completion certificate"]',
 '[{"day":1,"title":"Pokhara → Nayapul → Tikhedhunga","desc":"Safety briefing and buddy pairs."},{"day":3,"title":"Poon Hill sunrise → Tadapani","desc":"The 360° sunrise classroom."}]',
 '["Transport from Pokhara","ACAP + TIMS","5 nights teahouse lodging","All meals","1 guide per 8 students","Workbook & certificate"]',
 '["Kathmandu hotel nights","Personal gear","Travel insurance"]',
 '[{"date":"2026-03-20","seats":24},{"date":"2026-10-16","seats":30}]',
 '', 1),
('summit-minds-corporate-retreat', 'Summit Minds — Corporate Team Retreat', 'Corporate', 'Domestic', 1, 4, 30, 0, 'Easy', 1592, 4.90, 22,
 'Strategy sessions with a view — a Pokhara lakeside retreat pairing facilitated workshops with real adventure.',
 'Morning facilitation in a glass-walled lakeside hall, afternoons on the water and the ridge. Rafting, paragliding or the Sarangkot sunrise hike, then guided reflection and a 90-day action workshop.',
 '["Facilitated strategy sessions","Sarangkot sunrise team hike","Seti river rafting","90-day action-plan workshop"]',
 '[{"day":1,"title":"Arrive Pokhara — opening circle","desc":"Lakeside check-in and team diagnostics."},{"day":4,"title":"Action planning & departure","desc":"90-day commitments and closing ceremony."}]',
 '["Dedicated logistics lead","AV-equipped venue","3 nights lakeside hotel","All meals & workshops","Certified activity operators"]',
 '["Flights to Pokhara","Alcoholic beverages","Single supplements"]',
 '[]',
 '', 1);

-- Outbound (International) sample packages — swap covers in the CMS image picker.
INSERT INTO `packages` (`slug`, `title`, `category`, `region`, `custom`, `duration_days`, `group_size`, `price`, `difficulty`, `max_altitude`, `rating`, `reviews`, `short`, `description`, `highlights`, `includes`, `excludes`, `image`, `featured`) VALUES
('bangkok-pattaya-escape', 'Bangkok & Pattaya Escape', 'International Tour', 'International', 0, 6, 16, 780.00, 'Easy', 0, 4.70, 58,
 'Golden temples, floating markets and a coral-island speedboat — Thailand''s greatest hits in six easy days.',
 'The Grand Palace and Wat Arun at golden hour, a dawn floating-market tour, Pattaya''s coral island by speedboat and an evening Alcazar show.',
 '["Grand Palace & Wat Arun","Damnoen floating market at dawn","Coral Island speedboat day","Alcazar show"]',
 '["Kathmandu ↔ Bangkok return airfare","5 nights 4-star hotels (BB)","All transfers & speedboat","Tour leader"]',
 '["Thai visa fee","Lunches & dinners","Personal expenses"]',
 'https://image.qwenlm.ai/generated-images/50d46346-47f8-45e9-9313-86abc3b129ee/_result.png', 1),
('dubai-desert-skyline', 'Dubai Desert & Skyline', 'International Tour', 'International', 0, 5, 14, 990.00, 'Easy', 0, 4.80, 44,
 'Burj Khalifa at sunset, dune bashing at dusk, and a marina yacht dinner — the desert city done properly.',
 'The 148th floor of the Burj Khalifa at golden hour, dune bashing with a Bedouin-style BBQ camp, and the old souks of Deira by abra boat.',
 '["Burj Khalifa At the Top (148F)","Desert safari & BBQ","Marina yacht dinner cruise","Gold & spice souks"]',
 '["Kathmandu ↔ Dubai return airfare","4 nights 4-star hotel (BB)","Burj 148F ticket","Desert safari & cruise"]',
 '["UAE visa fee","Lunches & dinners","Theme park tickets"]',
 'https://image.qwenlm.ai/generated-images/50d46346-47f8-45e9-9313-86abc3b129ee/_result.png', 0),
('bali-island-retreat', 'Bali Island Retreat', 'International Tour', 'International', 0, 7, 12, 850.00, 'Easy', 0, 4.90, 39,
 'Rice terraces, volcano sunrise and cliff temples — a slow week through the Island of the Gods.',
 'Sunrise from the rim of Mount Batur, Tegallalang''s rice terraces, Uluwatu at dusk and snorkelling off Nusa Penida.',
 '["Mount Batur sunrise trek","Tegallalang rice terraces","Nusa Penida snorkelling","Uluwatu & Kecak dance"]',
 '["Return airfare ex-Kathmandu","6 nights boutique stays (BB)","Batur guide & park fees","Nusa Penida boat + gear"]',
 '["Indonesia visa on arrival","Lunches & dinners","Spa & surf extras"]',
 'https://image.qwenlm.ai/generated-images/50d46346-47f8-45e9-9313-86abc3b129ee/_result.png', 0),
('golden-triangle-india', 'Golden Triangle — Delhi · Agra · Jaipur', 'International Tour', 'International', 0, 8, 16, 690.00, 'Easy', 0, 4.70, 51,
 'The Taj at dawn, Amber Fort by elephant-path, and Old Delhi''s food streets — India''s classic circuit.',
 'Old Delhi''s Chandni Chowk food walk, the Taj Mahal at sunrise, Fatehpur Sikri''s ghost city, and Jaipur''s Amber Fort and bazaar evenings.',
 '["Taj Mahal at sunrise","Amber Fort & Hawa Mahal","Old Delhi food walk","Fatehpur Sikri"]',
 '["Kathmandu ↔ Delhi return airfare","7 nights heritage-style hotels (BB)","Monument entry fees","Leader from Kathmandu"]',
 '["Indian visa fee","Lunches & dinners","Tips"]',
 'https://image.qwenlm.ai/generated-images/50d46346-47f8-45e9-9313-86abc3b129ee/_result.png', 1);

INSERT INTO `blogs` (`slug`, `title`, `category`, `excerpt`, `content`, `image`, `author`, `read_mins`) VALUES
('everest-base-camp-packing-list', 'The Honest EBC Packing List (and the 7 things to leave behind)', 'Gear',
 'After 41 crossings, our founder''s packing list has shrunk every year. Here''s what actually earns its weight.',
 'Every first-timer overpacks. Every second-timer packs half.\n\nCarry: broken-in boots, two merino base layers, one packable down jacket, a 750 ml bottle with purification tabs, a headlamp, 40+ sunscreen and a paperback.\n\nLeave behind: the 12-kilo camera bag, jeans, more than four t-shirts, and your expectations about hot showers.',
 'https://image.qwenlm.ai/generated-images/e81b5dda-9433-4776-b1a5-d8f220db254a/_result.png', 'Pemba Nuru Sherpa', 6),
('nepal-trekking-permits-2026', 'Nepal Trekking Permits in 2026: What You Actually Need', 'Permits',
 'TIMS, national park entries, restricted areas — the permit maths explained plainly.',
 'Permits are the least romantic part of trekking and the one that can actually stop you at a checkpoint.\n\nTIMS card: NPR 2,000 through a licensed agency. Sagarmatha and Annapurna entries run NPR 3,000 each. Upper Mustang''s restricted permit is USD 500 for ten days.\n\nBring two passport photos; checkpoints photograph both.',
 'https://image.qwenlm.ai/generated-images/0b5734b5-6648-4036-9bbd-654cc42888a1/_result.png', 'Sunita Gurung', 8),
('dal-bhat-power-a-guide-to-trail-food', 'Dal Bhat Power: A Field Guide to Eating at Altitude', 'Food',
 'Why the trekker''s rhyme is true and what to order when your appetite fades above 4,000 m.',
 'Dal bhat power, 24 hour — the rhyme exists because it''s true.\n\nAbove 4,000 m your appetite fades exactly when your energy needs peak. Our rule: eat by the clock, not by hunger.\n\nDishes we swear by: garlic soup, Sherpa stew, and the apple pie in lower Khumbu.',
 'https://image.qwenlm.ai/generated-images/b11ada7b-ca22-47a6-a5ec-2b5af3cf9b99/_result.png', 'Rajan Maharjan', 5);

INSERT INTO `bookings` (`ref`, `package_id`, `package_title`, `name`, `email`, `phone`, `country`, `travel_date`, `travelers`, `total`, `notes`, `type`, `status`) VALUES
('PN-2026-1042', 1, 'Everest Base Camp Trek', 'Amelia Hart', 'amelia.hart@example.com', '+44 7700 900123', 'United Kingdom', '2026-03-14', 2, 3300.00, 'First-time trekkers, both runners.', 'booking', 'confirmed'),
('PN-2026-1043', 2, 'Annapurna Circuit & Thorong La', 'Lucas Meyer', 'lucas.meyer@example.de', '+49 151 2345678', 'Germany', '2026-11-07', 4, 5980.00, 'Family of four, teens aged 15 and 17.', 'booking', 'pending'),
('PN-2026-1046', NULL, 'General inquiry', 'Yuki Tanaka', 'yuki.tanaka@example.jp', '', 'Japan', '2026-04-01', 1, 0, 'Solo traveller torn between Mustang and Manaslu.', 'inquiry', 'pending');
