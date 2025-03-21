# Family App

A family management application with Google authentication using JWT.

## Features

- Google login authentication
- JWT token-based authentication
- Protected routes
- User profile management

## Technologies Used

- Next.js 15
- TypeScript
- NextAuth.js 5
- JWT (JSON Web Tokens)
- Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18.0.0 or later
- npm or bun package manager

### Installation

1. Clone the repository:

```bash
git clone [your-repository-url]
cd family
```

2. Install dependencies:

```bash
bun install
# or
npm install
```

3. Create a `.env.local` file in the project root and add the following:

```
# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here # Generate with: openssl rand -base64 32
```

### Setting up Google OAuth Credentials

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Select "Web application" as the application type
6. Add a name for your OAuth client
7. Add the following Authorized JavaScript origins:
   - `http://localhost:3000`
   - Your production domain (if deployed)
8. Add the following Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - Your production domain redirect URI (if deployed)
9. Click "Create" and note your Client ID and Client Secret
10. Add these credentials to your `.env.local` file

### Running the Application

```bash
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Authentication Flow

1. User clicks the login button
2. User is redirected to Google for authentication
3. After successful authentication, Google redirects back to the application
4. NextAuth.js creates a JWT token and establishes a session
5. Protected routes check for valid session using middleware

## Project Structure

- `/app`: Next.js application directory
- `/app/api/auth/[...nextauth]`: NextAuth.js API routes
- `/app/auth.ts`: Authentication configuration
- `/app/login`: Login page
- `/app/profile`: Protected profile page
- `/app/components`: React components
  - `Navigation.tsx`: Navigation bar with login/logout functionality
  - `Providers.tsx`: NextAuth session provider

## License

This project is licensed under the MIT License.
