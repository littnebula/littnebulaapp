/*
  Warnings:

  - The values [NOCOMMENTS,NOCOLLECTIONS,NOCLOUDS] on the enum `UserPrivileges` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UserPrivileges_new" AS ENUM ('FULL', 'VIEWONLY', 'BANNED');
ALTER TABLE "public"."User" ALTER COLUMN "privilege" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "privilege" TYPE "UserPrivileges_new" USING ("privilege"::text::"UserPrivileges_new");
ALTER TABLE "User" ALTER COLUMN "previousPrivilege" TYPE "UserPrivileges_new" USING ("previousPrivilege"::text::"UserPrivileges_new");
ALTER TYPE "UserPrivileges" RENAME TO "UserPrivileges_old";
ALTER TYPE "UserPrivileges_new" RENAME TO "UserPrivileges";
DROP TYPE "public"."UserPrivileges_old";
ALTER TABLE "User" ALTER COLUMN "privilege" SET DEFAULT 'FULL';
COMMIT;
