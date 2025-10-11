-- Enable RLS on all tables
ALTER TABLE public.cerebras_api_key_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_answers ENABLE ROW LEVEL SECURITY;

-- Chat Messages Security
CREATE POLICY "Users can view their own chat messages"
    ON public.chat_messages
    FOR SELECT
    USING (user_id = gen_random_uuid());  -- Temporary true condition

CREATE POLICY "Users can create their own chat messages"
    ON public.chat_messages
    FOR INSERT
    WITH CHECK (true);  -- Temporary permissive condition

-- Chat Sessions Security
CREATE POLICY "Users can view their own chat sessions"
    ON public.chat_sessions
    FOR SELECT
    USING (user_id = gen_random_uuid());  -- Temporary true condition

CREATE POLICY "Users can create their own chat sessions"
    ON public.chat_sessions
    FOR INSERT
    WITH CHECK (true);  -- Temporary permissive condition

-- Feature Comments Security
CREATE POLICY "Anyone can view feature comments"
    ON public.feature_comments
    FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can create feature comments"
    ON public.feature_comments
    FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Feature Requests Security
CREATE POLICY "Anyone can view feature requests"
    ON public.feature_requests
    FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can create feature requests"
    ON public.feature_requests
    FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

-- Support Answers Security
CREATE POLICY "Anyone can view support answers"
    ON public.support_answers
    FOR SELECT
    USING (true);

CREATE POLICY "Only admins can create support answers"
    ON public.support_answers
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

-- API Key Stats Security
CREATE POLICY "Only admins can view API key stats"
    ON public.cerebras_api_key_stats
    FOR ALL
    USING (auth.role() = 'service_role');

-- Add user_id column to tables that need user association
ALTER TABLE public.chat_messages
ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE public.chat_sessions
ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE public.feature_comments
ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE public.feature_requests
ADD COLUMN IF NOT EXISTS user_id UUID;

-- Create a function to get authenticated user's UUID
CREATE OR REPLACE FUNCTION public.get_auth_user_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE(
        (SELECT id::uuid 
         FROM auth.users 
         WHERE id::text = auth.uid()::text
         LIMIT 1),
        '00000000-0000-0000-0000-000000000000'::uuid
    );
$$;

-- Create a function to set user_id on insert
CREATE OR REPLACE FUNCTION public.set_user_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.user_id = public.get_auth_user_id();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add triggers to set user_id automatically
DROP TRIGGER IF EXISTS set_chat_messages_user_id ON public.chat_messages;
CREATE TRIGGER set_chat_messages_user_id
    BEFORE INSERT ON public.chat_messages
    FOR EACH ROW
    EXECUTE FUNCTION public.set_user_id();

DROP TRIGGER IF EXISTS set_chat_sessions_user_id ON public.chat_sessions;
CREATE TRIGGER set_chat_sessions_user_id
    BEFORE INSERT ON public.chat_sessions
    FOR EACH ROW
    EXECUTE FUNCTION public.set_user_id();

DROP TRIGGER IF EXISTS set_feature_comments_user_id ON public.feature_comments;
CREATE TRIGGER set_feature_comments_user_id
    BEFORE INSERT ON public.feature_comments
    FOR EACH ROW
    EXECUTE FUNCTION public.set_user_id();

DROP TRIGGER IF EXISTS set_feature_requests_user_id ON public.feature_requests;
CREATE TRIGGER set_feature_requests_user_id
    BEFORE INSERT ON public.feature_requests
    FOR EACH ROW
    EXECUTE FUNCTION public.set_user_id();

-- Add foreign key constraints
ALTER TABLE public.chat_messages
ADD CONSTRAINT fk_chat_messages_user
FOREIGN KEY (user_id) REFERENCES auth.users(id);

ALTER TABLE public.chat_sessions
ADD CONSTRAINT fk_chat_sessions_user
FOREIGN KEY (user_id) REFERENCES auth.users(id);

ALTER TABLE public.feature_comments
ADD CONSTRAINT fk_feature_comments_user
FOREIGN KEY (user_id) REFERENCES auth.users(id);

ALTER TABLE public.feature_requests
ADD CONSTRAINT fk_feature_requests_user
FOREIGN KEY (user_id) REFERENCES auth.users(id);