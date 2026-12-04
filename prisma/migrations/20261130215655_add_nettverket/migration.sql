-- CreateTable
CREATE TABLE "NettverkOkt" (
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

    CONSTRAINT "NettverkOkt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NettverkSpiller" (
    "id" TEXT NOT NULL,
    "oktId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "navn" TEXT NOT NULL,
    "rolle" TEXT,
    "sistSett" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NettverkSpiller_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NettverkBase" (
    "id" TEXT NOT NULL,
    "classProfileId" TEXT NOT NULL,
    "tilstand" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NettverkBase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NettverkOkt_kode_key" ON "NettverkOkt"("kode");

-- CreateIndex
CREATE INDEX "NettverkOkt_userId_idx" ON "NettverkOkt"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NettverkSpiller_token_key" ON "NettverkSpiller"("token");

-- CreateIndex
CREATE INDEX "NettverkSpiller_oktId_idx" ON "NettverkSpiller"("oktId");

-- CreateIndex
CREATE UNIQUE INDEX "NettverkBase_classProfileId_key" ON "NettverkBase"("classProfileId");

-- AddForeignKey
ALTER TABLE "NettverkOkt" ADD CONSTRAINT "NettverkOkt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NettverkSpiller" ADD CONSTRAINT "NettverkSpiller_oktId_fkey" FOREIGN KEY ("oktId") REFERENCES "NettverkOkt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NettverkBase" ADD CONSTRAINT "NettverkBase_classProfileId_fkey" FOREIGN KEY ("classProfileId") REFERENCES "ClassProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
