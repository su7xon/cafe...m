-- AlterEnum
-- This migration adds support for the BILL_ONLY ticket mode.

-- CreateEnum
CREATE TYPE "TicketMode" AS ENUM ('KDS', 'BILL_ONLY');

-- AlterTable
ALTER TABLE "branches" ADD COLUMN "ticketMode" "TicketMode" NOT NULL DEFAULT 'KDS';