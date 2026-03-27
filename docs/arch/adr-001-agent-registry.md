# ADR-001: Agent Registry Architecture

## Status
**Proposed**

## Context

The Mission Control Dashboard needs an Agent Registry screen (Epic 1 in ROADMAP.md) that displays:
- All agents and their roles
- Real-time status (online/offline/busy)
- Agent hierarchy (coordinator → sub-agents)
- Activity information

### Data Sources Available

1. **`~/.openclaw/agents/*/`** — Agent directories containing:
   - `SOUL.md` / `AGENTS.md` — Agent identity, role, capabilities
   - `sessions/` — Session JSONL files showing activity
   - `sessions/sessions.json` — Session mappings

2. **`~/.openclaw/subagents/runs.json`** — Sub-agent tracking with:
   - Run ID, status, timestamps
   - Parent-child relationships
   - Task descriptions

3. **`openclaw sessions list`** — CLI for active sessions (not available via direct API)

### Constraints

- MVP timeline: 1-3 weeks
- Must work with existing OpenClaw data structures
- No changes to OpenClaw core
- Dashboard is a separate React app that needs to read from the filesystem

## Decision

### 1. Data Access Layer: File System Watcher + API Server

**Decision:** Use a lightweight Node.js/Express API server that:
- Reads from OpenClaw data files on-demand
- Implements file watchers for real-time updates
- Exposes REST API to the React frontend

**Rationale:**
- Browser cannot directly access filesystem for security reasons
- REST API is simplest to implement and debug
- File watching gives us "real-time" feel without WebSocket complexity for MVP

**Rejected alternatives:**
- **WebSocket-only:** Too complex for MVP; REST can be enhanced later
- **Direct file access from browser:** Impossible due to security sandbox
- **Polling only:** Acceptable fallback but file watching is more responsive

### 2. Communication Protocol: REST API with Server-Sent Events (SSE)

**Decision:** Use REST for requests + SSE for real-time push updates

**Rationale:**
- REST is familiar, debuggable via browser dev tools
- SSE is simpler than WebSockets (one-way, auto-reconnect, HTTP-based)
- We only need server→client push for updates (no client→server streaming)

**Endpoints:**
```
GET    /api/agents              # List all agents
GET    /api/agents/:id          # Get agent details
GET    /api/agents/:id/sessions # Get agent sessions
GET    /api/subagents/runs      # Get sub-agent runs
GET    /api/events              # SSE stream for real-time updates
```

### 3. State Management: React Query (TanStack Query)

**Decision:** Use TanStack Query for server state management

**Rationale:**
- Handles caching, background refetching, and loading states
- Works seamlessly with REST APIs
- Built-in optimistic updates and error handling
- No need for Redux/Zustand for MVP

**Local UI state:** React `useState` for:
- Selected view mode (grid/list)
- Expanded/collapsed agent cards
- Filter/search text

### 4. Data Model: Normalized Agent Entity

**Decision:** Treat agents as first-class entities with derived status

**Agent Entity:**
```typescript
interface Agent {
  id: string;                    // Directory name (e.g., "main")
  name: string;                  // From SOUL.md or AGENTS.md
  role: string;                  // Role description
  emoji: string;                 // Visual identifier
  status: AgentStatus;           // online | offline | busy | idle
  type: AgentType;               // main | sub-agent
  capabilities: string[];        // Skills/tools available
  host?: string;                 // Where agent runs
  lastSeenAt: Date;              // From session activity
  currentTask?: string;          // From latest session
  parentAgentId?: string;        // For sub-agents
  metadata: AgentMetadata;       // Parsed from SOUL.md
}
```

**Status Derivation:**
- `online` = Has active session within last 5 minutes
- `busy` = Has session with recent tool calls
- `idle` = Has session but no recent activity
- `offline` = No recent session activity

### 5. Component Architecture: Feature-Based Structure

**Decision:** Organize by feature, not by type

```
src/
├── features/
│   └── agents/
│       ├── api/
│       │   ├── agentsApi.ts       # API calls
│       │   └── agentsQueries.ts   # React Query hooks
│       ├── components/
│       │   ├── AgentCard.tsx      # Individual agent display
│       │   ├── AgentGrid.tsx      # Grid layout
│       │   ├── AgentList.tsx      # List layout
│       │   ├── AgentStatus.tsx    # Status indicator
│       │   └── AgentHierarchy.tsx # Tree/org-chart view
│       ├── hooks/
│       │   └── useAgentRealtime.ts # SSE hook
│       ├── types/
│       │   └── agent.types.ts     # TypeScript interfaces
│       └── utils/
│           ├── parseSoulMd.ts     # SOUL.md parser
│           └── deriveStatus.ts    # Status calculation
├── components/
│   └── ui/                        # Shared UI primitives
├── lib/
│   └── apiClient.ts               # Axios/fetch setup
└── types/
    └── global.d.ts
```

