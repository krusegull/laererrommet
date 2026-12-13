-- CreateTable
CREATE TABLE "RetorikkOkt" (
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

    CONSTRAINT "RetorikkOkt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RetorikkSpiller" (
    "id" TEXT NOT NULL,
    "oktId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "navn" TEXT NOT NULL,
    "lag" TEXT,
    "sistSett" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RetorikkSpiller_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RetorikkBase" (
    "id" TEXT NOT NULL,
    "classProfileId" TEXT NOT NULL,
    "tilstand" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RetorikkBase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RetorikkOkt_kode_key" ON "RetorikkOkt"("kode");

-- CreateIndex
CREATE INDEX "RetorikkOkt_userId_idx" ON "RetorikkOkt"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "RetorikkSpiller_token_key" ON "RetorikkSpiller"("token");

-- CreateIndex
CREATE INDEX "RetorikkSpiller_oktId_idx" ON "RetorikkSpiller"("oktId");

-- CreateIndex
CREATE UNIQUE INDEX "RetorikkBase_classProfileId_key" ON "RetorikkBase"("classProfileId");

-- AddForeignKey
ALTER TABLE "RetorikkOkt" ADD CONSTRAINT "RetorikkOkt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RetorikkSpiller" ADD CONSTRAINT "RetorikkSpiller_oktId_fkey" FOREIGN KEY ("oktId") REFERENCES "RetorikkOkt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RetorikkBase" ADD CONSTRAINT "RetorikkBase_classProfileId_fkey" FOREIGN KEY ("classProfileId") REFERENCES "ClassProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
