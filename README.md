# RT-LMS (Neo4j + Express + React)

End-to-end real-time log monitoring and alert management project.

## 1. Run Project

### Backend

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject"
docker start rtlms-neo4j
kill -9 $(lsof -tiTCP:4000 -sTCP:LISTEN) 2>/dev/null || true
npm start
```

Backend URL: http://localhost:4000

### Frontend

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject/frontend"
npm run dev
```

Frontend URL: http://localhost:5173

### Default login

- username: admin
- password: admin123

## 2. UI-Only Demo Flow (Recommended for Presentation)

1. Login as admin.
2. Applications page: review the seeded demo applications or create additional ones.
3. Alert Rules page: review the seeded starter rule or create another rule for any application.
   - threshold: 5
   - time window: 30 minutes
4. Logs page:
   - keep app filter as All Apps
   - click Generate Demo Logs (All Apps)
5. Alerts page:
   - click Resolve Open Alerts (optional reset)
   - click Run Alert Check Now
   - open alert card and show drawer (chain + timeline)
6. Users page:
   - create devops and viewer users
   - change role
   - delete user (cannot delete current logged-in user)
7. RBAC demo:
   - login as viewer -> dashboard + logs only
   - login as devops -> rules + alerts enabled, users hidden

## 3. Why Alerts Might Not Appear

- Rule threshold not met by ERROR logs in current window.
- Logs were generated for app A but rule monitors app B.
- Existing open alert for same rule+app blocks duplicates.

Use this recovery flow:

1. Alerts -> Resolve Open Alerts
2. Logs -> Generate Demo Logs (All Apps)
3. Alerts -> Run Alert Check Now

## 4. Health Check

```bash
curl http://localhost:4000/health
```

Expected:

```json
{"ok":true}
```

## 5. DB Reset (No curl)

Clear only logs (keeps apps/rules/users):

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject"
npm run reset:logs
```

Full demo reset (keeps admin + lookup nodes, restores seeded apps/users/starter rule after clearing apps/rules/alerts/logs/non-admin users):

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject"
npm run reset:demo
```

Seeded demo credentials after reset:

- username: `demo-devops` / password: `devops123`
- username: `demo-viewer` / password: `viewer123`

## 6. Full DBMS E2E Test (No curl)

This validates:
- Auth login
- Applications CRUD
- Logs CRUD (single delete, bulk delete, update, list, get, timeseries)
- Users CRUD + RBAC restrictions
- Alert Rules CRUD + test endpoint
- Alerts run-check, list, chain, timeline, assign, status updates
- Stats overview
- Cleanup of created test data

Run:

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject"
npm run test:e2e
```

Expected final line:

```text
E2E DBMS Test: PASS
```

## 7. Start-to-Finish Manual Testing Flow (No curl)

1. Start backend:

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject"
docker start rtlms-neo4j
npm start
```

2. In a new terminal, start frontend:

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject/frontend"
npm run dev
```

3. In another terminal, reset logs (optional):

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject"
npm run reset:logs
```

4. Open UI: `http://localhost:5173`

5. Login:
- username: `admin`
- password: `admin123`

6. Validate core CRUD in UI:
- Applications: create, edit, delete one app
- Logs: generate demo logs, open log details, edit log, delete log, bulk delete logs
- Alert Rules: create, edit, delete one rule
- Alerts: run check, open chain/timeline, assign, ack, resolve
- Users: create devops/viewer, change role, delete test users
- Dashboard/Stats: verify cards update after operations

7. Run automated suite to confirm everything:

```bash
cd "/Users/aakash/Documents/SSN Sem 4/DBMS/miniproject"
npm run test:e2e
```
