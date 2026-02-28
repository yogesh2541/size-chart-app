-- CreateTable
CREATE TABLE "SizeChart" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "table" JSONB NOT NULL,
    "conditionType" TEXT NOT NULL DEFAULT 'ALL',
    "tagValue" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SizeChart_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SizeChart_shop_idx" ON "SizeChart"("shop");

-- CreateIndex
CREATE INDEX "SizeChart_shop_conditionType_idx" ON "SizeChart"("shop", "conditionType");
