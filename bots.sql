-- Adminer 4.8.1 MySQL 10.11.13-MariaDB-0ubuntu0.24.04.1 dump

SET NAMES utf8;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;
SET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';

SET NAMES utf8mb4;

DROP TABLE IF EXISTS `crashBets`;
CREATE TABLE `crashBets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `game_id` bigint(20) DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `result` varchar(10) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_crash_bets_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `crashGames`;
CREATE TABLE `crashGames` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `game_id` bigint(20) DEFAULT NULL,
  `crashAt` decimal(10,2) DEFAULT NULL,
  `timestamp` bigint(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `hash` varchar(32) DEFAULT NULL,
  `salt` varchar(20) DEFAULT NULL,
  `status` varchar(20) DEFAULT 'active',
  `ended_at` timestamp NULL DEFAULT NULL,
  `current_multiplier` decimal(10,2) DEFAULT 1.00,
  PRIMARY KEY (`id`),
  KEY `idx_game_id` (`game_id`),
  KEY `idx_timestamp` (`timestamp`),
  KEY `idx_crash_games_game_id` (`game_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `crashHistory`;
CREATE TABLE `crashHistory` (
  `game_id` bigint(20) NOT NULL,
  `crashAt` decimal(10,2) DEFAULT NULL,
  `hash` varchar(255) DEFAULT NULL,
  `salt` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `timestamp` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`game_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `cube_games`;
CREATE TABLE `cube_games` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `bet_amount` bigint(20) NOT NULL DEFAULT 0,
  `win_amount` bigint(20) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `user_id` bigint(20) NOT NULL,
  `bet_type` varchar(50) DEFAULT NULL,
  `cube_result` int(11) DEFAULT NULL,
  `odds` decimal(10,2) DEFAULT NULL,
  `new_balance` decimal(18,2) DEFAULT NULL,
  `salt` varchar(255) DEFAULT NULL,
  `hash` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `deposits`;
CREATE TABLE `deposits` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `amount` bigint(20) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `history_x50`;
CREATE TABLE `history_x50` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `coeff` decimal(10,2) DEFAULT NULL,
  `hash` varchar(255) DEFAULT NULL,
  `salt` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `login_attempts`;
CREATE TABLE `login_attempts` (
  `ip` varchar(45) NOT NULL,
  `attempts` int(11) NOT NULL DEFAULT 0,
  `last_attempt` datetime NOT NULL,
  PRIMARY KEY (`ip`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `minesBets`;
CREATE TABLE `minesBets` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `bet` decimal(18,2) NOT NULL DEFAULT 0.00,
  `steps` int(11) NOT NULL DEFAULT 0,
  `mines` int(11) NOT NULL DEFAULT 0,
  `current_coeff` decimal(10,2) NOT NULL DEFAULT 1.00,
  `next_coeff` decimal(10,2) NOT NULL DEFAULT 1.00,
  `currentAmount` decimal(18,2) NOT NULL DEFAULT 0.00,
  `tiles` text DEFAULT '[]',
  `status` tinyint(4) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `result` decimal(18,2) DEFAULT 0.00,
  `lose_tiles` text DEFAULT NULL,
  `hash` varchar(255) DEFAULT NULL,
  `salt` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_status` (`user_id`,`status`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `online` tinyint(4) DEFAULT 1,
  `cp_login` varchar(100) DEFAULT NULL,
  `cp_password` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `x50` decimal(10,2) DEFAULT 0.00,
  `tower` decimal(10,2) DEFAULT 0.00,
  `dice` decimal(10,2) DEFAULT 0.00,
  `roulette` decimal(10,2) DEFAULT 0.00,
  `crash` decimal(10,2) DEFAULT 0.00,
  `mines` decimal(10,2) DEFAULT 0.00,
  `cube` int(11) DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `settings` (`id`, `online`, `cp_login`, `cp_password`, `created_at`, `updated_at`, `x50`, `tower`, `dice`, `roulette`, `crash`, `mines`, `cube`) VALUES
(1,	1,	'admin',	'ac0e2b144b4d2a774a14d54dd00d6197',	'2025-09-17 18:33:59',	'2025-09-18 14:31:00',	1.00,	1.00,	1.00,	1.00,	1.00,	1.00,	1);

DROP TABLE IF EXISTS `towerBets`;
CREATE TABLE `towerBets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `game_id` int(11) DEFAULT NULL,
  `tile` int(11) DEFAULT NULL,
  `result` varchar(10) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_game_id` (`game_id`),
  KEY `idx_tower_bets_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `towerGames`;
CREATE TABLE `towerGames` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `bet` decimal(10,2) DEFAULT NULL,
  `mines` int(11) DEFAULT NULL,
  `layout_seed` int(11) DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `current_pos` int(11) DEFAULT NULL,
  `current_amount` decimal(10,2) DEFAULT NULL,
  `tiles` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_tower_games_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `user_id` bigint(20) NOT NULL,
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `avatar` varchar(255) DEFAULT '',
  `name` varchar(255) DEFAULT '',
  `balance` decimal(18,2) DEFAULT 0.00,
  `deposit` decimal(18,2) DEFAULT 0.00,
  `ref_earned` decimal(18,2) DEFAULT 0.00,
  `ref_available` decimal(18,2) DEFAULT 0.00,
  `ref_by` bigint(20) DEFAULT 0,
  `token` varchar(64) DEFAULT '',
  `launched_mini_app` tinyint(4) DEFAULT 0,
  `refs` int(11) DEFAULT 0,
  `wager` decimal(18,2) DEFAULT 0.00,
  `role` tinyint(4) DEFAULT 0,
  `ban` tinyint(4) DEFAULT 0,
  `wban` tinyint(4) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `withdrawals`;
CREATE TABLE `withdrawals` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `amount` bigint(20) NOT NULL DEFAULT 0,
  `status` tinyint(4) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


DROP TABLE IF EXISTS `x50_bets`;
CREATE TABLE `x50_bets` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `bet` bigint(20) NOT NULL DEFAULT 0,
  `result` bigint(20) NOT NULL DEFAULT 0,
  `coeff` int(11) NOT NULL DEFAULT 2,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_user_created` (`user_id`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 2025-09-19 16:32:53
