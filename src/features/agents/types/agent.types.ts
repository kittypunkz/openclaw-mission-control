/**
 * Agent Registry Type Definitions
 * 
 * These types represent the data model for the Agent Registry feature.
 * They map to OpenClaw's filesystem structure and the API contract.
 */

// ============================================================================
// Enums and Constants
// ============================================================================

export type AgentStatus = 'online' | 'offline' | 'busy' | 'idle' | 'unknown';

export type AgentType = 'main' | 'sub-agent' | 'coordinator';

export type RunStatus = 'running' | 'completed' | 'failed' | 'pending';

// ============================================================================
// Core Agent Entity
// ============================================================================

/**
 * Primary Agent entity representing an OpenClaw agent
 */
export interface Agent {
  /** Unique identifier (directory name, e.g., "main") */
  id: string;
  
  /** Display name from SOUL.md or AGENTS.md */
  name: string;
  
  /** Role description (e.g., "Software Architect") */
  role: string;
  
  /** Emoji/avatar identifier */
  emoji: string;
  
  /** Current computed status */
  status: AgentStatus;
  
  /** Agent classification */
  type: AgentType;
  
  /** Skills/tools this agent has access to */
  capabilities: string[];
  
  /** Host/device where agent runs (if known) */
  host?: string;
  
  /** Last activity timestamp */
  lastSeenAt: string; // ISO 8601
  
  /** Current task description (if any) */
  currentTask?: string;
  
  /** For sub-agents: parent agent ID */
  parentAgentId?: string;
  
  /** Parsed metadata from SOUL.md */
  metadata: AgentMetadata;
  
  /** Session statistics */
  stats: AgentStats;
}

/**
 * Metadata parsed from SOUL.md and AGENTS.md
 */
export interface AgentMetadata {
  /** Raw SOUL.md content (for display) */
  soulContent?: string;
  
  /** Raw AGENTS.md content (for display) */
  agentsContent?: string;
  
  /** Vibe/personality description */
  vibe?: string;
  
  /** Boundaries/preferences */
  boundaries?: string[];
  
  /** Parsed capabilities from skills */
  skills?: SkillInfo[];
}

/**
 * Skill information from available_skills
 */
export interface SkillInfo {
  name: string;
  description: string;
  location?: string;
}

/**
 * Agent usage statistics
 */
export interface AgentStats {
  /** Total sessions count */
  totalSessions: number;
  
  /** Active sessions count */
  activeSessions: number;
  
  /** Total sub-agents spawned (if main agent) */
  totalSubAgentsSpawned?: number;
  
  /** Completed tasks count (derived from sessions) */
  completedTasks: number;
  
  /** First seen timestamp */
  firstSeenAt: string;
  
  /** Last 24h activity count */
  recentActivityCount: number;
}

// ============================================================================
// Session and Activity
// ============================================================================

/**
 * OpenClaw session information
 */
export interface AgentSession {
  /** Session ID (UUID) */
  id: string;
  
  /** Session key (e.g., "agent:main:telegram:direct:...") */
  sessionKey: string;
  
  /** Associated agent ID */
  agentId: string;
  
  /** Channel type */
  channel: string;
  
  /** Session state */
  state: SessionState;
  
  /** Creation timestamp */
  createdAt: string;
  
  /** Last activity timestamp */
  updatedAt: string;
  
  /** Whether session is currently active */
  isActive: boolean;
  
  /** Session file path */
  filePath: string;
  
  /** Message count (approximate) */
  messageCount: number;
}

export type SessionState = 
  | 'active' 
  | 'idle' 
  | 'paused' 
  | 'ended' 
  | 'compacted';

/**
 * Activity event from session logs
 */
export interface ActivityEvent {
  /** Event ID */
  id: string;
  
  /** Associated agent ID */
  agentId: string;
  
  /** Session ID */
  sessionId: string;
  
  /** Event type */
  type: ActivityType;
  
  /** Human-readable description */
  description: string;
  
  /** Timestamp */
  timestamp: string;
  
  /** Associated tool/session/file references */
  references?: ActivityReference[];
  
  /** Raw event data (for detail view) */
  raw?: unknown;
}

export type ActivityType = 
  | 'tool_call'
  | 'file_write'
  | 'file_read'
  | 'message_sent'
  | 'subagent_spawned'
  | 'subagent_completed'
  | 'session_started'
  | 'session_ended'
  | 'error';

export interface ActivityReference {
  type: 'file' | 'session' | 'tool' | 'agent' | 'url';
  id: string;
  label: string;
}

// ============================================================================
// Sub-agent Tracking
// ============================================================================

/**
 * Sub-agent run from runs.json
 */
export interface SubAgentRun {
  /** Run ID */
  runId: string;
  
  /** Child session key */
  childSessionKey: string;
  
  /** Controller (parent) session */
  controllerSessionKey: string;
  
  /** Who requested the sub-agent */
  requesterSessionKey: string;
  
  /** Origin channel */
  origin: {
    channel: string;
    to: string;
    accountId: string;
  };
  
  /** Task description */
  task: string;
  
  /** Run status */
  status: RunStatus;
  
  /** Agent/label that was run */
  label: string;
  
  /** Model used */
  model: string;
  
  /** Timestamps */
  createdAt: string;
  startedAt?: string;
  endedAt?: string;
  
  /** Outcome information */
  outcome?: {
    status: 'ok' | 'error' | 'timeout';
    result?: string;
    error?: string;
  };
  
