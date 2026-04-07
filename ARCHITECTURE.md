# RT-LMS Architecture Documentation

This document provides a comprehensive overview of the **Real-Time Log Monitoring System (RT-LMS)** architecture, including its components, data model, and feature implementation.

---

## 1. High-Level System Architecture

The project follows a standard **Full-Stack Web Architecture** with a **Graph Database** backend and a **Real-Time Worker** for monitoring.

```mermaid
graph TD
    subgraph "Frontend (React + Vite)"
        UI[Dashboard UI]
        State[State Management]
    end

    subgraph "Backend (Node.js + Express)"
        API[REST API Layer]
        Auth[JWT Auth & RBAC]
        Worker[Alert Engine Worker]
        Cypher[Cypher Query Builder]
    end

    subgraph "Storage (Neo4j Graph DB)"
        Schema[Constraints & Indexes]
        Nodes[Nodes: User, App, Log, Rule, Alert]
        Rels[Relationships: GENERATES, MONITORS, TRIGGERS]
    end

    UI <-->|REST Requests| API
    Worker -->|Background Check| Nodes
    API -->|Cypher Queries| Nodes
    Worker -->|Fire Alerts| Nodes
```

---

## 2. Data Model (Neo4j Graph Schema)

RT-LMS leverages the power of graph relationships to map logs to applications and rules to alerts.

### Nodes
- **`User`**: Stores authentication data (`username`, `password_hash`) and RBAC `role`.
- **`Application`**: Represents a service being monitored (e.g., "Payment Gateway", "Auth Service").
- **`LogEvent`**: Individual log entries with `timestamp`, `message`, `severity`, and `category`.
- **`LogBucket`**: Time-aggregated buckets (1-minute intervals) used for high-performance time-series charting.
- **`AlertRule`**: User-defined thresholds (e.g., "Threshold: 5 Logs", "Window: 30 Mins").
- **`Alert`**: Triggered incidents with statuses like `open`, `acknowledged`, or `resolved`.
- **`SeverityLevel` / `EventCategory`**: Lookup nodes for classification (INFO, ERROR, CRITICAL, etc.).

### Key Relationships
- `(Application)-[:GENERATES]->(LogEvent)`: Maps logs to their source.
- `(Application)-[:BUCKETED_INTO]->(LogBucket)`: Organizes logs for statistics.
- `(LogBucket)-[:CONTAINS]->(LogEvent)`: Deep grouping for granular analysis.
- `(AlertRule)-[:MONITORS]->(Application)`: Connects rules to specific apps.
- `(AlertRule)-[:TRIGGERS]->(Alert)`: Links incidents back to the rule that caught them.
- `(User)-[:ASSIGNED_TO]->(Alert)`: Tracks accountability.

---

## 3. Core Features & Working Principles

### A. Real-Time Alert Engine
The **Alert Engine** is a background worker (`src/workers/alertEngine.js`) that runs every 60 seconds.
1. **Fetch Rules**: It retrieves all active `AlertRule` nodes and their associated `Application`.
2. **Count Errors**: For each rule, it counts logs with `severity: ERROR` within the specified `time_window_mins`.
3. **Threshold Check**: If the count exceeds `threshold_limit`, it checks for an existing `open` alert.
4. **Trigger**: If no open alert exists, it creates a new `Alert` node and links it to the rule and application.

### B. Log Ingestion & Bucketing
When a log is ingested:
- It is linked to the `Application`.
- It is automatically placed into a `LogBucket` based on its timestamp (truncated to the minute).
- This "Bucketing" allows the UI to render charts involving millions of logs instantly by querying the bucket counts instead of scanning every log entry.

### C. Role-Based Access Control (RBAC)
The system supports three primary roles implemented via middleware:
- **`Viewer`**: Can only view dashboards and logs.
- **`DevOps`**: Can manage alert rules and resolve alerts.
- **`Admin`**: Full access, including user management and system resets.

### D. Root Cause Analysis (Alert Chain)
The "Alert Chain" (`getChain` query) provides a 360-degree view of an incident:
- **Alert** -> **Rule** -> **Application** -> **Recent Logs**.
- It fetches logs generated 5 minutes before and 2 minutes after the alert trigger to give context to the operator.

---

## 4. Initialization & Setup Flow

The project includes an automated setup script (`src/scripts/migrate.js`):
1. **Schema**: Creates unique constraints on IDs and usernames.
2. **Indexes**: Creates indexes on `timestamp` and `severity` for fast filtering.
3. **Seeding**: Populates `SeverityLevel` and `EventCategory` lookups.
4. **Bootstrap**: Creates a default `admin` user if none exists.

---

## 5. Technology Stack
- **Frontend**: React, Vite, Tailwind CSS.
- **Backend**: Node.js, Express.js.
- **Database**: Neo4j (Cypher query language).
- **Security**: Bcrypt for hashing, JWT for session management.
