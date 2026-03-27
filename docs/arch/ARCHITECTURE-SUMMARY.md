# Architecture Design Summary: Agent Registry

**Date:** 2026-03-27  
**Architect:** Archie  
**Feature:** Agent Registry (Epic 1 - MVP)

---

## What Was Designed

### 1. Architecture Decision Record (ADR)
**Location:** `docs/arch/adr-001-agent-registry.md`

Key decisions:
- **Data Access:** File system watcher + lightweight API server
- **Communication:** REST API + Server-Sent Events (SSE) for real-time
- **State Management:** TanStack Query (React Query) for server state
- **Data Model:** Normalized Agent entity with derived status
- **Component Structure:** Feature-based organization
- **Real-time:** File watchers trigger SSE broadcasts

### 2. TypeScript Interfaces
**Location:** `src/features/agents/types/agent.types.ts`

Comprehensive type definitions for:
- `Agent` entity with metadata and stats
- `AgentSession` for activity tracking
- `SubAgentRun` for sub-agent lifecycle
- `ActivityEvent` for the activity feed
- API request/response types
- Server-sent event types
- UI state types

### 3. API Contract
**Location:** `docs/arch/api-contract-agent-registry.md`

REST endpoints:
- `GET /api/agents` — List all agents
- `GET /api/agents/:id` — Get agent details
- `GET /api/agents/:id/sessions` — Get agent sessions
- `GET /api/subagents/runs` — Get sub-agent runs
- `GET /api/events` — SSE stream for real-time updates

### 4. Component Hierarchy
**Location:** `docs/arch/component-hierarchy.md`

Key components:
- `AgentRegistryScreen` — Main page container
- `RegistryToolbar` — Filters, view toggle, search
- `AgentCard` — Agent display (reusable)
- `AgentGridView` / `AgentListView` / `AgentTreeView` — Layout modes
- `AgentDetailSidebar` — Slide-over detail panel

### 5. State Management Approach

**Server State (TanStack Query):**
- Caching with background refetching
- Automatic cache invalidation via SSE
- Fallback polling (30s) if SSE blocked

**Client State (React useState):**
- View mode (grid/list/tree)
- Selected agent
- Expanded cards
- Filters and search
- Persisted to localStorage

---

## Open Questions for Apirak

### Critical (Need Answer Before Implementation)

1. **Where will the API server run?**
   - Option A: Separate Node.js process (localhost:3001)
   - Option B: Integrated into OpenClaw gateway
   - Option C: Cloudflare Worker (edge function)
   - *Impact: Affects deployment and setup complexity*

2. **How do we identify the "coordinator" agent?**
   - Is it always the "main" agent?
   - Should we look for a specific field in SOUL.md?
   - Should coordinator be configurable?

3. **What does "host" mean for agents?**
   - Current data shows all agents in `~/.openclaw/agents/`
   - Will there be remote agents in the future?
   - Should we include hostname in agent metadata?

### Important (Can Start Without, But Needed Soon)

4. **Cache strategy for parsed agent data?**
   - Re-parse on every request (simplest, slower)
   - In-memory cache with file watcher invalidation
   - TTL cache (e.g., 30 seconds)
   - *Recommendation: In-memory with watcher for MVP*

5. **Agent control actions in MVP?**
   - Should users be able to stop/restart agents from UI?
   - Should users be able to spawn sub-agents?
   - Or is read-only sufficient for MVP?
   - *Recommendation: Read-only for MVP, add controls in Phase 2*

6. **Retention for sub-agent runs?**
   - `runs.json` seems to keep history
   - Should we show all historical runs or limit (e.g., last 100)?
   - Should completed runs be archived/cleaned up?

### Nice to Have (Can Defer)

7. **Agent health indicators?**
   - What constitutes a "healthy" vs "unhealthy" agent?
   - Should we track error rates from sessions?
   - Should we show memory/CPU usage?

8. **Multi-user support?**
   - Is this dashboard personal (single user) or shared?
   - Should agents be scoped per-user or global?

9. **Mobile experience priority?**
   - Primary use: desktop/tablet monitoring?
   - Or should mobile be first-class?
   - *Current design assumes desktop-first with responsive fallback*

---

## Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Set up API server boilerplate
- [ ] Implement file parsers (SOUL.md, AGENTS.md)
- [ ] Build REST endpoints for agents list
- [ ] Create basic AgentCard component
- [ ] Implement Grid view

### Phase 2: Real-time (Week 1-2)
- [ ] Add file watchers
- [ ] Implement SSE endpoint
- [ ] Integrate React Query with SSE
- [ ] Add status indicators
- [ ] Implement List view

### Phase 3: Hierarchy (Week 2)
- [ ] Parse parent-child from runs.json
- [ ] Build Tree view component
- [ ] Implement AgentDetailSidebar
- [ ] Add session history display

### Phase 4: Polish (Week 3)
- [ ] Error states and loading skeletons
- [ ] Empty states
- [ ] Responsive design refinement
- [ ] Performance optimization

---

## Technical Debt Notes

**Intentional shortcuts for MVP:**
1. No authentication (assumes local/dashboard-only)
2. File watching may miss rapid changes (acceptable for monitoring, not control)
3. SSE has ~100ms latency vs WebSocket ~10ms (acceptable for MVP)
4. Agent status is derived heuristically from session activity (not explicit heartbeat)

**Track for future improvement:**
- Migrate to WebSockets if real-time requirements increase
- Add proper authentication/authorization
- Implement agent health monitoring with explicit heartbeats
- Cache parsed agent data in Redis/database for multi-instance deployments

---

## Dependencies to Add

```json
{
  "dependencies": {
    "@tanstack/react-query": "^5.x",
    "axios": "^1.x",
    "date-fns": "^3.x"
  },
  "devDependencies": {
    "express": "^4.x",
    "@types/express": "^4.x",
    "chokidar": "^3.x"
  }
}
```

---

## Next Steps

1. **Apirak reviews** this architecture and answers open questions
2. **Dev implements** Phase 1 (foundation) based on this design
3. **Archie reviews** implementation and adjusts design as needed
4. **Iterate** through phases with weekly check-ins

---

## Questions?

Ping Archie (me) or Chokdee if anything needs clarification!
