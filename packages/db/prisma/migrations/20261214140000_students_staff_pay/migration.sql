-- CreateTable
CREATE TABLE `class_groups` (
    `id` CHAR(36) NOT NULL,
    `tenant_id` CHAR(36) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `class_groups_tenant_id_name_key`(`tenant_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `students` (
    `id` CHAR(36) NOT NULL,
    `tenant_id` CHAR(36) NOT NULL,
    `admission_number` VARCHAR(40) NOT NULL,
    `full_name` VARCHAR(160) NOT NULL,
    `class_group_id` CHAR(36) NULL,
    `guardian_name` VARCHAR(160) NULL,
    `guardian_phone` VARCHAR(32) NULL,
    `guardian_email` VARCHAR(254) NULL,
    `date_of_birth` DATE NULL,
    `admitted_on` DATE NOT NULL,
    `status` ENUM('active', 'withdrawn', 'graduated') NOT NULL DEFAULT 'active',
    `left_on` DATE NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `students_tenant_id_status_full_name_idx`(`tenant_id`, `status`, `full_name`),
    INDEX `students_class_group_id_idx`(`class_group_id`),
    UNIQUE INDEX `students_tenant_id_admission_number_key`(`tenant_id`, `admission_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `student_fees` (
    `id` CHAR(36) NOT NULL,
    `tenant_id` CHAR(36) NOT NULL,
    `student_id` CHAR(36) NOT NULL,
    `amount_minor` BIGINT NOT NULL,
    `currency` CHAR(3) NOT NULL,
    `frequency` ENUM('monthly', 'quarterly', 'half_yearly', 'yearly', 'one_time') NOT NULL DEFAULT 'monthly',
    `effective_from` DATE NOT NULL,
    `reason` VARCHAR(300) NULL,
    `created_by` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `student_fees_tenant_id_effective_from_idx`(`tenant_id`, `effective_from`),
    UNIQUE INDEX `student_fees_student_id_effective_from_key`(`student_id`, `effective_from`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `staff_members` (
    `id` CHAR(36) NOT NULL,
    `tenant_id` CHAR(36) NOT NULL,
    `employee_number` VARCHAR(40) NOT NULL,
    `full_name` VARCHAR(160) NOT NULL,
    `designation` VARCHAR(120) NOT NULL,
    `department` VARCHAR(120) NULL,
    `email` VARCHAR(254) NULL,
    `phone` VARCHAR(32) NULL,
    `joined_on` DATE NOT NULL,
    `status` ENUM('active', 'left') NOT NULL DEFAULT 'active',
    `left_on` DATE NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `staff_members_tenant_id_status_full_name_idx`(`tenant_id`, `status`, `full_name`),
    UNIQUE INDEX `staff_members_tenant_id_employee_number_key`(`tenant_id`, `employee_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `staff_salaries` (
    `id` CHAR(36) NOT NULL,
    `tenant_id` CHAR(36) NOT NULL,
    `staff_member_id` CHAR(36) NOT NULL,
    `amount_minor` BIGINT NOT NULL,
    `currency` CHAR(3) NOT NULL,
    `frequency` ENUM('monthly', 'quarterly', 'half_yearly', 'yearly', 'one_time') NOT NULL DEFAULT 'monthly',
    `effective_from` DATE NOT NULL,
    `reason` VARCHAR(300) NULL,
    `created_by` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `staff_salaries_tenant_id_effective_from_idx`(`tenant_id`, `effective_from`),
    UNIQUE INDEX `staff_salaries_staff_member_id_effective_from_key`(`staff_member_id`, `effective_from`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `class_groups` ADD CONSTRAINT `class_groups_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_class_group_id_fkey` FOREIGN KEY (`class_group_id`) REFERENCES `class_groups`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_fees` ADD CONSTRAINT `student_fees_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_fees` ADD CONSTRAINT `student_fees_student_id_fkey` FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `staff_members` ADD CONSTRAINT `staff_members_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `staff_salaries` ADD CONSTRAINT `staff_salaries_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `staff_salaries` ADD CONSTRAINT `staff_salaries_staff_member_id_fkey` FOREIGN KEY (`staff_member_id`) REFERENCES `staff_members`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

