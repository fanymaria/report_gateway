-- Membuat database jika belum ada
CREATE DATABASE IF NOT EXISTS report_gateway;
USE report_gateway;

-- Membuat tabel devices untuk menyimpan informasi gateway
CREATE TABLE IF NOT EXISTS gateways (
    id INT AUTO_INCREMENT PRIMARY KEY,
    gateway_name VARCHAR(100) NOT NULL,
    mac_address VARCHAR(50) NOT NULL,
    status ENUM('online', 'offline') DEFAULT 'offline',
    lora_agent VARCHAR(100),
    monitoring_agent VARCHAR(100),
    project VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);