-- Update RLS policies for public access (no authentication)
DROP POLICY IF EXISTS "Users can view their own analyses" ON public.mop_analyses;
DROP POLICY IF EXISTS "Users can create their own analyses" ON public.mop_analyses;
DROP POLICY IF EXISTS "Users can delete their own analyses" ON public.mop_analyses;

-- Create new public policies
CREATE POLICY "Anyone can view analyses"
ON public.mop_analyses
FOR SELECT
USING (true);

CREATE POLICY "Anyone can create analyses"
ON public.mop_analyses
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can delete analyses"
ON public.mop_analyses
FOR DELETE
USING (true);