**Rationale:**
- Co-location of related code
- Easier to find and modify features
- Scales better as dashboard grows

### 6. Real-Time Updates: File Watchers → SSE

**Decision:** Server watches key files, broadcasts changes via SSE

**Files to watch:**
- `~/.openclaw/subagents/runs.json` — Sub-agent lifecycle
- `~/.openclaw/agents/*/sessions/sessions.json` — Session changes
- `~/.openclaw/agents/*/*.md` — Agent definition changes

**Implementation:**
```typescript
// Server-side
import { watch } from 'fs';

watch(runsJsonPath, () => {
  broadcast({ type: 'AGENTS_CHANGED' });
});
```

**Client receives:**
```typescript
event: AGENTS_CHANGED
data: { timestamp: number }
```

Client then refetches via React Query.

## Consequences

### Positive

- **Simple architecture:** REST + SSE is well-understood
- **Fast to implement:** Can have working MVP in days
- **Scalable path:** Can upgrade to WebSockets later if needed
- **Works with existing data:** No OpenClaw changes required
- **Good dev experience:** Easy to debug API calls

### Negative

- **File watching reliability:** May miss rapid changes
- **Server required:** Need to run backend alongside frontend
- **Not truly real-time:** SSE has ~100ms latency vs WebSocket ~10ms
- **Polling fallback needed:** Some environments may block SSE

### Mitigations

- Add polling fallback (30s interval) for SSE-blocked environments
- Implement retry logic for file watcher failures
- Document that this is MVP architecture, subject to change

## Implementation Phases

### Phase 1: Basic API (Week 1)
- [ ] File parser for SOUL.md / AGENTS.md
- [ ] REST endpoints: GET /api/agents, GET /api/agents/:id
- [ ] Basic AgentCard component
- [ ] Simple grid layout

### Phase 2: Real-time (Week 1-2)
- [ ] File watchers on server
- [ ] SSE endpoint
- [ ] React Query integration
- [ ] Status indicators

### Phase 3: Hierarchy (Week 2)
- [ ] Parse parent-child from runs.json
- [ ] AgentHierarchy tree view
- [ ] Sub-agent grouping

### Phase 4: Polish (Week 3)
- [ ] Error handling
- [ ] Loading states
- [ ] Empty states
- [ ] Responsive design

## Decisions Made (Post-Review)

### 1. API Server Location: Integrated with OpenClaw Gateway
**Decision:** The API server will be integrated into OpenClaw Gateway, not a separate process.

**Rationale:** 
- Apirak wants OpenClaw and Mission Control to "sync together"
- Single deployment point (deploy OpenClaw → dashboard works)
- Shared authentication and configuration
- Simpler for MVP

**Implementation:** Extend OpenClaw Gateway with REST endpoints for agent data.

### 2. Coordinator Agent: Chokdee
**Decision:** Chokdee (the main agent Apirak is talking to) is designated as the coordinator agent.

**Implementation:** 
- Mark agent with `role: 'coordinator'` in UI
- Display prominently in hierarchy
- All other agents report to coordinator

### 3. Host Field: System Hostname
**Decision:** "Host" = the machine/device hostname where the agent runs.

**Implementation:** 
- Use `os.hostname()` or equivalent
- Display as "MacBook-Pro" or "VPS-01" etc.
- For MVP, assume single-host deployment

## Open Questions

1. Should we cache parsed agent data in memory or re-parse on every request?
2. What's the retention policy for sub-agent runs? (affects historical view)
3. Should we support agent control actions (stop, restart) in MVP?

## Related Decisions

- [ADR-002: Project Tracking Data Model] (to be written)
- [ADR-003: Activity Feed Architecture] (to be written)

## References

- [ROADMAP.md - Epic 1: Agent Organization](../ROADMAP.md)
- [User Stories US-1.1 through US-1.5](../ROADMAP.md#epic-1-agent-organization-team-screen)
- OpenClaw Agent Directory Structure: `~/.openclaw/agents/`
