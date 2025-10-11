-- This script converts MySQL schema to PostgreSQL-compatible SQL

-- Replace AUTO_INCREMENT with SERIAL
-- Replace MySQL-specific data types with PostgreSQL equivalents
-- Replace backticks (`) with double quotes (")
-- Replace ENGINE=InnoDB with nothing (PostgreSQL does not use ENGINE)

-- Example Conversion:
-- MySQL: CREATE TABLE `users` (
-- PostgreSQL: CREATE TABLE "users" (

-- MySQL: `id` INT AUTO_INCREMENT PRIMARY KEY,
-- PostgreSQL: "id" SERIAL PRIMARY KEY,

-- MySQL: `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
-- PostgreSQL: "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

-- MySQL: `is_active` TINYINT(1) DEFAULT 1,
-- PostgreSQL: "is_active" BOOLEAN DEFAULT TRUE,

-- MySQL: `description` TEXT,
-- PostgreSQL: "description" TEXT,

-- MySQL: `price` DECIMAL(10,2),
-- PostgreSQL: "price" NUMERIC(10,2),

-- MySQL: FOREIGN KEY (`user_id`) REFERENCES `users`(`id`),
-- PostgreSQL: FOREIGN KEY ("user_id") REFERENCES "users"("id"),

-- MySQL: INDEX `idx_name` (`name`),
-- PostgreSQL: CREATE INDEX "idx_name" ON "table_name" ("name");

-- MySQL: UNIQUE KEY `unique_email` (`email`),
-- PostgreSQL: CREATE UNIQUE INDEX "unique_email" ON "table_name" ("email");

-- MySQL: DROP TABLE IF EXISTS `table_name`;
-- PostgreSQL: DROP TABLE IF EXISTS "table_name";

-- MySQL: COMMENT ON TABLE `table_name` IS 'Table description';
-- PostgreSQL: COMMENT ON TABLE "table_name" IS 'Table description';

-- MySQL: COMMENT ON COLUMN `table_name`.`column_name` IS 'Column description';
-- PostgreSQL: COMMENT ON COLUMN "table_name"."column_name" IS 'Column description';

-- MySQL: SET FOREIGN_KEY_CHECKS=0;
-- PostgreSQL: SET CONSTRAINTS ALL DEFERRED;

-- MySQL: SET FOREIGN_KEY_CHECKS=1;
-- PostgreSQL: SET CONSTRAINTS ALL IMMEDIATE;