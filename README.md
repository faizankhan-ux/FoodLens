# 🍱 FoodLens — AI Powered Realtime Food Redistribution Network

> Intelligent coordination infrastructure for surplus food rescue.

---

# 🌍 Overview

FoodLens is an AI-powered realtime food redistribution and coordination platform that connects restaurants, food providers, NGOs, shelters, and community kitchens into a live operational ecosystem.

The platform helps redistribute surplus edible food before expiry using intelligent location-based coordination and realtime operational workflows.

FoodLens is **not a delivery company**.

It is:

- a coordination platform
- an intelligent redistribution network
- a realtime food rescue infrastructure

---

# 🚨 Problem Statement

Large amounts of edible food are wasted daily because:

- Restaurants cannot quickly find nearby NGOs
- NGOs lack realtime visibility into surplus food availability
- Coordination is manual and inefficient
- Food expires before redistribution
- There is no intelligent operational rescue infrastructure

Existing donation systems are often:

- slow
- static
- non-realtime
- manually coordinated
- not location-aware

---

# 💡 Solution

FoodLens creates a realtime operational coordination network where:

1. Restaurants publish surplus food
2. Nearby NGOs are automatically identified
3. AI generates intelligent rescue coordination alerts
4. NGOs accept or reject rescue opportunities
5. Pickup coordination begins instantly
6. Food redistribution happens before expiry

---

# 🧠 AI Integration

AI acts as the human coordination intelligence layer of FoodLens.

AI is used for:

- Rescue messaging
- Urgency analysis
- Coordination summaries
- Multilingual alerts
- Operational prioritization
- Escalation communication

AI is NOT used for:

- GPS calculations
- Routing algorithms
- Distance math

---

# 📍 Example AI Rescue Alert

```text
Urgent Food Rescue Opportunity Nearby

120 cooked meals are available near Vidyanagar and should be collected within 2 hours.

Estimated travel distance: 2.3 km

Would your organization like to coordinate this redistribution mission?
```

---

# 👥 User Roles

## 🏪 Donor

Food providers who publish surplus food.

Examples:
- Restaurants
- Hotels
- Bakeries
- Event Caterers
- Cafeterias

### Donor Goals
- Reduce food waste
- Coordinate redistribution
- Track NGO responses
- Monitor rescue operations

---

## 🤝 Acceptor

Organizations that receive and redistribute food.

Examples:
- NGOs
- Shelters
- Orphanages
- Community Kitchens
- Food Banks

### Acceptor Goals
- Discover nearby food opportunities
- Accept rescue missions
- Coordinate pickups
- Track redistribution operations

---

# 🔄 High-Level Workflow

## Donor Flow

```text
Restaurant Registers
    ↓
Publishes Surplus Food
    ↓
System Identifies Nearby NGOs
    ↓
AI Rescue Alerts Generated
    ↓
NGOs Receive Notifications
    ↓
NGO Accepts Pickup
    ↓
Realtime Coordination Begins
    ↓
Redistribution Completed
```

---

## NGO Flow

```text
NGO Registers
    ↓
Receives Nearby Rescue Opportunities
    ↓
Views AI Alerts
    ↓
Accepts Rescue Mission
    ↓
Pickup Coordination Begins
    ↓
Redistribution Completed
```

---

# 🗺️ Core Features

## 📊 Donor Dashboard

Supply-side operational control center.

### Features
- Active food listings
- NGO responses
- Expiry monitoring
- Redistribution tracking
- Nearby NGO visibility
- Rescue analytics

---

## 🚑 NGO Dashboard

Response-side rescue coordination center.

### Features
- Nearby rescue opportunities
- Active rescue operations
- Accepted pickups
- Rescue metrics
- AI rescue alerts
- Redistribution history

---

## 📍 Live Food Map

Realtime operational coordination layer.

### Features
- Nearby NGOs
- Nearby donors
- Active food markers
- Urgent rescue opportunities
- Rescue zones
- Operational radius visualization

### Location Intelligence
Supports:
- GPS autofetch
- Manual map selection
- Search-based location
- Registered coordinates

---

