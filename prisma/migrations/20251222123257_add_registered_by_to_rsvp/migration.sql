-- AlterTable
ALTER TABLE "Rsvp" ADD COLUMN     "registeredBy" TEXT;

-- AddForeignKey
ALTER TABLE "Rsvp" ADD CONSTRAINT "Rsvp_registeredBy_fkey" FOREIGN KEY ("registeredBy") REFERENCES "Rsvp"("id") ON DELETE SET NULL ON UPDATE CASCADE;
