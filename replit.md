# SoulCall - Replit Agent Guide

## Overview

SoulCall (also referred to as SoulConnect in design docs) is a real-time social communication app that enables users to connect, chat, and interact. It's built as a full-stack application with an Expo/React Native frontend (targeting web, iOS, and Android) and an Express.js backend API server. The app features user authentication, real-time chat messaging, user discovery, and profile management. The UI uses a dark theme with purple accent colors.

Currently, much of the data (users, chats, messages) is stored client-side using AsyncStorage and in-memory demo data. The backend has a minimal Express server with a Drizzle ORM schema defined for PostgreSQL, but the API routes are mostly stubbed out. The app is in an early stage where the frontend is more developed than the backend integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo / React Native)

- **Framework**: Expo SDK 54 with expo-router for file-based routing
- **Language**: TypeScript with strict mode
- **UI**: React Native components with dark theme (background: `#0F0F1A`, primary: `#6C5CE7`)
- **State Management**: React Context API (`AuthContext`, `ChatContext`) + TanStack React Query for server state
- **Navigation**: expo-router with tab layout (`(tabs)/`) and stack screens
  - Tabs: Chats (index), Discover, Profile
  - Stack screens: Login, Signup, Chat detail (`chat/[id]`)
- **Fonts**: Inter (400, 500, 600, 700) via `@expo-google-fonts/inter`
- **Local Storage**: `@react-native-async-storage/async-storage` for persisting user session and chat data
- **Key Libraries**: expo-haptics (tactile feedback), expo-image (optimized images), expo-linear-gradient, expo-blur, react-native-keyboard-controller, react-native-reanimated, react-native-gesture-handler

### Path Aliases
- `@/*` maps to project root (`./`)
- `@shared/*` maps to `./shared/*`

### Backend (Express.js)

- **Framework**: Express 5 (Node.js)
- **Entry Point**: `server/index.ts`
- **API Prefix**: All routes should use `/api` prefix
- **CORS**: Configured dynamically based on Replit environment variables and localhost origins
- **Storage**: Currently uses in-memory storage (`MemStorage` class in `server/storage.ts`). Has interface `IStorage` ready for database implementation.
- **Static Serving**: In production, serves built Expo web assets from `dist/` directory; in development, proxies to Expo Metro bundler
- **Build**: Uses `esbuild` to bundle server code to `server_dist/`

### Database (PostgreSQL + Drizzle ORM)

- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts`
- **Current Schema**: Only a `users` table with `id` (UUID, auto-generated), `username` (unique text), and `password` (text)
- **Schema Validation**: Uses `drizzle-zod` for generating Zod schemas from Drizzle table definitions
- **Migrations**: Output to `./migrations/` directory
- **Connection**: Via `DATABASE_URL` environment variable
- **Status**: Schema is defined but the server currently uses `MemStorage` instead of the database. Database integration needs to be completed.

### Authentication

- **Current Implementation**: Client-side only. Users are created and stored in AsyncStorage. Login checks against locally stored credentials. No server-side auth exists yet.
- **User Model (Client)**: id, username, displayName, avatar (random pravatar.cc URL), bio, joinedAt
- **User Model (Server Schema)**: id, username, password
- **Gap**: The client-side User model has more fields than the database schema. The schema needs extending to support displayName, avatar, bio, etc.

### Chat System

- **Current Implementation**: Entirely client-side using `ChatContext` and AsyncStorage
- **Features**: Create chats, send messages, mark as read, delete chats, simulated auto-replies from demo users
- **Demo Users**: 7 hardcoded demo users with avatars from pravatar.cc
- **Data Model**: Chat (id, participants, lastMessage, unreadCount), Message (id, chatId, senderId, text, timestamp, read)
- **Gap**: No server-side chat storage or real-time messaging (e.g., WebSockets) implemented yet

### Dev/Build Scripts

- `expo:dev` - Start Expo dev server (configured for Replit with proxy URLs)
- `server:dev` - Start Express server in development mode with tsx
- `expo:static:build` - Build static web bundle
- `server:build` - Bundle server with esbuild
- `server:prod` - Run production server
- `db:push` - Push Drizzle schema to database

## External Dependencies

### Services & APIs
- **PostgreSQL Database**: Connected via `DATABASE_URL` environment variable (Drizzle ORM configured but not fully integrated)
- **pravatar.cc**: Used for random user avatar images (external image service, no API key needed)

### Key npm Packages
- **Frontend**: expo (SDK 54), react-native, expo-router, @tanstack/react-query, react-native-reanimated, expo-image, expo-haptics, expo-blur, expo-linear-gradient
- **Backend**: express v5, pg (PostgreSQL client), drizzle-orm, drizzle-zod, zod
- **Shared**: drizzle-orm schema definitions in `shared/schema.ts` used by both server and build tooling
- **Build Tools**: esbuild (server bundling), tsx (TypeScript execution), drizzle-kit (migrations), patch-package

### Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string
- `REPLIT_DEV_DOMAIN` - Replit development domain (auto-set by Replit)
- `REPLIT_DOMAINS` - Replit deployment domains (auto-set by Replit)
- `EXPO_PUBLIC_DOMAIN` - Public domain for API calls from the frontend