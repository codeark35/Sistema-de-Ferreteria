/*
  Warnings:

  - The primary key for the `memberships` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `created_at` on the `memberships` table. All the data in the column will be lost.
  - You are about to drop the column `default_duration_days` on the `memberships` table. All the data in the column will be lost.
  - You are about to drop the column `features` on the `memberships` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `memberships` table. All the data in the column will be lost.
  - You are about to drop the column `product_limit` on the `memberships` table. All the data in the column will be lost.
  - The `id` column on the `memberships` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `user_subscriptions` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `planId` to the `memberships` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `memberships` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `memberships` table without a default value. This is not possible if the table is not empty.
  - Made the column `price` on table `memberships` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "MembershipStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'SUSPENDED', 'PENDING', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MembershipPlanType" AS ENUM ('BASIC', 'PREMIUM', 'ENTERPRISE', 'CUSTOM');

-- CreateEnum
CREATE TYPE "BillingPeriod" AS ENUM ('MONTHLY', 'QUARTERLY', 'YEARLY', 'LIFETIME');

-- DropForeignKey
ALTER TABLE "user_subscriptions" DROP CONSTRAINT "user_subscriptions_membership_id_fkey";

-- DropForeignKey
ALTER TABLE "user_subscriptions" DROP CONSTRAINT "user_subscriptions_user_id_fkey";

-- DropIndex
DROP INDEX "memberships_name_key";

-- AlterTable
ALTER TABLE "memberships" DROP CONSTRAINT "memberships_pkey",
DROP COLUMN "created_at",
DROP COLUMN "default_duration_days",
DROP COLUMN "features",
DROP COLUMN "name",
DROP COLUMN "product_limit",
ADD COLUMN     "adminNotes" TEXT,
ADD COLUMN     "autoRenew" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "discount" DECIMAL(5,2),
ADD COLUMN     "expirationDate" TIMESTAMP(3),
ADD COLUMN     "paymentId" VARCHAR(100),
ADD COLUMN     "planId" INTEGER NOT NULL,
ADD COLUMN     "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "status" "MembershipStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ALTER COLUMN "price" SET NOT NULL,
ADD CONSTRAINT "memberships_pkey" PRIMARY KEY ("id");

-- DropTable
DROP TABLE "user_subscriptions";

-- DropEnum
DROP TYPE "SubscriptionStatus";

-- CreateTable
CREATE TABLE "membership_plans" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "type" "MembershipPlanType" NOT NULL DEFAULT 'BASIC',
    "price" DECIMAL(10,2) NOT NULL,
    "billingPeriod" "BillingPeriod" NOT NULL DEFAULT 'MONTHLY',
    "durationDays" INTEGER NOT NULL DEFAULT 30,
    "maxUsers" INTEGER,
    "maxProducts" INTEGER,
    "maxMonthlySales" INTEGER,
    "hasAdvancedReports" BOOLEAN NOT NULL DEFAULT false,
    "hasPrioritySupport" BOOLEAN NOT NULL DEFAULT false,
    "hasApiAccess" BOOLEAN NOT NULL DEFAULT false,
    "hasMultiStore" BOOLEAN NOT NULL DEFAULT false,
    "customFeatures" JSONB,
    "annualDiscount" DECIMAL(5,2),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "color" VARCHAR(7),
    "icon" VARCHAR(50),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "membership_plans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "membership_plans_name_key" ON "membership_plans"("name");

-- CreateIndex
CREATE INDEX "memberships_userId_status_idx" ON "memberships"("userId", "status");

-- CreateIndex
CREATE INDEX "memberships_status_expirationDate_idx" ON "memberships"("status", "expirationDate");

-- CreateIndex
CREATE INDEX "memberships_planId_idx" ON "memberships"("planId");

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_planId_fkey" FOREIGN KEY ("planId") REFERENCES "membership_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
