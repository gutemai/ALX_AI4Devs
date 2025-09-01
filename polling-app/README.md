# Polling App

A modern web application for creating, sharing, and voting on polls. Built with Next.js, TypeScript, Supabase, and Tailwind CSS.

## Features

- **User Authentication**: Secure sign-up and sign-in with Supabase Auth
- **Poll Creation**: Build polls with multiple options, descriptions, and expiration dates
- **Poll Sharing**: Share polls via unique links and QR codes
- **Real-time Voting**: Vote on polls and see results update in real-time
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Dashboard**: Manage your polls and view analytics

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database & Auth**: Supabase
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Forms**: React Hook Form with Zod validation
- **QR Codes**: qrcode.react

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd polling-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

4. Set up Supabase:
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Settings > API to get your project URL and keys
   - Create the following tables in your Supabase database:

```sql
-- Users table (handled by Supabase Auth)
-- This is automatically created when you enable Auth

-- Polls table
CREATE TABLE polls (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  created_by TEXT NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true
);

-- Poll options table
CREATE TABLE poll_options (
  id TEXT PRIMARY KEY,
  poll_id TEXT NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  votes INTEGER DEFAULT 0
);

-- Votes table
CREATE TABLE votes (
  id TEXT PRIMARY KEY,
  poll_id TEXT NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_id TEXT NOT NULL REFERENCES poll_options(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address TEXT
);

-- Row Level Security policies
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Polls policies
CREATE POLICY "Users can view all polls" ON polls FOR SELECT USING (true);
CREATE POLICY "Users can create polls" ON polls FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update their own polls" ON polls FOR UPDATE USING (auth.uid() = created_by);

-- Poll options policies
CREATE POLICY "Users can view all poll options" ON poll_options FOR SELECT USING (true);
CREATE POLICY "Users can create poll options" ON poll_options FOR INSERT WITH CHECK (true);

-- Votes policies
CREATE POLICY "Users can view all votes" ON votes FOR SELECT USING (true);
CREATE POLICY "Users can create votes" ON votes FOR INSERT WITH CHECK (true);
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
polling-app/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   │   ├── signin/        # Sign in page
│   │   └── signup/        # Sign up page
│   ├── dashboard/         # User dashboard
│   ├── polls/             # Poll management
│   │   └── create/        # Create poll page
│   ├── poll/              # Individual poll pages
│   │   └── [id]/          # Dynamic poll route
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/             # React components
│   ├── ui/                # shadcn/ui components
│   ├── auth/              # Authentication components
│   └── polls/             # Poll-related components
├── lib/                   # Utility functions and configurations
│   ├── actions.ts         # Server Actions
│   ├── auth.ts            # Authentication utilities
│   ├── supabase.ts        # Supabase client
│   ├── types.ts           # TypeScript type definitions
│   └── utils.ts           # Helper functions
├── public/                 # Static assets
└── package.json           # Dependencies and scripts
```

## Key Features Implementation

### Authentication
- Uses Supabase Auth for user management
- Protected routes with server-side authentication checks
- Form validation with React Hook Form and Zod

### Poll Creation
- Dynamic form with add/remove options
- Server Actions for data submission
- Real-time validation and error handling

### Poll Voting
- Radio button selection interface
- Prevents duplicate voting for authenticated users
- Real-time results with progress bars

### Database Design
- Normalized structure with proper relationships
- Row Level Security for data protection
- Efficient queries with Supabase

## Development

### Adding New Features
1. Create components in the appropriate directory
2. Add types to `lib/types.ts`
3. Create Server Actions in `lib/actions.ts`
4. Add routes in the `app` directory
5. Update navigation and links

### Styling
- Uses Tailwind CSS for styling
- shadcn/ui components for consistent design
- Responsive design with mobile-first approach

### State Management
- Server Components for data fetching
- Client Components for interactivity
- Server Actions for mutations
- Local state for UI interactions

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms
- Ensure environment variables are set
- Build the project with `npm run build`
- Serve the `out` directory or use `npm start`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue in the GitHub repository or contact the development team.
