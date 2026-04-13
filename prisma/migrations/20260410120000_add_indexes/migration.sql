-- CreateIndex: 用户订单查询
CREATE INDEX IF NOT EXISTS "orders_userId_status_idx" ON "orders"("user_id", "status");

-- CreateIndex: 产品订单关联
CREATE INDEX IF NOT EXISTS "orders_productId_idx" ON "orders"("product_id");

-- CreateIndex: 订单状态筛选
CREATE INDEX IF NOT EXISTS "orders_status_createdAt_idx" ON "orders"("status", "created_at");

-- CreateIndex: 开发者产品查询
CREATE INDEX IF NOT EXISTS "products_developerId_idx" ON "products"("developer_id");

-- CreateIndex: 产品列表筛选
CREATE INDEX IF NOT EXISTS "products_status_createdAt_idx" ON "products"("status", "created_at");

-- CreateIndex: 开发者分成查询
CREATE INDEX IF NOT EXISTS "commissions_developerId_status_idx" ON "commissions"("developer_id", "status");

-- CreateIndex: 开发者提现查询
CREATE INDEX IF NOT EXISTS "payouts_developerId_status_idx" ON "payouts"("developer_id", "status");

-- CreateIndex: 订单下载记录
CREATE INDEX IF NOT EXISTS "download_records_orderId_idx" ON "download_records"("order_id");
