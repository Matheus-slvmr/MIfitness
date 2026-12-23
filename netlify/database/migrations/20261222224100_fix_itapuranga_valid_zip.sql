UPDATE store_settings
SET origin_zip = '76680970', updated_at = NOW()
WHERE id = 1 AND origin_zip IN ('74000000', '76680000');
