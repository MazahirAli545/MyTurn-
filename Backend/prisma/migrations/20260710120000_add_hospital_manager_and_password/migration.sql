-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'hospital_manager' BEFORE 'admin';

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "password_hash" VARCHAR(255),
ADD COLUMN     "must_change_password" BOOLEAN NOT NULL DEFAULT false;
