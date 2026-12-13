-- CreateTable
CREATE TABLE "SamfunnOkt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "sakId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'lobby',
    "classProfileId" TEXT,
    "state" JSONB NOT NULL DEFAULT '{}',
    "versjon" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SamfunnOkt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SamfunnSpiller" (
    "id" TEXT NOT NULL,
    "oktId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "navn" TEXT NOT NULL,
    "delegasjon" TEXT,
    "sistSett" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SamfunnSpiller_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SamfunnBase" (
    "id" TEXT NOT NULL,
    "classProfileId" TEXT NOT NULL,
    "tilstand" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SamfunnBase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SamfunnOkt_kode_key" ON "SamfunnOkt"("kode");

-- CreateIndex
CREATE INDEX "SamfunnOkt_userId_idx" ON "SamfunnOkt"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SamfunnSpiller_token_key" ON "SamfunnSpiller"("token");

-- CreateIndex
CREATE INDEX "SamfunnSpiller_oktId_idx" ON "SamfunnSpiller"("oktId");

-- CreateIndex
CREATE UNIQUE INDEX "SamfunnBase_classProfileId_key" ON "SamfunnBase"("classProfileId");

-- AddForeignKey
ALTER TABLE "SamfunnOkt" ADD CONSTRAINT "SamfunnOkt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SamfunnSpiller" ADD CONSTRAINT "SamfunnSpiller_oktId_fkey" FOREIGN KEY ("oktId") REFERENCES "SamfunnOkt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SamfunnBase" ADD CONSTRAINT "SamfunnBase_classProfileId_fkey" FOREIGN KEY ("classProfileId") REFERENCES "ClassProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
