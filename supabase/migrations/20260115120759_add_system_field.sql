-- Add system column to mop_analyses table (if it doesn't exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_schema = 'public'
                   AND table_name = 'mop_analyses'
                   AND column_name = 'system') THEN
        ALTER TABLE public.mop_analyses ADD COLUMN system TEXT;
    END IF;
END $$;