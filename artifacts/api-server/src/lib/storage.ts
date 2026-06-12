import { createClient } from "@supabase/supabase-js";
import { logger } from "./logger";

const BUCKET_NAME = "payment-proofs";

export async function ensureStorageBucket(): Promise<void> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    logger.warn("SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set — skipping storage init");
    return;
  }

  const supabase = createClient(url, key);

  const { data: existing, error: getError } = await supabase.storage.getBucket(BUCKET_NAME);

  if (existing) {
    logger.info({ bucket: BUCKET_NAME }, "Storage bucket already exists");
    return;
  }

  // Any error other than "bucket not found" is unexpected
  const notFound = getError?.status === 400 || getError?.message?.toLowerCase().includes("not found");
  if (getError && !notFound) {
    logger.warn({ err: getError }, "Could not check storage bucket");
    return;
  }

  const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  });

  if (createError) {
    logger.warn({ err: createError }, "Could not create storage bucket");
  } else {
    logger.info({ bucket: BUCKET_NAME }, "Storage bucket created successfully");
  }
}
