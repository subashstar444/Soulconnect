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
  - Tabs (Explorer): Discover (default/1st), Wallet (2nd), History (3rd), Profile (4th)
  - Tabs (Earner): Earnings (1st), Incoming (2nd), Profile (3rd) - no Discover
  - Stack screens: Login (Phone+OTP), Signup (Profile Setup), Call, Verification, Privacy, Terms, About
  - Tab file mapping: index.tsx = Discover, wallet.tsx = Wallet, history.tsx = History, profile.tsx = Profile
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

- **Current Implementation**: Client-side using AsyncStorage. Session cached after first OTP login (stored in `soulconnect_current_user`). Only re-verify on reinstall/fresh AsyncStorage.
- **OTP Flow**: Welcome → Phone number (locked +91 prefix, 10-digit Indian mobile starting with 6-9) → Send OTP → Enter 4-digit code (simulated, accepts "1234") → If existing user: go to tabs; If new: profile setup
- **Profile Setup**: Name, DOB (18+ enforced), Gender, Role, Language Preference (multi-select, at least 1 required), Bio (150 chars), Gender-based Avatar (16 male or 16 female Dicebear stickers + gallery picker)
- **User Model**: id, name, phone, dateOfBirth, gender (male/female), role (explore/earn), avatar, bio, joinedAt, isVerified, walletBalance, earnings, isOnline, location, languages (Language[])

### Calling System

- **Current Implementation**: Client-side using `ConnectContext` and AsyncStorage
- **Features**: Discover opposite-gender profiles, initiate audio/video calls, call timer, call history tracking
- **Connection Limits**: Max 2 audio + 2 video calls per profile pair (tracked in AsyncStorage key `soulconnect_connection_limits`)
- **Demo Users**: 8 female + 8 male demo profiles
- **Call Pricing**: Audio ₹4, Video ₹8 (deducted from explorer wallet)
- **Commissions**: Audio ₹1, Video ₹2 (credited to earner)

### Avatar System

- **Options**: 16 Dicebear adventurer avatars per gender (MALE_AVATAR_OPTIONS + FEMALE_AVATAR_OPTIONS in constants/avatars.ts) + device gallery picker
- **Selection**: Available during signup and in profile edit mode, filtered by user gender
- **Library**: expo-image-picker for gallery access

### Account Deletion

- **Multi-step flow**: Step 1 (reason selection) → Step 2 (wallet balance warning) → Step 3 (final confirmation)
- **Reasons**: Not satisfied, Found alternative, Privacy concerns, Technical issues, Other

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
- Phone+OTP authentication (OTP required every login, no cached sessions, simulated with "1234")
- Unified login screen: phone entry → OTP verification → existing user login or new user profile setup
- Profile setup: name, avatar selection (16 stickers + gallery), DOB (18+ enforced), gender, role
- Reordered tabs: Discover (1st/default) → Wallet (2nd) → History (3rd) → Profile (4th)
- Tab files renamed: index.tsx = Discover, history.tsx = History
- Call connection limits: max 2 audio + 2 video per profile pair with usage badges
- Avatar system with 16 Dicebear stickers + device gallery picker (signup + profile edit)
- Multi-step account deletion: reason selection → wallet warning → final confirmation
- Discover screen with opposite-gender profile cards and call buttons
- Call screen with connecting/ringing/active phases, timer, mute/speaker controls
- Wallet system with INR pricing and recharge packages
- Earnings dashboard for female earners with commission tracking
- Verification flow for Earn mode activation
- Role-based tab navigation (different tabs for explorers vs earners)
- Updated Privacy Policy, Terms of Use, About page for SoulConnect
- Locked +91 Indian mobile prefix on login (non-editable), 10-digit validation (starts with 6-9)
- Session caching after first OTP login (only re-verify on reinstall/fresh AsyncStorage)
- Mandatory language preference (Tamil, English, Hindi, Kannada, Malayalam, Telugu) in signup
- Gender-based avatar system (16 male + 16 female Dicebear adventurer avatars)
- Bio field (150 chars) in signup and profile editing
- Language tags displayed on Discover profile cards and Profile screen
- Random Audio/Video Call buttons on Discover with auto-matching (location + language + age priority)
- Matching algorithm: location proximity (0-40pts) + language overlap (0-35pts) + age base (15pts)
- Language match required for connections (no common language = blocked)

## External Dependencies

### Key npm Packages
- **Frontend**: expo (SDK 54), react-native, expo-router, @tanstack/react-query, react-native-reanimated, expo-image, expo-haptics, expo-blur, expo-linear-gradient
- **Backend**: express v5, pg, drizzle-orm, drizzle-zod, zod

### Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string
- `REPLIT_DEV_DOMAIN` - Replit development domain (auto-set)
- `EXPO_PUBLIC_DOMAIN` - Public domain for API calls
