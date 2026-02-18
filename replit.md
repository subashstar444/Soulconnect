# SoulConnect - Replit Agent Guide

## Overview

SoulConnect is a real-time audio and video call connecting application that matches users based on gender role (Explore/Earn), age compatibility, location proximity, and availability. The app enables random yet smart call connections, prioritizing safety, transparency, and user consent. Built as a full-stack application with an Expo/React Native frontend and an Express.js backend.

Key features:
- Gender-based roles: Male users (Explore only) and Female users (Explore or Earn)
- Explorer users can browse opposite-gender profiles and initiate audio/video calls
- Earner users (female only) receive incoming calls and earn commissions
- Wallet system with INR pricing (Audio ₹4/call, Video ₹8/call)
- Commission system for earners (Audio ₹1/call, Video ₹2/call)
- Recharge packages from ₹30 to ₹30,000
- Earn mode verification (video sample + image submission)
- Phone-based authentication

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo / React Native)

- **Framework**: Expo SDK 54 with expo-router for file-based routing
- **Language**: TypeScript with strict mode
- **UI**: React Native components with dark theme (background: `#0F0F1A`, primary: `#6C5CE7`)
- **State Management**: React Context API (`AuthContext`, `ConnectContext`) + TanStack React Query for server state
- **Navigation**: expo-router with tab layout (`(tabs)/`) and stack screens
  - Tabs (Explorer): History, Discover, Wallet, Profile
  - Tabs (Earner): Incoming, Earnings, Profile (no Discover)
  - Stack screens: Login, Signup, Call, Verification, Privacy, Terms, About
- **Fonts**: Inter (400, 500, 600, 700) via `@expo-google-fonts/inter`
- **Local Storage**: `@react-native-async-storage/async-storage` for persisting user session and call data
- **Key Libraries**: expo-haptics, expo-image, expo-linear-gradient, expo-blur, react-native-keyboard-controller, react-native-reanimated, react-native-gesture-handler

### Path Aliases
- `@/*` maps to project root (`./`)
- `@shared/*` maps to `./shared/*`

### Backend (Express.js)

- **Framework**: Express 5 (Node.js)
- **Entry Point**: `server/index.ts`
- **API Prefix**: All routes should use `/api` prefix
- **Storage**: Currently uses in-memory storage. Has interface `IStorage` ready for database implementation.
- **Static Serving**: In production, serves built Expo web assets from `dist/` directory

### Authentication

- **Current Implementation**: Client-side using AsyncStorage. Phone-based login/signup.
- **User Model**: id, name, phone, dateOfBirth, gender (male/female), role (explore/earn), avatar, bio, joinedAt, isVerified, walletBalance, earnings, isOnline, location

### Calling System

- **Current Implementation**: Client-side using `ConnectContext` and AsyncStorage
- **Features**: Discover opposite-gender profiles, initiate audio/video calls, call timer, call history tracking
- **Demo Users**: 8 female + 8 male demo profiles
- **Call Pricing**: Audio ₹4, Video ₹8 (deducted from explorer wallet)
- **Commissions**: Audio ₹1, Video ₹2 (credited to earner)

### Wallet System

- **Recharge Packages**: ₹30 to ₹30,000 (9 tiers)
- **New users start with**: ₹50 wallet balance (explorers only)
- **Earner withdrawals**: Request-based, admin review

### Verification (Female Earn)

- Video sample (4-second name pronunciation) + image submission
- Admin reviews in database
- Only approved profiles can receive calls

### Dev/Build Scripts

- `expo:dev` - Start Expo dev server
- `server:dev` - Start Express server in development mode
- `expo:static:build` - Build static web bundle
- `server:build` - Bundle server with esbuild
- `server:prod` - Run production server

## Recent Changes (Feb 2026)

- Complete app rebrand from SoulCall to SoulConnect
- Rebuilt as audio/video calling platform (was chat messaging)
- Added gender-based roles (Explore/Earn)
- Phone-based authentication (replacing username/password)
- Multi-step signup with DOB, gender, role selection
- Discover screen with opposite-gender profile cards and call buttons
- Call screen with connecting/ringing/active phases, timer, mute/speaker controls
- Wallet system with INR pricing and recharge packages
- Earnings dashboard for female earners with commission tracking
- Verification flow for Earn mode activation
- Role-based tab navigation (different tabs for explorers vs earners)
- Updated Privacy Policy, Terms of Use, About page for SoulConnect

## External Dependencies

### Key npm Packages
- **Frontend**: expo (SDK 54), react-native, expo-router, @tanstack/react-query, react-native-reanimated, expo-image, expo-haptics, expo-blur, expo-linear-gradient
- **Backend**: express v5, pg, drizzle-orm, drizzle-zod, zod

### Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string
- `REPLIT_DEV_DOMAIN` - Replit development domain (auto-set)
- `EXPO_PUBLIC_DOMAIN` - Public domain for API calls
