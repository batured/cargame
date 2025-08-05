# 3D Car Racing Game

## Overview

A 3D car racing game built with React Three Fiber, featuring a progressive level system with dynamic environments, enemy cars, collectible points, and full-stack capabilities. The game includes touch controls for mobile devices and immersive audio feedback, progressing through four distinct levels from city outskirts to cyberpunk metropolis.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type-safe component development
- **React Three Fiber** (@react-three/fiber) for 3D rendering and WebGL integration
- **React Three Drei** for enhanced 3D utilities and controls (KeyboardControls, etc.)
- **Zustand** for lightweight state management with subscriptions
- **Vite** as the build tool with hot module replacement
- **Tailwind CSS** with Radix UI components for consistent styling
- **Custom CSS-in-JS** for game-specific styling and mobile responsiveness

### 3D Game Engine
- **Three.js** through React Three Fiber for 3D scene management
- **WebGL** rendering with shadow mapping and fog effects
- **GLSL shader support** via vite-plugin-glsl for advanced visual effects
- **Dynamic lighting system** that adapts to game levels
- **Physics simulation** for car movement, collision detection, and game mechanics
- **Asset loading** for 3D models (GLTF/GLB), textures, and audio files

### State Management
- **Game State Store** (useCarGame) managing player position, score, level progression, and game objects
- **Audio State Store** (useAudio) handling background music, sound effects, and mute controls
- **Subscription-based updates** using Zustand middleware for reactive game logic
- **Level progression system** with configurable thresholds and dynamic difficulty scaling

### Mobile and Input Handling
- **Responsive design** with mobile-first approach and viewport optimization
- **Touch controls** for mobile devices with visual on-screen controls
- **Keyboard controls** (WASD/Arrow keys) for desktop gameplay
- **Cross-platform input management** with unified control mapping

### Game Features
- **Progressive level system** with four distinct environments and increasing difficulty
- **Dynamic environment generation** including procedural buildings, roads, and lighting
- **Collision detection** using AABB (Axis-Aligned Bounding Box) algorithms
- **Collectible point system** with floating animations and score tracking
- **Enemy AI** with randomized movement patterns and spawn management

### Backend Architecture
- **Express.js** server with TypeScript for API endpoints
- **In-memory storage** with interface abstraction for easy database migration
- **Session management** ready for user authentication
- **Static file serving** for production builds
- **Development middleware** with Vite integration and hot reloading

### Database Design
- **Drizzle ORM** configured for PostgreSQL with type-safe schema definitions
- **User schema** with username/password fields ready for authentication
- **Migration system** using drizzle-kit for schema evolution
- **Flexible storage interface** allowing easy transition from memory to persistent storage

## External Dependencies

### 3D Graphics and Game Engine
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers and abstractions for React Three Fiber
- **@react-three/postprocessing** - Post-processing effects for enhanced visuals
- **three** - 3D graphics library (peer dependency)

### Database and ORM
- **drizzle-orm** - TypeScript ORM with PostgreSQL support
- **drizzle-kit** - CLI tools for database migrations and schema management
- **@neondatabase/serverless** - Serverless PostgreSQL driver

### UI and Styling
- **@radix-ui/react-*** - Comprehensive set of accessible UI primitives
- **tailwindcss** - Utility-first CSS framework
- **class-variance-authority** - For creating type-safe component variants
- **lucide-react** - Modern icon library

### State Management and Data Fetching
- **zustand** - Lightweight state management
- **@tanstack/react-query** - Server state management and caching

### Audio and Assets
- **Web Audio API** - Browser native audio handling
- **Asset loading** - Support for MP3, OGG, WAV audio formats
- **3D model support** - GLTF and GLB format loading

### Development Tools
- **Vite** - Fast build tool with HMR
- **TypeScript** - Type safety and developer experience
- **ESBuild** - Fast bundling for production
- **PostCSS** - CSS processing with Tailwind integration