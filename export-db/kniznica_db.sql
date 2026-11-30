-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 30, 2026 at 11:25 PM
-- Server version: 10.11.16-MariaDB
-- PHP Version: 8.3.36

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kniznica_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `knihy`
--

CREATE TABLE `knihy` (
  `id` int(11) NOT NULL,
  `nazov` varchar(150) NOT NULL,
  `autor` varchar(150) NOT NULL,
  `rok` int(11) NOT NULL,
  `cena` decimal(10,2) NOT NULL DEFAULT 0.00,
  `pocet_kusov` int(11) NOT NULL DEFAULT 3,
  `kategoria` varchar(50) NOT NULL DEFAULT 'Beletria'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `knihy`
--

INSERT INTO `knihy` (`id`, `nazov`, `autor`, `rok`, `cena`, `pocet_kusov`, `kategoria`) VALUES
(1, 'Dune', 'Frank Herbert', 1965, 2.00, 1, 'Sci -Fi'),
(2, 'Dune Messiah', 'Frank Herbert', 1969, 90.00, 2, 'Sci -Fi'),
(3, 'Children of Dune', ' Frank Herbert', 1976, 67.50, 2, 'Sci -Fi'),
(4, 'Hobbit', 'Tolkien', 1937, 30.00, 3, 'Fantasy'),
(11, 'helemese', 'hermes', 2004, 25.00, 2, 'Beletria'),
(12, 'here he comes', 'papery', 2004, 110.00, 3, 'Beletria');

-- --------------------------------------------------------

--
-- Table structure for table `pouzivatelia`
--

CREATE TABLE `pouzivatelia` (
  `id` int(11) NOT NULL,
  `meno` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `heslo_hash` varchar(255) NOT NULL,
  `vytvoreny` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pouzivatelia`
--

INSERT INTO `pouzivatelia` (`id`, `meno`, `email`, `heslo_hash`, `vytvoreny`) VALUES
(1, 'mrkva', 'mrkva@gmail.com', '$2b$10$I/B.0ApcrLTnKCcwcqAYg.aWKLf4TbBaxWCDVtlt6/BgHzPEkiy46', '2026-11-23 10:29:58'),
(2, 'zeler', 'zeler@gmail.com', '$2b$10$2v9icCrkTu7W5.7mSqT9JeuZxnDByr1TfseT4VcTXYefNUBRBPNMO', '2026-11-23 10:31:52'),
(4, 'hrach', 'hrach@gmail.com', '$2b$10$c9e2aQvljwvOv0MHuHMS1er75BriMa2M3roSXvBjO0wUSIYDdDyJy', '2026-11-23 10:33:21'),
(5, 'hesloJe111111', '111111@gmail.com', '$2b$10$wo9IA0pVMPGmAVspqgQ4Ie8bRbO7mwBYYOjyvQezVEC8EMaRSKsf2', '2026-11-30 10:08:36');

-- --------------------------------------------------------

--
-- Table structure for table `vypozicky`
--

CREATE TABLE `vypozicky` (
  `id` int(11) NOT NULL,
  `pouzivatel_id` int(11) NOT NULL,
  `kniha_id` int(11) NOT NULL,
  `datum_vypozicky` date NOT NULL,
  `vratena` tinyint(1) NOT NULL DEFAULT 0,
  `poznamka` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `vypozicky`
--

INSERT INTO `vypozicky` (`id`, `pouzivatel_id`, `kniha_id`, `datum_vypozicky`, `vratena`, `poznamka`) VALUES
(1, 1, 1, '2026-11-10', 0, 'Predlzena vypozicka'),
(2, 1, 2, '2026-11-15', 1, NULL),
(3, 1, 3, '2026-11-22', 0, 'Poskodeny obal'),
(4, 5, 1, '2026-11-30', 0, NULL),
(5, 5, 4, '2026-11-30', 0, NULL),
(6, 5, 11, '2026-11-30', 0, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `knihy`
--
ALTER TABLE `knihy`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `pouzivatelia`
--
ALTER TABLE `pouzivatelia`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `email_2` (`email`);

--
-- Indexes for table `vypozicky`
--
ALTER TABLE `vypozicky`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `knihy`
--
ALTER TABLE `knihy`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `pouzivatelia`
--
ALTER TABLE `pouzivatelia`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `vypozicky`
--
ALTER TABLE `vypozicky`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
