
-- Fix the permissions for the support_tickets table

-- First, create a proper RLS policy that doesn't require access to the users table
DROP POLICY IF EXISTS "Admins can manage all tickets" ON public.support_tickets;
CREATE POLICY "Admins can manage all tickets" 
  ON public.support_tickets 
  USING (
    (auth.jwt() ->> 'email') = 'consultoriaviso@gmail.com' OR 
    (auth.jwt() ->> 'email') = 'dr.fernandoviso@gmail.com' OR
    (auth.jwt() ->> 'role') IN ('master', 'admin')
  );

-- Create proper policy for users without referencing the users table
DROP POLICY IF EXISTS "Users can view their own tickets" ON public.support_tickets;
CREATE POLICY "Users can view their own tickets" 
  ON public.support_tickets 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy for users to insert their own tickets without referencing users table
DROP POLICY IF EXISTS "Users can insert their own tickets" ON public.support_tickets;
CREATE POLICY "Users can insert their own tickets" 
  ON public.support_tickets 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy for users to update their own tickets without referencing users table
DROP POLICY IF EXISTS "Users can update their own tickets" ON public.support_tickets;
CREATE POLICY "Users can update their own tickets" 
  ON public.support_tickets 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create function to get tickets for admin dashboard without requiring users table access
CREATE OR REPLACE FUNCTION public.get_all_support_tickets()
RETURNS SETOF public.support_tickets AS $$
BEGIN
  IF auth.jwt() ->> 'role' IN ('master', 'admin') OR 
     auth.jwt() ->> 'email' IN ('consultoriaviso@gmail.com', 'dr.fernandoviso@gmail.com') THEN
    RETURN QUERY SELECT * FROM public.support_tickets ORDER BY created_at DESC;
  ELSE
    RETURN QUERY SELECT * FROM public.support_tickets WHERE user_id = auth.uid() ORDER BY created_at DESC;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update ticket status for admins
CREATE OR REPLACE FUNCTION public.update_ticket_status(ticket_id UUID, new_status TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  IF auth.jwt() ->> 'role' IN ('master', 'admin') OR 
     auth.jwt() ->> 'email' IN ('consultoriaviso@gmail.com', 'dr.fernandoviso@gmail.com') THEN
    
    UPDATE public.support_tickets 
    SET 
      status = new_status,
      updated_at = now(),
      last_response_at = CASE WHEN new_status = 'Em andamento' THEN now() ELSE last_response_at END
    WHERE id = ticket_id;
    
    RETURN TRUE;
  ELSE
    RETURN FALSE;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
