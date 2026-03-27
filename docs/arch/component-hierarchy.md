# Agent Registry Component Hierarchy

## Overview

Text-based component tree for the Agent Registry screen. Components are organized by feature module with clear parent-child relationships.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              AgentRegistryScreen                             │
│                        (Feature container, route handler)                    │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        │                             │                             │
        ▼                             ▼                             ▼
┌───────────────┐           ┌─────────────────┐           ┌───────────────┐
│  Registry     │           │  AgentDetail    │           │  EmptyState   │
│  Toolbar      │           │  Sidebar        │           │  (No agents)  │
│  (Filters,    │           │  (Conditional)  │           └───────────────┘
│   view toggle)│           └─────────────────┘
└───────┬───────┘                      │
        │                              │
        ▼                              ▼
┌───────────────┐           ┌─────────────────┐
│ ViewSwitcher  │           │ AgentInfoCard   │
│ (Grid/List/   │           │ (Header,        │
│  Tree)        │           │  metadata)      │
└───────┬───────┘           └─────────────────┘
        │                              │
   ┌────┴────┬─────────────────────────┘
   │         │
   ▼         ▼
┌────────┐ ┌────────┐ ┌─────────────────┐
│ Agent  │ │ Agent  │ │ SessionList     │
│ Grid   │ │ List   │ │ (Recent activity)│
│ View   │ │ View   │ └─────────────────┘
└───┬────┘ └───┬────┘          │
    │          │               ▼
    │          │        ┌───────────────┐
    │          │        │ SessionItem   │
    │          │        │ (Activity log)│
    │          │        └───────────────┘
    │          │
    ▼          ▼
┌─────────────────┐
│   AgentCard     │◄──────────────────────────────┐
│  (Reusable      │                               │
│   container)    │                               │
└────────┬────────┘                               │
         │                                        │
    ┌────┴────┬──────────────┬──────────┐        │
    │         │              │          │        │
    ▼         ▼              ▼          ▼        │
┌────────┐ ┌────────┐ ┌──────────┐ ┌──────────┐  │
│Status  │ │Avatar  │ │AgentInfo │ │Action    │  │
│Badge   │ │(Emoji) │ │(Name,    │ │Buttons   │  │
│        │ │        │ │ role)    │ │(View,    │  │
│[online]│ │   🍀   │ │          │ │ Expand)  │  │
│[busy]  │ │        │ │ Chokdee  │ │          │  │
│[idle]  │ │        │ │Coordinator││          │  │
│[off]   │ │        │ │          │ │          │  │
└────────┘ └────────┘ └──────────┘ └──────────┘  │
                                                  │
                                                  │
┌─────────────────────────────────────────────────┘
│
▼
┌─────────────────┐
│ ExpandedCard    │
│ (Additional     │
│  details)       │
└────────┬────────┘
         │
    ┌────┴────┬──────────────┐
    │         │              │
    ▼         ▼              ▼
┌────────┐ ┌────────┐ ┌──────────┐
│Stats   │ │Current │ │Capabilities│
│Panel   │ │Task    │ │List        │
│        │ │        │ │            │
│Sessions│ │Research│ │• github    │
│• 45    │ │arch... │ │• weather   │
│Active  │ │        │ │• search    │
│• 3     │ │        │ │            │
└────────┘ └────────┘ └──────────┘


═══════════════════════════════════════════════════════════════════════════════
                              HIERARCHY TREE VIEW
═══════════════════════════════════════════════════════════════════════════════

