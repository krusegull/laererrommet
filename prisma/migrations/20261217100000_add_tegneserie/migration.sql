-- CreateTable
CREATE TABLE "TegneserieOppdrag" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "tittel" TEXT NOT NULL,
    "kompetansemaal" TEXT,
    "classProfileId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TegneserieOppdrag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TegneserieProsjekt" (
    "id" TEXT NOT NULL,
    "oppdragId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "navn" TEXT NOT NULL,
    "boktittel" TEXT,
    "scene" TEXT,
    "ruter" JSONB NOT NULL DEFAULT '[]',
    "innlevert" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TegneserieProsjekt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TegneserieOppdrag_kode_key" ON "TegneserieOppdrag"("kode");

-- CreateIndex
CREATE INDEX "TegneserieOppdrag_userId_idx" ON "TegneserieOppdrag"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TegneserieProsjekt_token_key" ON "TegneserieProsjekt"("token");

-- CreateIndex
CREATE INDEX "TegneserieProsjekt_oppdragId_idx" ON "TegneserieProsjekt"("oppdragId");

-- AddForeignKey
ALTER TABLE "TegneserieOppdrag" ADD CONSTRAINT "TegneserieOppdrag_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TegneserieProsjekt" ADD CONSTRAINT "TegneserieProsjekt_oppdragId_fkey" FOREIGN KEY ("oppdragId") REFERENCES "TegneserieOppdrag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
