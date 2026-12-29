-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Lead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "business" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "phoneKey" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "source" TEXT NOT NULL DEFAULT 'INBOUND',
    "placeId" TEXT,
    "neighborhood" TEXT,
    "address" TEXT,
    "website" TEXT,
    "instagram" TEXT,
    "mapsUrl" TEXT,
    "rating" REAL,
    "reviews" INTEGER,
    "hasPetTaxi" BOOLEAN,
    "score" INTEGER,
    "pitch" TEXT,
    "notes" TEXT,
    "lastContactAt" DATETIME,
    "nextFollowUpAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Lead" ("business", "city", "createdAt", "id", "name", "status", "whatsapp") SELECT "business", "city", "createdAt", "id", "name", "status", "whatsapp" FROM "Lead";
DROP TABLE "Lead";
ALTER TABLE "new_Lead" RENAME TO "Lead";
CREATE UNIQUE INDEX "Lead_placeId_key" ON "Lead"("placeId");
CREATE INDEX "Lead_phoneKey_idx" ON "Lead"("phoneKey");
CREATE INDEX "Lead_status_idx" ON "Lead"("status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
