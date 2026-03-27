# Development Workflow - Mission Control Team

**Version:** 1.0  
**Last Updated:** 2026-03-27  
**Team:** Chokdee (Coordinator), Archie (Architect), Dev (Full Stack)

---

## 🔄 Workflow Overview

```
Requirements → Architecture → Implementation → Review → Deploy
     ↑                                              ↓
     └────────────── Iteration ←────────────────────┘
```

**Principles:**
- Design before building (Archie first, Dev second)
- Small, reviewable increments
- Continuous deployment
- Document decisions

---

## 📋 Phase-by-Phase Workflow

### Phase 1: Requirements Clarification (Chokdee + Apirak)

**Who:** Chokdee coordinates, Apirak decides  
**Duration:** 5-15 minutes per feature  
**Output:** Clear task definition

**Process:**
1. Apirak describes what they want (or approves my proposal)
2. Chokdee asks clarifying questions:
   - What's the priority?
   - Any constraints?
   - What's the definition of done?
3. Chokdee writes concise task description

**Example Output:**
```
Task: Build Agent Registry Screen
Priority: High
Requirements:
- Display all agents from ~/.openclaw/agents/
- Show name, role, status (online/offline/busy)
- Card grid layout, responsive
Definition of Done: Screen renders with real data, responsive on mobile
```

---

### Phase 2: Architecture Design (Archie)

**Who:** Archie (Software Architect)  
**Duration:** 15-45 minutes  
**Output:** Architecture spec + ADR

**Process:**
1. Chokdee spawns Archie with task context
2. Archie analyzes requirements and existing code
3. Archie designs:
   - Data models (TypeScript interfaces)
   - API contracts (if backend needed)
   - Component structure
   - State management approach
4. Archie writes Architecture Decision Record (ADR)
5. Archie hands off to Dev

**Example Output:**
```markdown
# ADR-001: Agent Registry Data Model

## Decision
Use file-system watcher + caching layer

## Data Model
interface Agent {
  id: string;
  name: string;
  role: string;
  status: 'online' | 'offline' | 'busy';
  host: string;
  lastSeen: Date;
}

## API Design
GET /api/agents → Agent[]
WebSocket: agent:status events

## Trade-offs
- File watcher vs Polling: Watcher is real-time but uses more resources
- Chose watcher because immediate updates matter for monitoring
```

---

### Phase 3: Implementation (Dev)

**Who:** Dev (Full Stack Developer)  
**Duration:** 30-90 minutes per feature  
**Output:** Working code + tests

**Process:**
1. Chokdee spawns Dev with Archie's spec
2. Dev reads architecture docs
3. Dev implements:
   - Frontend components (React/TypeScript)
   - Backend APIs (if needed)
   - Data fetching and state management
   - Basic error handling
   - Responsive styling
4. Dev writes tests (optional for MVP, but preferred)
5. Dev commits with descriptive messages
6. Dev reports completion

**Example Output:**
```
✅ Implemented AgentRegistry component
- AgentCard subcomponent with status indicators
- useAgents hook with file watcher
- Responsive grid layout
- Dark/light mode support
- Commits: 3 (initial, styling, responsive)
```

---

### Phase 4: Review & Integration (Chokdee)

**Who:** Chokdee  
**Duration:** 10-20 minutes  
**Output:** Merged code or revision request

**Process:**
1. Chokdee reviews Dev's implementation:
   - Check against Archie's spec
   - Test functionality
   - Review code quality
   - Verify responsive design
2. If issues found → send back to Dev with feedback
3. If good → merge, commit, push to GitHub
4. Trigger Cloudflare deployment

**Decision Matrix:**
| Review Result | Action |
|---------------|--------|
| ✅ Perfect | Merge, deploy |
| ⚠️ Minor issues | Fix myself or quick Dev iteration |
| ❌ Major issues | Back to Dev with feedback |
| 🤔 Design issue | Back to Archie for re-design |

---

### Phase 5: Deployment (Automated + Chokdee)

**Who:** GitHub Actions (ideal) or Chokdee (manual)  
**Duration:** 2-5 minutes  
**Output:** Live feature

**Process:**
1. Code pushed to GitHub
2. Cloudflare Pages auto-builds (or manual `wrangler deploy`)
3. Chokdee verifies deployment
4. Chokdee shows Apirak the result
5. Apirak approves or requests changes

---

## 🔄 Iteration Loop

**When Apirak wants changes:**
1. Apirak describes what needs to change
2. Chokdee decides: Quick fix (Dev) or Re-design (Archie)?
3. Small changes → Dev directly
4. Big changes → Back to Archie for revised architecture
5. Repeat until Apirak is satisfied

---

## 📝 Communication Patterns

### Daily Standup (Optional)
- Chokdee summarizes progress
- Apirak checks in on blockers
- Adjust priorities if needed

### Task Assignment Format
```
[ASSIGNMENT]
To: Archie
Task: Design data model for Project Tracking
Context: User wants Kanban board, see ROADMAP.md Epic 2
Priority: High
Deadline: End of today
```

### Completion Report Format
```
[COMPLETE]
By: Dev
Task: Agent Registry screen
What: Built responsive grid showing all agents with status
Files: AgentRegistry.tsx, useAgents.ts, AgentCard.tsx
Commits: a1b2c3d, e4f5g6h
URL: https://openclaw-mission-control-4dl.pages.dev/agents
Notes: Used file watcher, updates every 30 seconds
```

---

## 🚨 Escalation Rules

**When to escalate to Apirak:**
- Architecture decisions with trade-offs (Archie recommends, Apirak decides)
- Scope changes (add/remove features)
- Technical blockers (can't be solved by team)
- Timeline concerns (feature taking too long)

**When Chokdee decides:**
- Minor implementation details
- Code style choices
- Which agent to assign next task
- Whether to iterate or move on

---

## 📊 Sprint Rhythm (MVP)

**Week Structure:**
- **Monday:** Sprint planning (pick week's features)
- **Daily:** Chokdee coordinates work, reports progress
- **Friday:** Demo to Apirak, gather feedback, plan next week

**Per-Feature Flow:**
1. Requirements (5-15 min)
2. Architecture (15-45 min)
3. Implementation (30-90 min)
4. Review (10-20 min)
5. Deploy (5 min)

**Total per feature:** 1-3 hours

---

## 🎯 Success Metrics

- Features deployed weekly: 3-5
- Re-work rate: <20% (most features accepted first time)
- Apirak satisfaction: "This is what I wanted" per feature
- Bug rate: Minimal (test before deploy)

---

## 🔧 Tools We Use

| Purpose | Tool |
|---------|------|
| Code | VS Code (you), direct file edit (agents) |
| Version Control | Git + GitHub |
| Deployment | Cloudflare Pages |
| Communication | This chat (Telegram) |
| Task Tracking | ROADMAP.md + chat assignments |
| Documentation | Markdown files in repo |

---

## ✨ Summary

**You (Apirak):**
- Describe what you want
- Review and approve
- Decide on trade-offs

**Chokdee (me):**
- Coordinate the team
- Ask clarifying questions
- Review and integrate code
- Report progress

**Archie:**
- Designs architecture
- Writes ADRs
- Ensures scalability

**Dev:**
- Implements features
- Writes code
- Delivers working software

**Result:** Working software, deployed continuously, aligned with your vision.

---

*"Ship early, ship often, iterate based on feedback"* 🍀