AgentRegistryScreen (Page/Route)
├── RegistryToolbar
│   ├── ViewModeToggle [Grid | List | Tree]
│   ├── StatusFilter [All | Online | Busy | Offline]
│   ├── SearchInput
│   └── RefreshButton
│
├── ViewSwitcher (renders one of:)
│   ├── AgentGridView
│   │   └── AgentCard (×N)
│   │       ├── StatusBadge
│   │       ├── AgentAvatar
│   │       ├── AgentInfo
│   │       ├── ActionButtons
│   │       └── ExpandedCard (conditional)
│   │           ├── StatsPanel
│   │           ├── CurrentTask
│   │           └── CapabilityList
│   │
│   ├── AgentListView
│   │   └── AgentListItem (×N)
│   │       ├── StatusBadge
│   │       ├── AgentAvatar
│   │       ├── AgentInfo (compact)
│   │       └── LastSeen
│   │
│   └── AgentTreeView
│       └── AgentTreeNode (recursive)
│           ├── AgentCard (compact)
│           └── AgentTreeNode (×N children)
│
├── AgentDetailSidebar (slide-over, conditional)
│   ├── AgentInfoCard
│   │   ├── AgentAvatar (large)
│   │   ├── AgentHeader
│   │   ├── RoleBadge
│   │   └── MetadataPanel
│   ├── SessionList
│   │   └── SessionItem (×N)
│   ├── SubAgentRuns
│   │   └── RunItem (×N)
│   └── RawMetadata (collapsible)
│
└── EmptyState (conditional, when no agents)


═══════════════════════════════════════════════════════════════════════════════
                          SHARED UI COMPONENTS
═══════════════════════════════════════════════════════════════════════════════

components/ui/
├── Button
├── Card
├── Badge
├── Avatar
├── Icon
├── LoadingSpinner
├── Tooltip
└── EmptyState


═══════════════════════════════════════════════════════════════════════════════
                         DATA FLOW & HOOKS
═══════════════════════════════════════════════════════════════════════════════

features/agents/
├── hooks/
│   ├── useAgents()           → Returns: Agent[] + loading/error
│   ├── useAgent(id)          → Returns: Agent + details
│   ├── useAgentRealtime()    → Sets up SSE, triggers refetch
│   ├── useAgentHierarchy()   → Returns: tree structure
│   └── useAgentFilters()     → Returns: filter state + setters
│
├── api/
│   ├── agentsApi.ts          → HTTP client methods
│   └── agentsQueries.ts      → React Query configurations
│
└── utils/
    ├── deriveStatus.ts       → Compute status from session data
    ├── parseSoulMd.ts        → Parse SOUL.md files
    └── buildHierarchy.ts     → Build tree from flat list


═══════════════════════════════════════════════════════════════════════════════
                         STATE MANAGEMENT
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│                          STATE ARCHITECTURE                                 │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────┐  ┌───────────────────────────────────────┐
│      SERVER STATE               │  │         CLIENT STATE                  │
│  (TanStack Query)               │  │    (React useState)                   │
│                                 │  │                                       │
│  • agents[]                     │  │  • viewMode: 'grid' | 'list' | 'tree' │
│  • agentDetails                 │  │  • selectedAgentId: string | null     │
│  • sessions[]                   │  │  • expandedAgentIds: Set<string>      │
│  • subAgentRuns[]               │  │  • filters: AgentFilters              │
│  • hierarchy                    │  │  • showOffline: boolean               │
│                                 │  │  • searchQuery: string                │
│  Cached, background refetch     │  │                                       │
│  SSE invalidates automatically  │  │  Persisted to localStorage:           │
│                                 │  │  • viewMode                           │
│                                 │  │  • showOffline                        │
└─────────────────────────────────┘  └───────────────────────────────────────┘


QUERY KEYS (React Query):
─────────────────────────────────────────────────────────────────────────────
['agents']                    → List all agents
['agents', filters]           → Filtered agent list
['agent', id]                 → Single agent details
['agent', id, 'sessions']     → Agent sessions
['subagents', 'runs']         → Sub-agent runs
['hierarchy']                 → Agent tree structure


═══════════════════════════════════════════════════════════════════════════════
                          REAL-TIME FLOW
═══════════════════════════════════════════════════════════════════════════════

