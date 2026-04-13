#!/bin/bash
# PostgreSQL 自动备份脚本
# 用法：./backup-db.sh
# 配合 crontab 使用：0 2 * * * /path/to/backup-db.sh

set -euo pipefail

BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_URL="${DATABASE_URL:?ERROR: DATABASE_URL 环境变量未设置}"
KEEP_DAYS=30

mkdir -p "$BACKUP_DIR"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] 开始备份数据库..."

pg_dump "$DB_URL" | gzip > "$BACKUP_DIR/openclaw_store_$DATE.sql.gz"

# 检查备份是否成功
if [ $? -eq 0 ]; then
  BACKUP_SIZE=$(du -h "$BACKUP_DIR/openclaw_store_$DATE.sql.gz" | cut -f1)
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] 备份完成: openclaw_store_$DATE.sql.gz ($BACKUP_SIZE)"
else
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] 备份失败！" >&2
  exit 1
fi

# 删除30天前的备份
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +"$KEEP_DAYS" -delete
echo "[$(date '+%Y-%m-%d %H:%M:%S')] 已清理 ${KEEP_DAYS} 天前的旧备份"
