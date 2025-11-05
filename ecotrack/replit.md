# EcoTrack

**A web platform designed to help achieve environmental goals.**

## Overview
EcoTrack is an environmental data tracking and visualization platform that helps organizations monitor their energy and water consumption, analyze usage patterns, forecast future consumption, and compare performance with other organizations. The platform features a leaderboard system that ranks organizations based on their environmental efficiency score.

## Recent Changes
- November 5, 2025: Analysis Page Improvements and Verification Removal
  - Renamed "Total Usage" section to "Usage in Past Month" to accurately reflect the data shown
  - Fixed total electricity and water to show only past MONTH values from the latest record
  - Changed Enter Data functionality to UPDATE existing usage records instead of creating new ones
  - Prevents mathematical addition of historical records - now displays current month usage only
  - All dependent calculations (per person, per student, per classroom) now use latest month data correctly
  - Added updateUsageRecord method to SupabaseStorage for record updates
  - Removed organization verification requirement - organizations can now log in immediately after creation
  - Deleted verified field from schema and all related logic
- November 5, 2025: Security Enhancement - IP-Based Rate Limiting
  - Added IP blocking after 3 failed login attempts
  - Blocks last for 15 minutes with automatic expiration
  - Secure implementation using rightmost X-Forwarded-For IP (cannot be spoofed)
  - Per-client tracking (no global lockouts)
  - Returns 429 status code with clear message when blocked
- November 5, 2025: Major Visualization and Forecasting Improvements
  - **Analysis Page**: Completely redesigned with accurate scatter plot graphs
    - Number of people (staff + students) vs electricity usage
    - Number of students vs electricity usage
    - Number of people vs water usage
    - Number of students vs water usage
    - Average electricity and water usage per person (numeric display)
  - **Forecasts Page**: Rebuilt with precise 7-day forecasting
    - Line charts showing past week to next week trends for electricity and water
    - Implemented accurate forecast formula: a = (monthly usage / 30.436875), b = (weekly usage / 7), percentage change p = ((b - a) / a) × 100, forecast = b × (1 + p/100) × 7
    - Removed monthly predictions per requirements
    - Independent rendering of electricity and water data (shows only available metrics)
    - Proper handling of zero values to prevent NaN/Infinity display
  - **Dashboard Page**: Simplified and focused
    - Removed all placeholder text
    - Added navigation buttons to Analysis and Forecasts pages
    - Displays single key metric: Average Electricity Per Person
  - **API Endpoints**: Updated to support new data structures and calculations
- November 4, 2025: Major Supabase Integration Update
  - Fixed all database field mappings to match Supabase schema (electricity_past_month, water_past_month, electricity_past_week, water_past_week)
  - Added staff_count field to organizations table
  - Updated Enter Data form to properly route student_count, staff_count, and classrooms to organizations table
  - Updated usage records to store weekly and monthly electricity/water consumption separately
  - Fixed Leaderboard to calculate efficiency scores from actual usage data and only show enrolled organizations
  - Removed Goals tab from navigation (feature not needed)
  - Fixed query cache invalidation to properly refresh Analysis and Forecasts after data entry
- November 4, 2025: Initial Supabase integration
  - Added two-button signup process: "Create Organization" and "Join Existing Organization"
  - Migrated from in-memory storage to Supabase storage
  - Added organization email field to schema
  - Created separate API endpoints for organization creation and joining
- October 26, 2025: Initial project setup

## Project Architecture

### Frontend
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching and caching
- Recharts for data visualization (bar charts, line charts, scatter plots)
- Shadcn UI components
- Tailwind CSS for styling
- Green environmental theme with Inter font
- Two-step signup flow with organization selection

### Backend
- Express.js server running on port 5000
- Supabase PostgreSQL database for data persistence
- RESTful API endpoints
- Secure secret management via Replit Secrets (SUPABASE_URL, SUPABASE_ANON_KEY)

### Key Features
1. **Authentication**: Two-tier signup system
   - Create Organization: New organizations can be created with name, email, and organization_password
   - Join Existing Organization: Users can join existing organizations via dropdown selection
   - Login: Standard authentication for existing users (requires organization name, organization password, username, and user password)
2. **Dashboard**: Overview of environmental metrics with charts and insights
3. **Enter Data**: Form to input:
   - Organization details: student_count, staff_count, classrooms
   - Usage records: electricity_past_week, electricity_past_month, water_past_week, water_past_month
4. **Analysis**: Interactive scatter plot charts showing:
   - Number of people (staff + students) vs electricity usage
   - Number of students vs electricity usage
   - Number of people vs water usage
   - Number of students vs water usage
   - Average electricity and water usage per person (numeric display)
5. **Forecasts**: Precise 7-day predictions with visualizations:
   - Line charts showing past week to next week for electricity and water
   - Exact 7-day forecast values using mathematical formula
   - Percentage change indicators
   - Independent rendering (only shows utilities with available data)
6. **Leaderboard**: Rankings of organizations by environmental efficiency score
   - Score calculation: Based on electricity and water usage per student
   - Only shows organizations with actual usage data

### Environmental Efficiency Score
The leaderboard uses an efficiency-based scoring system that rewards lower consumption per student:
```
efficiency_score = 10000 / ((total_electricity / student_count) + (total_water / (student_count * 100)))
```

This incentivizes organizations to reduce their per-capita consumption.

## Database Schema (Supabase)

### organizations table
- organization_id (uuid, primary key)
- organization_name (text, unique)
- organization_email (text)
- organization_password (text)
- student_count (int4)
- staff_count (int4)
- classrooms (int4)
- created_at (timestamptz)

### users table
- user_id (uuid, primary key)
- username (text, unique)
- password (text)
- organization_id (uuid, foreign key)
- role (text)
- created_at (timestamptz)

### usage_records table
- record_id (uuid, primary key)
- organization_id (uuid, foreign key)
- electricity_past_week (float8)
- electricity_past_month (float8)
- water_past_week (float8)
- water_past_month (float8)
- created_at (timestamptz)

### environmental_scores table
- score_id (uuid, primary key)
- organization_id (uuid, foreign key)
- score (float8)
- calculated_at (timestamptz)

### forecasts table
- forecast_id (uuid, primary key)
- organization_id (uuid, foreign key)
- target_date (date)
- predicted_electricity (float8)
- predicted_water (float8)
- created_at (timestamptz)

## User Preferences
- Modern, clean environmental dashboard design
- Green color scheme reflecting sustainability focus
- Data-driven interface with emphasis on charts and metrics
- Collapsible sidebar navigation
- American English spelling (organizations, liters)
