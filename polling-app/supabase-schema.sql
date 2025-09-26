-- Supabase Database Schema for Polling App
-- This file contains the SQL commands to create all necessary tables and relationships

-- Create users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create polls table
CREATE TABLE IF NOT EXISTS public.polls (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    created_by UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    allow_multiple_votes BOOLEAN DEFAULT false,
    require_authentication BOOLEAN DEFAULT false
);

-- Create poll_options table
CREATE TABLE IF NOT EXISTS public.poll_options (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    poll_id UUID REFERENCES public.polls(id) ON DELETE CASCADE NOT NULL,
    text TEXT NOT NULL,
    votes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create votes table
CREATE TABLE IF NOT EXISTS public.votes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    poll_id UUID REFERENCES public.polls(id) ON DELETE CASCADE NOT NULL,
    option_id UUID REFERENCES public.poll_options(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_polls_created_by ON public.polls(created_by);
CREATE INDEX IF NOT EXISTS idx_polls_created_at ON public.polls(created_at);
CREATE INDEX IF NOT EXISTS idx_polls_is_active ON public.polls(is_active);
CREATE INDEX IF NOT EXISTS idx_poll_options_poll_id ON public.poll_options(poll_id);
CREATE INDEX IF NOT EXISTS idx_votes_poll_id ON public.votes(poll_id);
CREATE INDEX IF NOT EXISTS idx_votes_option_id ON public.votes(option_id);
CREATE INDEX IF NOT EXISTS idx_votes_user_id ON public.votes(user_id);
CREATE INDEX IF NOT EXISTS idx_votes_ip_address ON public.votes(ip_address);

-- Create a view to get poll results with vote counts
CREATE OR REPLACE VIEW public.poll_results AS
SELECT 
    po.id as option_id,
    po.poll_id,
    po.text as option_text,
    COUNT(v.id) as vote_count
FROM public.poll_options po
LEFT JOIN public.votes v ON po.id = v.option_id
GROUP BY po.id, po.poll_id, po.text
ORDER BY po.poll_id, vote_count DESC;

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view their own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for polls table
CREATE POLICY "Anyone can view active polls" ON public.polls
    FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view their own polls" ON public.polls
    FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Authenticated users can create polls" ON public.polls
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own polls" ON public.polls
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own polls" ON public.polls
    FOR DELETE USING (auth.uid() = created_by);

-- RLS Policies for poll_options table
CREATE POLICY "Anyone can view poll options" ON public.poll_options
    FOR SELECT USING (true);

CREATE POLICY "Poll creators can add options" ON public.poll_options
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.polls 
            WHERE id = poll_id AND created_by = auth.uid()
        )
    );

CREATE POLICY "Poll creators can update options" ON public.poll_options
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.polls 
            WHERE id = poll_id AND created_by = auth.uid()
        )
    );

CREATE POLICY "Poll creators can delete options" ON public.poll_options
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.polls 
            WHERE id = poll_id AND created_by = auth.uid()
        )
    );

-- RLS Policies for votes table
CREATE POLICY "Anyone can view votes" ON public.votes
    FOR SELECT USING (true);

CREATE POLICY "Anyone can create votes" ON public.votes
    FOR INSERT WITH CHECK (true);

-- Create function to prevent duplicate votes from same user/IP on same poll
CREATE OR REPLACE FUNCTION check_duplicate_vote()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if user has already voted on this poll
    IF NEW.user_id IS NOT NULL THEN
        IF EXISTS (
            SELECT 1 FROM public.votes 
            WHERE poll_id = NEW.poll_id 
            AND user_id = NEW.user_id
        ) THEN
            RAISE EXCEPTION 'User has already voted on this poll';
        END IF;
    END IF;
    
    -- Check if IP has already voted on this poll (if no user_id)
    IF NEW.user_id IS NULL AND NEW.ip_address IS NOT NULL THEN
        IF EXISTS (
            SELECT 1 FROM public.votes 
            WHERE poll_id = NEW.poll_id 
            AND ip_address = NEW.ip_address
        ) THEN
            RAISE EXCEPTION 'IP address has already voted on this poll';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to prevent duplicate votes
CREATE TRIGGER prevent_duplicate_votes
    BEFORE INSERT ON public.votes
    FOR EACH ROW
    EXECUTE FUNCTION check_duplicate_vote();

-- Create function to update poll option vote count
CREATE OR REPLACE FUNCTION update_vote_count()
RETURNS TRIGGER AS $$
BEGIN
    -- Update vote count when vote is inserted
    IF TG_OP = 'INSERT' THEN
        UPDATE public.poll_options 
        SET votes = votes + 1 
        WHERE id = NEW.option_id;
        RETURN NEW;
    END IF;
    
    -- Update vote count when vote is deleted
    IF TG_OP = 'DELETE' THEN
        UPDATE public.poll_options 
        SET votes = votes - 1 
        WHERE id = OLD.option_id;
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update vote counts
CREATE TRIGGER update_vote_counts
    AFTER INSERT OR DELETE ON public.votes
    FOR EACH ROW
    EXECUTE FUNCTION update_vote_count();

-- Create function to get poll with options and vote counts
CREATE OR REPLACE FUNCTION get_poll_with_results(poll_uuid UUID)
RETURNS TABLE (
    poll_id UUID,
    title TEXT,
    description TEXT,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN,
    allow_multiple_votes BOOLEAN,
    require_authentication BOOLEAN,
    options JSON
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.title,
        p.description,
        p.created_by,
        p.created_at,
        p.expires_at,
        p.is_active,
        p.allow_multiple_votes,
        p.require_authentication,
        COALESCE(
            json_agg(
                json_build_object(
                    'id', po.id,
                    'text', po.text,
                    'votes', COALESCE(vote_counts.vote_count, 0)
                ) ORDER BY po.created_at
            ) FILTER (WHERE po.id IS NOT NULL),
            '[]'::json
        ) as options
    FROM public.polls p
    LEFT JOIN public.poll_options po ON p.id = po.poll_id
    LEFT JOIN (
        SELECT 
            option_id,
            COUNT(*) as vote_count
        FROM public.poll_options
        GROUP BY option_id
    ) vote_counts ON po.id = vote_counts.option_id
    WHERE p.id = poll_uuid
    GROUP BY p.id, p.title, p.description, p.created_by, p.created_at, p.expires_at, p.is_active, p.allow_multiple_votes, p.require_authentication;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Create a function to handle user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create user profile
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
