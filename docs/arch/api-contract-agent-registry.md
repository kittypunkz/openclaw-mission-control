# API Contract: Agent Registry

**Version:** 1.0.0  
**Base URL:** `http://localhost:3001/api` (dev)  
**Date:** 2026-03-27  

---

## Overview

This API provides access to OpenClaw agent information for the Mission Control Dashboard. It supports both REST endpoints for data fetching and Server-Sent Events (SSE) for real-time updates.

## Authentication

**MVP:** No authentication required (assumes local/dashboard-only access)

**Future:** API key or JWT token via `Authorization: Bearer <token>` header

---

## REST Endpoints

### 1. List All Agents

```http
GET /api/agents
```

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter by status: `online`, `offline`, `busy`, `idle` |
| `type` | string | Filter by type: `main`, `sub-agent`, `coordinator` |
| `search` | string | Search by name or role |
| `sortBy` | string | Sort field: `name`, `lastSeen`, `status` |
| `sortOrder` | string | Sort order: `asc`, `desc` |

**Response:**

```json
{
  "agents": [
    {
      "id": "main",
      "name": "Chokdee",
      "role": "Coordinator",
      "emoji": "🍀",
      "status": "busy",
      "type": "coordinator",
      "capabilities": ["github", "weather", "web_search"],
      "host": "local",
      "lastSeenAt": "2026-03-27T15:12:00Z",
      "currentTask": "Researching architecture patterns",
      "metadata": {
        "vibe": "Lucky, resourceful, quietly competent",
        "skills": [{ "name": "github", "description": "..." }]
      },
      "stats": {
        "totalSessions": 45,
        "activeSessions": 3,
        "totalSubAgentsSpawned": 12,
        "completedTasks": 38,
        "firstSeenAt": "2026-03-01T00:00:00Z",
        "recentActivityCount": 8
      }
    }
  ],
  "total": 1,
  "updatedAt": "2026-03-27T15:12:00Z"
}
```

**Status Codes:**
- `200 OK` — Success
- `500 Internal Server Error` — File system error

---

### 2. Get Agent Details

```http
GET /api/agents/:id
```

**Path Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `id` | string | Agent ID (directory name) |

**Response:**

```json
{
  "agent": { /* Agent object */ },
  "sessions": [
    {
      "id": "9d1db83c-6592-484b-97a2-ff7b098e6c9d",
      "sessionKey": "agent:main:telegram:direct:7007734535",
      "agentId": "main",
      "channel": "telegram",
      "state": "active",
      "createdAt": "2026-03-27T10:00:00Z",
      "updatedAt": "2026-03-27T15:12:00Z",
      "isActive": true,
      "filePath": "/root/.openclaw/agents/main/sessions/...",
      "messageCount": 42
    }
  ],
  "recentRuns": [
    {
      "runId": "980bd1bb-faed-4ce7-9088-349a5ba33ff3",
      "parentAgentId": "main",
      "childSessionKey": "agent:main:subagent:...",
      "task": "Research architecture patterns",
      "status": "completed",
      "label": "architect-agent",
      "model": "kilocode/kilo-auto/balanced",
      "createdAt": "2026-03-27T14:00:00Z",
      "startedAt": "2026-03-27T14:00:10Z",
      "endedAt": "2026-03-27T14:05:00Z",
      "outcome": { "status": "ok" }
    }
  ]
}
```

**Status Codes:**
- `200 OK` — Success
- `404 Not Found` — Agent not found
- `500 Internal Server Error` — File system error

---

### 3. List Agent Sessions

```http
GET /api/agents/:id/sessions
```

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `active` | boolean | Only active sessions |
| `limit` | number | Max results (default: 50) |
| `offset` | number | Pagination offset |

**Response:**

```json
{
  "sessions": [ /* AgentSession array */ ],
  "total": 45
}
```

---

### 4. List Sub-agent Runs

```http
GET /api/subagents/runs
```

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter by status: `running`, `completed`, `failed`, `pending` |
| `parentAgentId` | string | Filter by parent agent |
| `since` | string | ISO timestamp — only runs after this time |
| `limit` | number | Max results (default: 100) |

**Response:**

```json
{
  "runs": [ /* SubAgentRun array */ ],
  "total": 150,
  "filters": {
    "status": "running",
    "since": "2026-03-27T00:00:00Z"
  }
}
```

---

### 5. Get Agent Hierarchy

```http
GET /api/agents/hierarchy
```

**Response:**

