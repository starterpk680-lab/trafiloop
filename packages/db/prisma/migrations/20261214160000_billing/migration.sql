-- AlterTable
ALTER TABLE `invoices` ADD COLUMN `interval` ENUM('monthly', 'yearly') NULL,
    ADD COLUMN `open_key` VARCHAR(120) NULL,
    ADD COLUMN `plan_id` CHAR(36) NULL;

-- AlterTable
ALTER TABLE `payments` ADD COLUMN `confirmed_by_id` CHAR(36) NULL,
    ADD COLUMN `reference` VARCHAR(120) NULL;

-- CreateTable
CREATE TABLE `number_sequences` (
    `name` VARCHAR(40) NOT NULL,
    `value` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `invoices_open_key_key` ON `invoices`(`open_key`);

-- AddForeignKey
ALTER TABLE `invoices` ADD CONSTRAINT `invoices_plan_id_fkey` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