  /** Computed parent agent ID */
  parentAgentId: string;
  
  /** Computed child agent ID */
  childAgentId?: string;
}

// ============================================================================
// Hierarchy and Relationships
// ============================================================================

/**
 * Agent with its children (for tree view)
 */
export interface AgentHierarchyNode extends Agent {
  /** Direct child agents */
  children: AgentHierarchyNode[];
  
  /** Depth in tree (0 = root) */
  depth: number;
  
  /** Whether node is expanded in UI */
  isExpanded?: boolean;
}

/**
 * Relationship between agents
 */
export interface AgentRelationship {
  /** Parent agent ID */
  parentId: string;
  
  /** Child agent ID */
  childId: string;
  
  /** Relationship type */
  type: 'spawned' | 'delegated' | 'coordinated';
  
  /** When relationship was established */
  createdAt: string;
  
  /** Associated run/task */
  runId?: string;
}

// ============================================================================
// API Request/Response Types
// ============================================================================

/**
 * GET /api/agents response
 */
export interface ListAgentsResponse {
  agents: Agent[];
  total: number;
  updatedAt: string;
}

/**
 * GET /api/agents/:id response
 */
export interface GetAgentResponse {
  agent: Agent;
  sessions: AgentSession[];
  recentRuns?: SubAgentRun[];
}

/**
 * GET /api/agents/:id/sessions response
 */
export interface ListAgentSessionsResponse {
  sessions: AgentSession[];
  total: number;
}

/**
 * GET /api/subagents/runs response
 */
export interface ListSubAgentRunsResponse {
  runs: SubAgentRun[];
  total: number;
  filters: {
    status?: RunStatus;
    parentAgentId?: string;
    since?: string;
  };
}

/**
 * Query parameters for filtering
 */
export interface AgentFilters {
  status?: AgentStatus;
  type?: AgentType;
  search?: string;
  sortBy?: 'name' | 'lastSeen' | 'status';
  sortOrder?: 'asc' | 'desc';
}

// ============================================================================
// Real-time Events
// ============================================================================

/**
 * Server-Sent Event types
 */
export type ServerEventType = 
  | 'AGENTS_CHANGED'
  | 'AGENT_STATUS_CHANGED'
  | 'SESSION_STARTED'
  | 'SESSION_ENDED'
  | 'SUBAGENT_SPAWNED'
  | 'SUBAGENT_COMPLETED'
  | 'PING';

/**
 * Base server event
 */
export interface ServerEvent {
  type: ServerEventType;
  timestamp: number;
  payload?: unknown;
}

/**
 * Agent status change event
 */
export interface AgentStatusChangedEvent extends ServerEvent {
  type: 'AGENT_STATUS_CHANGED';
  payload: {
    agentId: string;
    oldStatus: AgentStatus;
    newStatus: AgentStatus;
    reason?: string;
  };
}

/**
 * Sub-agent spawned event
 */
export interface SubAgentSpawnedEvent extends ServerEvent {
  type: 'SUBAGENT_SPAWNED';
  payload: {
    runId: string;
    parentAgentId: string;
    childSessionKey: string;
    task: string;
  };
}

// ============================================================================
// UI State Types
// ============================================================================

/**
 * View mode for agent registry
 */
export type ViewMode = 'grid' | 'list' | 'tree';

/**
 * UI state for agent registry screen
 */
export interface AgentRegistryState {
  /** Current view mode */
  viewMode: ViewMode;
  
  /** Selected agent ID (for detail view) */
  selectedAgentId?: string;
  
  /** Expanded agent IDs in tree view */
  expandedAgentIds: Set<string>;
  
  /** Current filters */
  filters: AgentFilters;
  
  /** Whether to show offline agents */
  showOffline: boolean;
  
  /** Auto-refresh enabled */
  autoRefresh: boolean;
}

// ============================================================================
// Raw Data Sources (Internal)
// ============================================================================

/**
 * Raw session entry from sessions.json
 */
export interface RawSessionEntry {
  sessionId: string;
  updatedAt: number;
  systemSent: boolean;
  abortedLastRun: boolean;
  chatType: string;
  lastChannel: string;
  sessionFile: string;
  compactionCount: number;
  [key: string]: unknown;
}

/**
 * Raw run entry from runs.json
 */
export interface RawRunEntry {
  runId: string;
  childSessionKey: string;
  controllerSessionKey: string;
  requesterSessionKey: string;
  requesterOrigin: {
    channel: string;
    to: string;
    accountId: string;
  };
  task: string;
  cleanup: string;
  expectsCompletionMessage: boolean;
  spawnMode: string;
  label: string;
  model: string;
  workspaceDir: string;
  runTimeoutSeconds: number;
  createdAt: number;
  startedAt?: number;
  endedAt?: number;
  archiveAtMs?: number;
  cleanupHandled: boolean;
  outcome?: {
    status: string;
  };
  [key: string]: unknown;
}

/**
 * Parsed SOUL.md structure
 */
export interface ParsedSoulMd {
  name?: string;
  role?: string;
  vibe?: string;
  emoji?: string;
  boundaries?: string[];
  raw: string;
}

/**
 * Parsed AGENTS.md structure
 */
export interface ParsedAgentsMd {
  name?: string;
  role?: string;
  team?: string;
  responsibilities?: string[];
  raw: string;
}
