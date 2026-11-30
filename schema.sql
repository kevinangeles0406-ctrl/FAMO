CREATE DATABASE IF NOT EXISTS famo_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE famo_db;

CREATE TABLE items (
  code VARCHAR(32) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  location VARCHAR(150) NOT NULL,
  total_qty INT NOT NULL DEFAULT 0,
  avail_qty INT NOT NULL DEFAULT 0,
  repair_qty INT NOT NULL DEFAULT 0,
  archived TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE borrow_requests (
  id VARCHAR(32) PRIMARY KEY,
  requester_name VARCHAR(150) NOT NULL,
  sid VARCHAR(64) NOT NULL,
  role VARCHAR(20) NOT NULL,
  dept VARCHAR(150) NOT NULL,
  item_code VARCHAR(32) NOT NULL,
  qty INT NOT NULL,
  purpose TEXT NOT NULL,
  date_from DATE NOT NULL,
  date_to DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  rel_by VARCHAR(150),
  outcome VARCHAR(100),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_code) REFERENCES items(code)
);

CREATE TABLE request_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  request_id VARCHAR(32) NOT NULL,
  log_time DATETIME NOT NULL,
  status_code VARCHAR(32) NOT NULL,
  actor_name VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  FOREIGN KEY (request_id) REFERENCES borrow_requests(id) ON DELETE CASCADE
);

CREATE TABLE transactions (
  id VARCHAR(32) PRIMARY KEY,
  tx_time DATETIME NOT NULL,
  tx_type VARCHAR(100) NOT NULL,
  item_code VARCHAR(32) NOT NULL,
  effect VARCHAR(120) NOT NULL,
  ref_code VARCHAR(64) NOT NULL,
  processed_by VARCHAR(150) NOT NULL,
  note TEXT
);

CREATE TABLE maintenance_tickets (
  id VARCHAR(32) PRIMARY KEY,
  item_code VARCHAR(32) NOT NULL,
  qty INT NOT NULL,
  issue TEXT NOT NULL,
  source_label VARCHAR(100) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'reported',
  reported_by VARCHAR(150) NOT NULL,
  technician VARCHAR(150),
  reported_at DATETIME NOT NULL,
  note TEXT,
  FOREIGN KEY (item_code) REFERENCES items(code)
);

CREATE TABLE facilities (
  code VARCHAR(32) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  location VARCHAR(150) NOT NULL,
  capacity INT NOT NULL
);

CREATE TABLE reservations (
  id VARCHAR(32) PRIMARY KEY,
  facility_code VARCHAR(32) NOT NULL,
  requester_name VARCHAR(150) NOT NULL,
  sid VARCHAR(64) NOT NULL,
  role VARCHAR(20) NOT NULL,
  dept VARCHAR(150) NOT NULL,
  res_date DATE NOT NULL,
  time_from TIME NOT NULL,
  time_to TIME NOT NULL,
  attendees INT NOT NULL,
  purpose TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  FOREIGN KEY (facility_code) REFERENCES facilities(code)
);

CREATE TABLE reservation_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  reservation_id VARCHAR(32) NOT NULL,
  log_time DATETIME NOT NULL,
  status_code VARCHAR(32) NOT NULL,
  actor_name VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
);

CREATE TABLE audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  log_time DATETIME NOT NULL,
  actor_name VARCHAR(150) NOT NULL,
  detail TEXT NOT NULL
);