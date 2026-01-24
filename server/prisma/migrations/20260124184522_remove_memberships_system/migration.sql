/*
  Warnings:

  - You are about to drop the `membership_plans` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `memberships` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "memberships" DROP CONSTRAINT "memberships_planId_fkey";

-- DropForeignKey
ALTER TABLE "memberships" DROP CONSTRAINT "memberships_userId_fkey";

-- DropTable
DROP TABLE "membership_plans";

-- DropTable
DROP TABLE "memberships";

-- DropEnum
DROP TYPE "BillingPeriod";

-- DropEnum
DROP TYPE "MembershipPlanType";

-- DropEnum
DROP TYPE "MembershipStatus";
