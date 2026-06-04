-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Jun 04, 2026 at 10:34 AM
-- Server version: 8.0.30
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_aset`
--

-- --------------------------------------------------------

--
-- Table structure for table `assets`
--

CREATE TABLE `assets` (
  `id` int NOT NULL,
  `nama_aset` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `kategori_id` int DEFAULT NULL,
  `harga` int DEFAULT NULL,
  `status_operasional` enum('aktif','maintenance','rusak') COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `assets`
--

INSERT INTO `assets` (`id`, `nama_aset`, `kategori_id`, `harga`, `status_operasional`) VALUES
(1, 'Laptop Legion', 1, 13000000, 'maintenance'),
(2, 'Laptop Dell', 1, 12000000, 'maintenance'),
(3, 'Server HP', 2, 25000000, 'aktif'),
(4, 'Router Cisco', 3, 8000000, 'maintenance'),
(5, 'Switch TP-Link', 3, 3000000, 'maintenance'),
(6, 'Laptop Asus', 1, 12000000, 'aktif'),
(7, 'Router Netgear', 3, 500000, 'maintenance'),
(9, 'Laptop Advan', 1, 5000000, 'aktif');

-- --------------------------------------------------------

--
-- Table structure for table `kategori`
--

CREATE TABLE `kategori` (
  `id` int NOT NULL,
  `nama_kategori` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `deskripsi` text COLLATE utf8mb4_general_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kategori`
--

INSERT INTO `kategori` (`id`, `nama_kategori`, `deskripsi`) VALUES
(1, 'Laptop', 'Perangkat kerja'),
(2, 'Server', 'Server perusahaan'),
(3, 'Networking', 'Perangkat jaringan');

-- --------------------------------------------------------

--
-- Table structure for table `maintenance`
--

CREATE TABLE `maintenance` (
  `id` int NOT NULL,
  `asset_id` int DEFAULT NULL,
  `tanggal` date DEFAULT NULL,
  `biaya` int DEFAULT NULL,
  `deskripsi` text COLLATE utf8mb4_general_ci,
  `status` enum('pending','proses','selesai') COLLATE utf8mb4_general_ci DEFAULT 'pending',
  `gambar` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `maintenance`
--

INSERT INTO `maintenance` (`id`, `asset_id`, `tanggal`, `biaya`, `deskripsi`, `status`, `gambar`) VALUES
(1, 2, '2024-03-01', 500000, 'Perbaikan layar', 'proses', '1780153525232.png'),
(2, 4, '2024-03-04', 300000, 'Ganti kabel', 'proses', '1780133568897.jpg'),
(3, 2, '2024-03-14', 200000, 'Cleaning', 'proses', '1780153458753.jpeg'),
(5, 7, '2026-05-10', 50000, 'Perbaikan arus listrik', 'proses', '1780459371612.jpg'),
(6, 3, '2026-06-01', 75000, 'Maintenance mingguan', 'proses', '1780537868692.png'),
(7, 9, '2026-06-04', 50000, 'rusak keyboard', 'pending', '1780538244358.png');

-- --------------------------------------------------------

--
-- Table structure for table `placements`
--

CREATE TABLE `placements` (
  `id` int NOT NULL,
  `asset_id` int DEFAULT NULL,
  `lokasi` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `tanggal` date DEFAULT NULL,
  `keterangan` text COLLATE utf8mb4_general_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `placements`
--

INSERT INTO `placements` (`id`, `asset_id`, `lokasi`, `tanggal`, `keterangan`) VALUES
(1, 1, 'Jakarta', '2024-01-01', 'Penempatan awal di ruang kerja staff'),
(2, 2, 'Bandung', '2024-02-01', 'Dipindahkan ke laboratorium komputer untuk praktikum'),
(3, 3, 'Data Center', '2026-06-01', 'Digunakan sementara oleh divisi multimedia'),
(5, 4, 'Lab 4', '2026-05-20', 'Digunakan untuk tes project'),
(7, 9, 'Lab 1', '2026-06-04', 'digunakan untuk praktek');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int NOT NULL,
  `nama_role` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `nama_role`) VALUES
(1, 'it_manager'),
(2, 'staff_it'),
(3, 'auditor');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `password` text COLLATE utf8mb4_general_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`) VALUES
(2, 'Alhendes', 'admin@mail.com', '$2b$10$QNBcu2bF/d3hJKu.UPRg8eIgI19a.9YcgrwD341jOT4Lz.Q9NmuS.'),
(3, 'Yanuar', 'staffit@gmail.com', '$2b$10$QwLgHJbaJp1UCDT8kgSD6ejYnz.vGiCiYM5H5F.ImK8tWzgBIr7Ca'),
(4, 'Aliza', 'auditor@gmail.com', '$2b$12$dlhGVprEuxSDfuUBKrx9q.v8orgk8NMh7fadrhccDlazMCYG4FSoe');

-- --------------------------------------------------------

--
-- Table structure for table `user_roles`
--

CREATE TABLE `user_roles` (
  `user_id` int NOT NULL,
  `role_id` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_roles`
--

INSERT INTO `user_roles` (`user_id`, `role_id`) VALUES
(2, 1),
(3, 2),
(4, 3);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `assets`
--
ALTER TABLE `assets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_assets_nama` (`nama_aset`),
  ADD KEY `idx_assets_kategori` (`kategori_id`),
  ADD KEY `idx_assets_status` (`status_operasional`),
  ADD KEY `idx_assets_kategori_status` (`kategori_id`,`status_operasional`);

--
-- Indexes for table `kategori`
--
ALTER TABLE `kategori`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_kategori_nama` (`nama_kategori`);

--
-- Indexes for table `maintenance`
--
ALTER TABLE `maintenance`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_maintenance_asset` (`asset_id`),
  ADD KEY `idx_maintenance_tanggal` (`tanggal`),
  ADD KEY `idx_maintenance_asset_tanggal` (`asset_id`,`tanggal`);

--
-- Indexes for table `placements`
--
ALTER TABLE `placements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_placements_asset` (`asset_id`),
  ADD KEY `idx_placements_tanggal` (`tanggal`),
  ADD KEY `idx_placements_asset_tanggal` (`asset_id`,`tanggal`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_email` (`email`);

--
-- Indexes for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`user_id`,`role_id`),
  ADD KEY `idx_user_roles_user` (`user_id`),
  ADD KEY `idx_user_roles_role` (`role_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `assets`
--
ALTER TABLE `assets`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `kategori`
--
ALTER TABLE `kategori`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `maintenance`
--
ALTER TABLE `maintenance`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `placements`
--
ALTER TABLE `placements`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `assets`
--
ALTER TABLE `assets`
  ADD CONSTRAINT `assets_ibfk_1` FOREIGN KEY (`kategori_id`) REFERENCES `kategori` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `maintenance`
--
ALTER TABLE `maintenance`
  ADD CONSTRAINT `maintenance_ibfk_1` FOREIGN KEY (`asset_id`) REFERENCES `assets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `placements`
--
ALTER TABLE `placements`
  ADD CONSTRAINT `placements_ibfk_1` FOREIGN KEY (`asset_id`) REFERENCES `assets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