```json
{
  "root": {
    "id": "main",
    "name": "Chokdee",
    "status": "busy",
    "type": "coordinator",
    "depth": 0,
    "children": [
      {
        "id": "subagent-980bd1bb",
        "name": "Archie",
        "status": "running",
        "type": "sub-agent",
        "depth": 1,
        "children": []
      }
    ]
  }
}
```

---

## Server-Sent Events (SSE)

### Endpoint

```http
GET /api/events
```

**Headers:**

```
Accept: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

### Event Format

```
event: EVENT_TYPE
data: { "timestamp": 1774624362044, "payload": { ... } }

```

### Event Types

#### 1. AGENTS_CHANGED

Sent when any agent data changes (new agent, agent deleted, metadata updated).

```
event: AGENTS_CHANGED
data: { "timestamp": 1774624362044 }
```

**Client Action:** Refetch `/api/agents`

---

#### 2. AGENT_STATUS_CHANGED

Sent when an agent's computed status changes.

```
event: AGENT_STATUS_CHANGED
data: {
  "timestamp": 1774624362044,
  "payload": {
    "agentId": "main",
    "oldStatus": "idle",
    "newStatus": "busy",
    "reason": "New session activity"
  }
}
```

---

#### 3. SESSION_STARTED

Sent when a new session begins.

```
event: SESSION_STARTED
data: {
  "timestamp": 1774624362044,
  "payload": {
    "sessionId": "abc-123",
    "agentId": "main",
    "channel": "telegram"
  }
}
```

---

#### 4. SESSION_ENDED

Sent when a session ends.

```
event: SESSION_ENDED
data: {
  "timestamp": 1774624362044,
  "payload": {
    "sessionId": "abc-123",
    "agentId": "main",
    "duration": 300000
  }
}
```

---

#### 5. SUBAGENT_SPAWNED

Sent when a sub-agent is created.

```
event: SUBAGENT_SPAWNED
data: {
  "timestamp": 1774624362044,
  "payload": {
    "runId": "980bd1bb-faed-4ce7-9088-349a5ba33ff3",
    "parentAgentId": "main",
    "childSessionKey": "agent:main:subagent:...",
    "task": "Research architecture patterns"
  }
}
```

---

#### 6. SUBAGENT_COMPLETED

Sent when a sub-agent run completes.

```
event: SUBAGENT_COMPLETED
data: {
  "timestamp": 1774624362044,
  "payload": {
    "runId": "980bd1bb-faed-4ce7-9088-349a5ba33ff3",
    "parentAgentId": "main",
    "status": "ok",
    "resultPreview": "Architecture research complete..."
  }
}
```

---

#### 7. PING

Keepalive event sent every 30 seconds.

```
event: PING
data: { "timestamp": 1774624362044 }
```

---

## Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "AGENT_NOT_FOUND",
    "message": "Agent 'unknown-agent' not found",
    "details": {
      "agentId": "unknown-agent"
    }
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `AGENT_NOT_FOUND` | 404 | Agent ID does not exist |
| `SESSION_NOT_FOUND` | 404 | Session ID does not exist |
| `FILE_SYSTEM_ERROR` | 500 | Cannot read OpenClaw data files |
| `PARSE_ERROR` | 500 | Failed to parse agent metadata |
| `INVALID_FILTER` | 400 | Invalid query parameter |

---

## Client Implementation Notes

### React Query Integration

```typescript
// hooks/useAgents.ts
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { agentsApi } from './agentsApi';

export function useAgents(filters?: AgentFilters) {
  const queryClient = useQueryClient();
  
  // Subscribe to SSE
  useEffect(() => {
    const eventSource = new EventSource('/api/events');
    
    eventSource.addEventListener('AGENTS_CHANGED', () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    });
    
    return () => eventSource.close();
  }, [queryClient]);
  
  return useQuery({
    queryKey: ['agents', filters],
    queryFn: () => agentsApi.list(filters),
    refetchInterval: 30000, // Fallback polling
  });
}
```

### Fallback Polling

If SSE is blocked (some proxies/firewalls), clients should fall back to polling:

```typescript
// Automatic fallback with React Query
const { data } = useQuery({
  queryKey: ['agents'],
  queryFn: () => agentsApi.list(),
  refetchInterval: (query) => {
    // If SSE is connected, don't poll
    return isEventSourceConnected ? false : 30000;
  },
});
```

---

## Rate Limits

**MVP:** No rate limiting (local use only)

**Future:** 100 requests/minute per IP, burst 20

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-03-27 | Initial API design |