## ⚡ Intelligent NGO Matching

The system intelligently identifies the most suitable NGOs using:

- Location proximity
- NGO availability
- Expiry urgency
- Support capacity
- Operational radius

---

## 🔔 Realtime Coordination System

Powered by Supabase Realtime.

### Realtime Events
- New food listings
- NGO acceptance
- Pickup scheduling
- Redistribution completion
- Escalation alerts

---

## 🚨 Logistics Escalation System

Handles emergency operational coordination.

### Escalation Examples
- Urgent food expiry
- NGO pickup delay
- Cold storage failure
- Excess food overflow
- Emergency donation requests

---

# 🏗️ Platform Architecture

FoodLens is a:

> two-sided realtime operational platform.

Each role has:
- Different dashboard
- Different workflow
- Different permissions
- Different operational visibility

---

# 🛠️ Tech Stack

## Frontend
- React.js
- Tailwind CSS
- shadcn/ui

## Backend
- Node.js
- Express.js

## Database & Realtime
- Supabase
- PostgreSQL
- Supabase Realtime

## AI Integration
- OpenRouter API
- AI Coordination Messaging

## Maps & Location
- Google Maps API

## Deployment
- Vercel
- Render
- Supabase

---

# 🧱 Backend Architecture

## Profiles
Stores:
- Role
- Organization data
- Coordinates
- Availability

---

## Food Listings
Stores:
- Food details
- Urgency
- Expiry information
- Pickup coordination
- Donor ownership

---

## Redistribution Requests
Stores:
- NGO responses
- Rescue operations
- Escalation tracking
- Request statuses

---

# 📦 Main Modules

## 1. Food Listings
Restaurants publish surplus food.

### Features
- Create listing
- Edit listing
- Expiry monitoring
- Urgency tracking
- Status updates

---

## 2. Nearby Rescue Feed
NGOs discover nearby rescue opportunities.

### Features
- Urgency filters
- Accept/reject actions
- AI rescue summaries
- Location-based discovery

---

## 3. Rescue Operations
Operational rescue management system.

### Features
- Pickup coordination
- Rescue scheduling
- Redistribution tracking
- Completion monitoring

---

## 4. Live Operational Map
Realtime map coordination system.

### Features
- Donor nodes
- NGO nodes
- Active rescue markers
- Pickup navigation

---

# 💰 Revenue Model

## Restaurant Subscription
Restaurants pay for:
- Operational dashboard
- Redistribution automation
- Analytics
- Premium coordination tools

---

## Priority Coordination
Urgent rescue prioritization services.

---

## Enterprise Partnerships
Partnerships with:
- Municipalities
- Food chains
- Food banks

---

## Logistics Partnerships
Third-party delivery integrations.

---

# 📈 Why FoodLens Is Strong

FoodLens is:

- Realtime
- Location intelligent
- Workflow-driven
- Operationally realistic
- AI-assisted
- Scalable

It solves:
> coordination inefficiency

—not transportation itself.

---

# 🎬 Demo Flow

## Donor

```text
Publish Food
    ↓
Map Updates Realtime
    ↓
AI Alert Generated
```

---

## NGO

```text
Receives Rescue Opportunity
    ↓
Accepts Mission
    ↓
Realtime Coordination Begins
```

---

## Final Outcome

```text
Food Rescued Before Expiry
```

---

# 🚀 Future Scope

- WhatsApp Integration
- Multilingual AI Alerts
- Municipal Dashboards
- Predictive Food Rescue Analytics
- Volunteer Coordination
- Delivery Partner APIs
- Food Safety Verification
- Rescue Heatmaps

---

# 🌱 Mission

FoodLens aims to reduce food waste and improve food accessibility by building intelligent coordination infrastructure for realtime food rescue.

---

# 🏆 Product Identity

FoodLens is:

> a realtime operational food redistribution coordination network.

It is NOT:
- a generic donation website
- a delivery company
- a static marketplace

It is:
> intelligent coordination infrastructure for food rescue.

---

# Team : Two Square
- Rehan M Ansari
- Faizan Khan
- Nazhat Afra
- Afifa Naaz