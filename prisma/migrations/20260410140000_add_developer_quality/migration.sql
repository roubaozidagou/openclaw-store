-- CreateEnum
CREATE TYPE "DeveloperTier" AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'PLATINUM');

-- AlterTable: developers 添加新字段
ALTER TABLE "developers" ADD COLUMN "contact_email" TEXT;
ALTER TABLE "developers" ADD COLUMN "reject_reason" TEXT;
ALTER TABLE "developers" ADD COLUMN "reviewed_at" TIMESTAMP(3);
ALTER TABLE "developers" ADD COLUMN "reviewed_by" TEXT;
ALTER TABLE "developers" ADD COLUMN "tier" "DeveloperTier" NOT NULL DEFAULT 'BRONZE';
ALTER TABLE "developers" ADD COLUMN "avg_rating" DECIMAL(65,30) NOT NULL DEFAULT 0;
ALTER TABLE "developers" ADD COLUMN "rating_count" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "developers" ADD COLUMN "total_sales" INTEGER NOT NULL DEFAULT 0;

-- AlterTable: products 添加评分字段
ALTER TABLE "products" ADD COLUMN "avg_rating" DECIMAL(65,30) NOT NULL DEFAULT 0;
ALTER TABLE "products" ADD COLUMN "rating_count" INTEGER NOT NULL DEFAULT 0;

-- CreateTable: reviews
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: 每个用户对每个产品只能评价一次
CREATE UNIQUE INDEX "reviews_user_id_product_id_key" ON "reviews"("user_id", "product_id");

-- CreateIndex: 产品评价查询
CREATE INDEX "reviews_product_id_created_at_idx" ON "reviews"("product_id", "created_at");

-- AddForeignKey: reviews -> users
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey: reviews -> products
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
