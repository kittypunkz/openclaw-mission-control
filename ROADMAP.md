# Mission Control - Product Roadmap

**Product:** OpenClaw Mission Control Dashboard  
**Owner:** Apirak  
**Coordinator:** Chokdee 🍀  
**Team:** Archie (Architect), Dev (Full Stack)  
**Last Updated:** 2026-03-27

---

## 🎯 Product Vision

Enable AI agents to work autonomously while keeping humans informed and in control through a centralized mission control interface.

**Core Value Proposition:**
- See all agent activity at a glance
- Track project progress without micromanagement
- Enable true "set and forget" autonomous operation
- Maintain visibility and control when needed

---

## 📊 MVP Scope

**Goal:** Deliver a working dashboard that displays agent information and basic project tracking.

**Time Estimate:** 2-3 weeks

---

## 🗺️ Roadmap

### Phase 1: Foundation (MVP) - Week 1-3
**Goal:** Core dashboard with Agent Organization and basic project visibility

**Epic 1: Agent Organization (Team Screen)**
- Epic 2: Project Tracking (Basic)
- Epic 3: Real-time Activity Feed
- Epic 4: Dashboard Foundation

### Phase 2: Intelligence - Week 4-6
**Goal:** Autonomous operation modes and smart features

- Epic 5: Autonomy Control System
- Epic 6: Mission Calendar
- Epic 7: Checkpoint & Resume

### Phase 3: Polish - Week 7-8
**Goal:** Memory, docs, and advanced features

- Epic 8: Memory Browser
- Epic 9: Document Center
- Epic 10: Advanced Dashboard Features

---

## 📋 MVP Epics & User Stories

---

### 🏗️ Epic 1: Agent Organization (Team Screen)
**Goal:** Visualize all agents, their roles, and current status

#### User Stories:

**US-1.1: View All Agents**
```
As a user, I want to see a list/grid of all my agents
So that I know what AI resources I have available

Acceptance Criteria:
- Display all agents from ~/.openclaw/agents/
- Show agent name, role, status (online/offline/busy)
- Show which host/device each agent runs on
- Display agent emoji/avatar if configured
```

**US-1.2: Agent Role Display**
```
As a user, I want to see each agent's defined role
So that I understand what each agent is responsible for

Acceptance Criteria:
- Read role from agent's SOUL.md or AGENTS.md
- Display role description
- Show capability tags (skills, tools available)
- Visual indicator for agent type (main/sub-agent)
```

**US-1.3: Agent Status Real-time**
```
As a user, I want to see real-time agent status
So that I know which agents are actively working

Acceptance Criteria:
- Online/offline indicator
- Current activity (if any) - "Processing Task X"
- Last seen timestamp
- Health indicator (errors, warnings)
```

**US-1.4: Agent Hierarchy View**
```
As a user, I want to see parent-child relationships between agents
So that I understand the agent organization structure

Acceptance Criteria:
- Tree/org-chart view showing coordinator → sub-agents
- Visual distinction between main agents and sub-agents
- Expand/collapse sub-agent lists
- Show task assignments per agent
```

**US-1.5: Mission Statement Display**
```
As a user, I want to see the overarching Mission Statement prominently
So that all agent work stays aligned with my goals

Acceptance Criteria:
- Display mission statement from config or dedicated file
- Editable inline (optional for MVP)
- Visible on all screens (persistent header)
```

**Technical Notes:**
- Data source: `~/.openclaw/agents/*/`, `~/.openclaw/subagents/runs.json`
- Update frequency: Every 30 seconds or on WebSocket event
- Visual style: Card grid or org-chart tree

---

### 📊 Epic 2: Project Tracking (Basic)
**Goal:** Track high-level projects and their progress

#### User Stories:

**US-2.1: Create Project**
```
As a user, I want to create a new project
So that I can organize related agent work

Acceptance Criteria:
- Project name, description
- Optional: deadline, priority
- Assign to specific agent(s)
- Project gets unique ID
```

**US-2.2: View Project List**
```
As a user, I want to see all my projects
So that I can track what's being worked on

Acceptance Criteria:
- List view with project name, status, progress %
- Filter by status (active, completed, paused)
- Sort by priority, date, name
- Quick stats (total projects, completed this week)
```

**US-2.3: Project Detail View**
```
As a user, I want to see detailed information about a project
So that I understand its current state

Acceptance Criteria:
- Project overview (name, description, dates)
- Associated agents working on it
- Linked documents and memories
- Recent activity log
- Progress indicator
```

**US-2.4: Project Status Kanban**
```
As a user, I want to see projects in a Kanban board
So that I can visualize workflow stages

Acceptance Criteria:
- Columns: Backlog → In Progress → Review → Complete
- Drag projects between columns
- Color coding by priority
- Quick view of tasks per project
```

