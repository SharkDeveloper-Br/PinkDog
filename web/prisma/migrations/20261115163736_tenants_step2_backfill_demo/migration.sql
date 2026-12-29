-- Petshop de demonstração (clínica fictícia Pink Dog) e marcação de todos os dados existentes como dela.
INSERT INTO "Tenant" ("id", "name", "slug", "city", "status", "plan", "isDemo", "hasVet", "hasPetTaxi", "createdAt", "updatedAt")
VALUES ('demo-pinkdog', 'Pink Dog', 'pinkdog', 'São Paulo', 'ACTIVE', 'FULL', true, true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

UPDATE "User"        SET "tenantId" = 'demo-pinkdog' WHERE "tenantId" IS NULL;
UPDATE "StaffMember" SET "tenantId" = 'demo-pinkdog' WHERE "tenantId" IS NULL;
UPDATE "Client"      SET "tenantId" = 'demo-pinkdog' WHERE "tenantId" IS NULL;
UPDATE "Service"     SET "tenantId" = 'demo-pinkdog' WHERE "tenantId" IS NULL;
UPDATE "Appointment" SET "tenantId" = 'demo-pinkdog' WHERE "tenantId" IS NULL;
UPDATE "Product"     SET "tenantId" = 'demo-pinkdog' WHERE "tenantId" IS NULL;

-- O dono legado da demo passa a ter o papel de dono
UPDATE "User" SET "role" = 'OWNER' WHERE "role" = 'ADMIN';
