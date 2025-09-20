# Team Task Tracker

A modern team task tracking application built with React, Node.js, and Supabase.

## Features

- **User Authentication**: Secure authentication using Supabase Auth
- **Task Management**: Create, read, update, and delete tasks with status tracking
- **Team Collaboration**: Team-based permissions and member management
- **Real-time Updates**: Live updates using Supabase real-time subscriptions
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS
- **Type Safety**: Full TypeScript support across frontend and backend
- **Input Validation**: Comprehensive validation using Zod
- **Error Handling**: Robust error boundaries and API error handling
- **Rate Limiting**: API rate limiting for security
- **Production Ready**: Environment-based configuration and security best practices

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router** for client-side routing
- **Tailwind CSS** for styling
- **React Hook Form** with Zod validation
- **React Hot Toast** for notifications
- **Lucide React** for icons
- **Axios** for API calls
- **Vitest** for testing

### Backend
- **Node.js** with Express and TypeScript
- **Supabase** for database and authentication
- **Zod** for input validation
- **Express Rate Limit** for API protection
- **Winston** for logging
- **Helmet** for security headers
- **CORS** for cross-origin requests

### Database
- **PostgreSQL** via Supabase
- Real-time subscriptions
- Row Level Security (RLS)
- Database migrations and seeding

## Project Structure

```
team-task-tracker/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── lib/            # Utilities and configurations
│   │   ├── hooks/          # Custom React hooks
│   │   ├── types/          # TypeScript type definitions
│   │   └── test/           # Test utilities and setup
│   ├── public/             # Static assets
│   └── package.json
├── backend/                 # Node.js backend API
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic services
│   │   ├── types/          # TypeScript type definitions
│   │   ├── utils/          # Utility functions
│   │   ├── config/         # Configuration files
│   │   └── scripts/        # Database scripts
│   └── package.json
├── package.json            # Root package.json (workspace config)
├── .env.example            # Environment variables template
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Supabase account and project
- Git

### 1. Clone and Setup

```bash
git clone <repository-url>
cd team-task-tracker
```

### 2. Environment Configuration

Copy the environment files and configure them:

```bash
# Root environment
cp .env.example .env

# Frontend environment
cp frontend/.env.example frontend/.env

# Backend environment
cp backend/.env.example backend/.env
```

Update the environment files with your Supabase configuration:

- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (backend only)

### 3. Install Dependencies

```bash
# Install all dependencies
npm run install:all

# Or install individually
npm install                    # Root dependencies
npm run install:frontend      # Frontend dependencies
npm run install:backend       # Backend dependencies
```

### 4. Database Setup

Set up your Supabase database with the required tables. The application expects the following tables:

- `profiles` - User profiles
- `teams` - Team information
- `team_members` - Team membership
- `tasks` - Task data

Create these tables in your Supabase dashboard or use the SQL scripts (to be provided).

### 5. Development

Start the development servers:

```bash
# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:frontend    # Frontend only (http://localhost:3000)
npm run dev:backend     # Backend only (http://localhost:3001)
```

## Available Scripts

### Root Level

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both applications for production
- `npm run lint` - Lint both applications
- `npm run type-check` - Type check both applications
- `npm run test` - Run tests for both applications
- `npm run clean` - Clean all build artifacts and dependencies

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting issues
- `npm run type-check` - Type check
- `npm run test` - Run tests

### Backend

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting issues
- `npm run type-check` - Type check
- `npm run test` - Run tests

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/signin` - Sign in user
- `POST /api/auth/signout` - Sign out user

### Tasks
- `GET /api/tasks` - List tasks with filtering and pagination
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Teams
- `GET /api/teams` - List user's teams
- `GET /api/teams/:id` - Get team details with members
- `POST /api/teams` - Create new team
- `PUT /api/teams/:id` - Update team
- `POST /api/teams/:id/members` - Add team member
- `DELETE /api/teams/:id/members/:userId` - Remove team member

### Health
- `GET /api/health` - Health check endpoint

## Security Features

- **Authentication**: JWT-based authentication via Supabase
- **Authorization**: Team-based permissions with role checking
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Comprehensive input validation using Zod
- **Security Headers**: Helmet.js for security headers
- **CORS**: Configured CORS for cross-origin requests
- **Environment Variables**: Secure configuration management

## Database Schema

The application uses the following main entities:

- **Users** (`profiles`): User account information
- **Teams**: Team organization and metadata
- **Team Members**: Many-to-many relationship between users and teams with roles
- **Tasks**: Task information with status, priority, and assignments

## Deployment

The application is designed to be easily deployable to various platforms:

### Frontend
- Vercel, Netlify, or any static hosting service
- Build command: `npm run build:frontend`
- Output directory: `frontend/dist`

### Backend
- Railway, Render, Heroku, or any Node.js hosting service
- Build command: `npm run build:backend`
- Start command: `npm run start`

### Environment Variables

Ensure all required environment variables are set in your deployment environment.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you have any questions or need help, please open an issue on GitHub.