**US-2.5: Basic Progress Tracking**
```
As a user, I want to see project progress percentage
So that I know how close to completion we are

Acceptance Criteria:
- Manual progress slider (0-100%)
- Or auto-calculate from completed tasks
- Visual progress bar
- Estimated completion date
```

**Technical Notes:**
- Data storage: `memory/projects/*.json` (new schema)
- Schema: `{ id, name, description, status, progress, agents[], createdAt, updatedAt }`

---

### 📡 Epic 3: Real-time Activity Feed
**Goal:** Live view of what agents are doing right now

#### User Stories:

**US-3.1: Activity Stream**
```
As a user, I want to see a live feed of agent activities
So that I can monitor what's happening in real-time

Acceptance Criteria:
- Chronological list of recent actions
- Show agent name, action type, timestamp
- Link to relevant context (session, file, project)
- Auto-update every 10-30 seconds
```

**US-3.2: Filter Activity**
```
As a user, I want to filter the activity feed
So that I can focus on specific agents or action types

Acceptance Criteria:
- Filter by agent
- Filter by action type (chat, tool call, file write, etc.)
- Filter by time range
- Search within activities
```

**US-3.3: Activity Detail**
```
As a user, I want to click on an activity to see details
So that I can understand what exactly happened

Acceptance Criteria:
- Expandable activity cards
- Show full context (prompt, response, files affected)
- Link to session transcript
- Show cost/tokens used (if available)
```

**Technical Notes:**
- Data source: Session JSONL files, real-time via Gateway WebSocket
- Retention: Last 100 activities or 24 hours (configurable)

---

### 🎨 Epic 4: Dashboard Foundation
**Goal:** Core UI infrastructure and navigation

#### User Stories:

**US-4.1: Responsive Layout**
```
As a user, I want the dashboard to work on desktop and tablet
So that I can monitor from different devices

Acceptance Criteria:
- Responsive grid layout
- Sidebar navigation (collapsible on mobile)
- Consistent header across all screens
```

**US-4.2: Navigation Menu**
```
As a user, I want clear navigation between screens
So that I can access different features easily

Acceptance Criteria:
- Sidebar menu with all 6 screen links
- Active state indication
- Icons + labels
- Collapsible on smaller screens
```

**US-4.3: Dark/Light Mode**
```
As a user, I want to choose between dark and light themes
So that the dashboard is comfortable to view

Acceptance Criteria:
- Toggle button in header
- Persist preference
- System preference detection
- All screens support both themes
```

**US-4.4: Dashboard Home**
```
As a user, I want a dashboard home with key metrics
So that I can see important information at a glance

Acceptance Criteria:
- Summary cards (active agents, projects in progress, recent alerts)
- Quick links to common actions
- Recent activity preview
- System health indicator
```

---

## 🚫 Out of Scope (Post-MVP)

These features are planned but NOT in MVP:

- **Epic 5: Autonomy Control System** (Phase 2)
  - Autonomy mode sliders (co-pilot/supervised/auto-pilot)
  - Budget controls and alerts
  - Circuit breakers
  - Smart escalation rules

- **Epic 6: Mission Calendar** (Phase 2)
  - Cron job visualization
  - Schedule view
  - Dependency mapping

- **Epic 7: Checkpoint & Resume** (Phase 2)
  - Structured checkpoint schema
  - Resume tokens
  - Pause/resume controls

- **Epic 8: Memory Browser** (Phase 3)
  - Full memory search
  - Semantic search
  - Memory organization tools

- **Epic 9: Document Center** (Phase 3)
  - Document categorization
  - Version history
  - Review queues

- **Epic 10: Advanced Features** (Phase 3)
  - Multi-user collaboration
  - Mobile app
  - Custom widgets
  - API for external integrations

---

## 📅 MVP Timeline

| Week | Focus | Deliverables |
|------|-------|--------------|
| Week 1 | Foundation | Dashboard shell, navigation, theming, layout |
| Week 2 | Agent Org + Activity | Agent registry, status display, real-time feed |
| Week 3 | Project Tracking | Project CRUD, Kanban board, basic progress |

---

## 🎯 MVP Success Criteria

The MVP is successful when:

1. ✅ User can see all agents and their status
2. ✅ User can create and track projects
3. ✅ User sees real-time activity feed
4. ✅ Dashboard is responsive and visually consistent
5. ✅ Data persists across sessions
6. ✅ Deployment is automated (push to deploy)

---

## 📝 Next Steps

1. **Review & Approve:** Apirak reviews this plan
2. **Architecture Design:** Archie designs data models and APIs for MVP epics
3. **Implementation:** Dev builds features in priority order
4. **Testing:** Validate each user story
5. **Deploy:** MVP goes live

---

*"The claw is the law"* 🦞