┌─────────────┐     SSE Event      ┌────────────────┐     ┌─────────────┐
│  File       │ ─────────────────► │  React Query   │ ──► │  UI Update  │
│  Watcher    │   AGENTS_CHANGED   │  Invalidation  │     │  (re-render)│
└─────────────┘                    └────────────────┘     └─────────────┘

OR (SSE blocked):

┌─────────────┐     30s interval   ┌────────────────┐     ┌─────────────┐
│  Poller     │ ─────────────────► │  React Query   │ ──► │  UI Update  │
│  (fallback) │                    │  Refetch       │     │  (re-render)│
└─────────────┘                    └────────────────┘     └─────────────┘


═══════════════════════════════════════════════════════════════════════════════
                         COMPONENT RESPONSIBILITIES
═══════════════════════════════════════════════════════════════════════════════

AgentRegistryScreen
  - Route/page entry point
  - Layout container (toolbar + main content)
  - Fetch agents on mount
  - Render empty state or content

RegistryToolbar
  - Control panel for filtering/sorting
  - View mode toggle (grid/list/tree)
  - Search input with debounce
  - Filter dropdowns

AgentCard
  - Visual representation of an agent
  - Status indicator
  - Expandable for more details
  - Click to open sidebar

AgentGridView
  - Responsive CSS Grid layout
  - 1 column (mobile) → 4 columns (desktop)
  - Gap spacing, padding

AgentListView
  - Vertical list layout
  - Compact agent info
  - Sortable columns

AgentTreeView
  - Recursive tree structure
  - Expand/collapse nodes
  - Indentation for hierarchy

AgentDetailSidebar
  - Slide-over panel (right side)
  - Detailed agent info
  - Session history
  - Sub-agent runs

StatusBadge
  - Color-coded status indicator
  - Green (online), Yellow (busy), Gray (offline)
  - Optional pulse animation for activity


═══════════════════════════════════════════════════════════════════════════════
                            FILE STRUCTURE
═══════════════════════════════════════════════════════════════════════════════

src/
├── features/agents/
│   ├── components/
│   │   ├── AgentRegistryScreen.tsx
│   │   ├── RegistryToolbar.tsx
│   │   ├── AgentCard.tsx
│   │   ├── AgentGridView.tsx
│   │   ├── AgentListView.tsx
│   │   ├── AgentListItem.tsx
│   │   ├── AgentTreeView.tsx
│   │   ├── AgentTreeNode.tsx
│   │   ├── AgentDetailSidebar.tsx
│   │   ├── AgentInfoCard.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── AgentAvatar.tsx
│   │   ├── StatsPanel.tsx
│   │   ├── CurrentTask.tsx
│   │   ├── CapabilityList.tsx
│   │   ├── SessionList.tsx
│   │   ├── SessionItem.tsx
│   │   ├── SubAgentRuns.tsx
│   │   ├── RunItem.tsx
│   │   ├── ViewModeToggle.tsx
│   │   ├── StatusFilter.tsx
│   │   ├── SearchInput.tsx
│   │   └── EmptyState.tsx
│   │
│   ├── hooks/
│   │   ├── useAgents.ts
│   │   ├── useAgent.ts
│   │   ├── useAgentRealtime.ts
│   │   ├── useAgentHierarchy.ts
│   │   └── useAgentFilters.ts
│   │
│   ├── api/
│   │   ├── agentsApi.ts
│   │   └── agentsQueries.ts
│   │
│   ├── utils/
│   │   ├── deriveStatus.ts
│   │   ├── parseSoulMd.ts
│   │   ├── parseAgentsMd.ts
│   │   └── buildHierarchy.ts
│   │
│   └── types/
│       └── agent.types.ts
│
└── components/ui/
    ├── Button.tsx
    ├── Card.tsx
    ├── Badge.tsx
    ├── Avatar.tsx
    ├── Icon.tsx
    ├── LoadingSpinner.tsx
    ├── Tooltip.tsx
    └── EmptyState.tsx
