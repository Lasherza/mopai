-- Add title column to mop_analyses table
ALTER TABLE public.mop_analyses 
ADD COLUMN title TEXT;

-- Make user_id nullable since authentication was removed
ALTER TABLE public.mop_analyses 
ALTER COLUMN user_id DROP NOT NULL;