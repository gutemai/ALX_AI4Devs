# Database Setup for Polling App

This document explains how to set up the database schema for the Polling App in Supabase.

## Prerequisites

1. A Supabase project created at [supabase.com](https://supabase.com)
2. Access to your Supabase project dashboard

## Setup Instructions

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization and enter project details
4. Wait for the project to be created

### 2. Get Project Credentials

1. In your project dashboard, go to Settings → API
2. Copy the following values:
   - Project URL (`NEXT_PUBLIC_SUPABASE_URL`)
   - Anon/public key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - Service role key (`SUPABASE_SERVICE_ROLE_KEY`)

### 3. Set Environment Variables

Create a `.env.local` file in your project root with:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Run Database Schema

1. Go to your Supabase dashboard → SQL Editor
2. Copy the contents of `supabase-schema.sql`
3. Paste and run the SQL commands

Alternatively, you can run the schema file directly:

```bash
# Using Supabase CLI (if installed)
supabase db push

# Or copy-paste the SQL content into the Supabase SQL Editor
```

### 5. Verify Setup

After running the schema, you should see:

- ✅ `users` table
- ✅ `polls` table  
- ✅ `poll_options` table
- ✅ `votes` table
- ✅ All indexes and views
- ✅ Row Level Security (RLS) policies
- ✅ Functions and triggers

## Schema Overview

### Tables

- **`users`**: Extends Supabase auth with additional user profile data
- **`polls`**: Stores poll information (title, description, settings)
- **`poll_options`**: Stores the voting options for each poll
- **`votes`**: Records individual votes with user/IP tracking

### Key Features

- **Row Level Security**: Ensures users can only access their own data
- **Automatic vote counting**: Triggers update vote counts in real-time
- **Duplicate vote prevention**: Prevents users/IPs from voting multiple times
- **Flexible voting**: Supports both authenticated and anonymous voting
- **Poll expiration**: Optional expiration dates for polls
- **Multiple vote settings**: Configurable voting behavior per poll

### Views and Functions

- **`poll_results`**: View for getting poll results with vote counts
- **`get_poll_with_results()`**: Function to get complete poll data
- **`check_duplicate_vote()`**: Prevents duplicate voting
- **`update_vote_count()`**: Automatically updates vote counts

## Testing the Setup

After setup, you can test the database by:

1. Creating a test user through Supabase Auth
2. Inserting test data using the SQL Editor
3. Verifying RLS policies work correctly

## Troubleshooting

### Common Issues

1. **RLS errors**: Ensure RLS is enabled and policies are created
2. **Permission denied**: Check that the service role key has proper permissions
3. **Function errors**: Verify all functions were created successfully

### Reset Database

If you need to start over:

```sql
-- Drop all tables (WARNING: This will delete all data)
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;

-- Then re-run the schema file
```

## Next Steps

After setting up the database:

1. Update your environment variables
2. Test the connection in your Next.js app
3. Start building your polling features!

## Support

If you encounter issues:
1. Check the Supabase documentation
2. Verify your environment variables
3. Check the Supabase logs for errors
