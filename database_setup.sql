-- ====== НАСТРОЙКА БАЗЫ ДАННЫХ ДЛЯ ИГР ======


-- Таблица для игр Tower
CREATE TABLE IF NOT EXISTS towerGames (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    bet DECIMAL(10,2),
    mines INT,
    tiles JSON,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);

-- Таблица для ставок Tower
CREATE TABLE IF NOT EXISTS towerBets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    game_id INT,
    tile INT,
    result VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_game_id (game_id)
);


-- Обновление таблицы settings (добавление колонок для игр)
ALTER TABLE settings 
ADD COLUMN IF NOT EXISTS tower TINYINT(1) DEFAULT 1,
ADD COLUMN IF NOT EXISTS dice TINYINT(1) DEFAULT 1,
ADD COLUMN IF NOT EXISTS roulette TINYINT(1) DEFAULT 1,
ADD COLUMN IF NOT EXISTS mines TINYINT(1) DEFAULT 1,
ADD COLUMN IF NOT EXISTS x50 TINYINT(1) DEFAULT 1,
ADD COLUMN IF NOT EXISTS cube TINYINT(1) DEFAULT 1;

-- Обновление таблицы minesBets (добавление недостающих колонок)
ALTER TABLE minesBets 
ADD COLUMN IF NOT EXISTS lose_tiles JSON,
ADD COLUMN IF NOT EXISTS hash VARCHAR(255),
ADD COLUMN IF NOT EXISTS salt VARCHAR(255),
ADD COLUMN IF NOT EXISTS result VARCHAR(10);

-- Обновление таблицы cube_games (добавление недостающих колонок)
ALTER TABLE cube_games 
ADD COLUMN IF NOT EXISTS user_id INT,
ADD COLUMN IF NOT EXISTS bet_type VARCHAR(20),
ADD COLUMN IF NOT EXISTS cube_result INT,
ADD COLUMN IF NOT EXISTS odds DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS new_balance DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS salt VARCHAR(255),
ADD COLUMN IF NOT EXISTS hash VARCHAR(255);

-- Обновление таблицы x50_bets (исправление структуры)
ALTER TABLE x50_bets 
ADD COLUMN IF NOT EXISTS result VARCHAR(10);

-- Создание индексов для оптимизации
CREATE INDEX IF NOT EXISTS idx_tower_games_user_id ON towerGames(user_id);
CREATE INDEX IF NOT EXISTS idx_tower_bets_user_id ON towerBets(user_id);

-- Вставка начальных данных в settings (если таблица пустая)
INSERT IGNORE INTO settings (id, online, tower, dice, roulette, mines, x50, cube) 
VALUES (1, 1, 1, 1, 1, 1, 1, 1);

-- ====== КОММЕНТАРИИ ======
-- 
-- 4. towerGames - игры Tower
-- 5. towerBets - ставки в Tower
-- 6. Обновлены существующие таблицы для совместимости
-- 7. Добавлены индексы для оптимизации запросов
--
-- Для применения выполните:
-- mysql -u username -p database_name < database_setup.sql
