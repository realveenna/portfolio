<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->


<!-- portfolio-agent-guidance:start -->
# Portfolio project guidance

## Stack and workflow
- Next.js App Router, React, TypeScript, Tailwind CSS v4, GSAP and pnpm. Use PowerShell-compatible commands locally.
- Inspect the existing package scripts and files before editing. Preserve existing Next.js guidance. Do not add dependencies, change versions or rewrite configuration without a justified request/approval.
- Read `docs/architecture.md` for boundaries and construction requirements.
- Keep reusable styling and animation separate from portfolio features. Use semantic CSS tokens; prefer accessible typed primitives; no hardcoded project styles in generic animation code.
- Server components by default; add client boundaries only where needed. Avoid unnecessary layout shifts, respect reduced motion and keep real mouse/keyboard interaction available.
- Do not invent portfolio credentials or expose confidential employer material.

## Delegation
The main agent coordinates and integrates. Use architect for cross-module planning, design_system for UI and tokens, animation for generic motion, frontend for app/feature composition, quality_assurance for independent review. Delegate only when it adds value; do not spawn agents for trivial work. Assign explicit, disjoint file ownership before parallel edits. Sequence shared changes (global CSS, config, shared exports) through a single owner. Review agent results, resolve integration conflicts and run final checks. Never assume another agent verified a task without evidence.

## Verification
Run `pnpm exec eslint .`, `pnpm exec tsc --noEmit` and `pnpm build` when appropriate. Run existing tests if available. Report what ran, failures and any unverified browser or device behaviour. Avoid unrelated edits; do not commit or push unless requested.
<!-- portfolio-agent-guidance:end -->

# AGENTS.md

## 1. Project Overview

This project is a personal software engineering portfolio featuring an animated website construction experience. Simulated design cursors construct layouts, components, text and visual styling before revealing the completed website.

The project must prioritise reusable components, modular architecture, maintainability, accessibility and performance.

## 2. Technology Stack

- Next.js with App Router
- React
- TypeScript
- Tailwind CSS v4
- GSAP and @gsap/react
- Lucide React
- Class Variance Authority
- clsx and tailwind-merge
- pnpm
- Git
- Serena MCP

Use PowerShell-compatible commands when working on Windows.

## 3. Architectural Principles

- Separate styling, animation, content and application logic.
- Keep the design system independent of portfolio-specific content.
- Keep the animation engine independent of individual pages.
- Prefer reusable functions and components over duplicated implementations.
- Follow separation of concerns, DRY, KISS and SOLID principles where appropriate.
- Avoid premature abstraction and unnecessary dependencies.
- Read docs/architecture.md before making significant architectural changes.

## 4. Agent Coordination

The main Codex agent acts as the lead developer and coordinator.

Available specialist agents:

| Agent | Responsibility |
|---|---|
| architect | Architecture, interfaces and technical planning |
| design_system | Design tokens, themes and reusable components |
| animation | Animation engine, cursors and construction actions |
| frontend | Pages, layouts and responsive interfaces |
| quality_assurance | Testing, accessibility, performance and code review |

Delegate tasks according to their responsibilities.

Assign explicit file ownership before parallel implementation. Avoid concurrent modifications to the same files.

Use independent review for significant changes. The coordinating agent is responsible for integration, conflict resolution and final validation.

Do not claim that an agent has been used unless delegation actually occurred.

## 5. Serena MCP and Project Memory

At the beginning of a session:

- Verify Serena is available.
- Activate the current repository when required.
- Check whether onboarding has been completed.
- Read relevant project memories.
- Inspect Git status and relevant source code.

Use Serena's semantic navigation tools where appropriate to locate symbols, inspect references, understand dependencies and perform targeted refactoring.

Follow Serena's memory maintenance instructions before writing or updating memories.

At the end of a meaningful development milestone, update relevant memories with architectural decisions, completed functionality, important interfaces, known issues and remaining work.

The coordinating agent is responsible for maintaining shared memories. Avoid duplicated, outdated or contradictory information.

The actual source code remains the source of truth.

If Serena is unavailable, report the limitation and continue using standard repository tools where appropriate.

## 6. Design System

All shared visual styling belongs in design-system/.

Centralise:

- Colours and themes
- Typography
- Spacing
- Component dimensions
- Border widths and radii
- Shadows
- Motion durations and easing
- Responsive breakpoints
- Interaction states
- Layering and z-index

Use semantic design tokens rather than repeatedly hardcoding values.

Create reusable component variants using Class Variance Authority where appropriate.

Use clsx and tailwind-merge for conditional class composition.

Components must support accessibility, responsive layouts and consistent interaction behaviour.

Do not introduce a third-party UI component library without approval.

## 7. Animation Engine

All reusable construction animation logic belongs in animation-engine/.

Provide reusable actions for:

- Cursor movement and cursor type changes
- Element selection
- Positioning
- Horizontal and vertical resizing
- Alignment guides
- Selection handles
- Dimension indicators
- Border radius adjustment
- Fill and border styling
- Shadow construction
- Character-by-character text animation
- SVG drawing
- Timeline coordination
- Overlay removal

Animations must represent believable design actions rather than arbitrary decorative movement.

Construction sequence:

1. Begin with a blank canvas.
2. Construct card layouts together.
3. Establish positions, dimensions and alignment.
4. Construct the main heading before secondary text.
5. Construct button shapes before their labels.
6. Apply colours, borders, radii and shadows.
7. Draw icons and decorative paths.
8. Remove construction overlays.
9. Reveal the completed interactive website.

Multiple cursors may collaborate without competing for attention.

Simulated cursors must not interfere with the visitor's actual mouse.

Support animation cancellation, replay and reduced-motion preferences.

Keep the final website accessible and functional independently of animations.

## 8. Coding Standards

- Use TypeScript with meaningful types.
- Avoid unnecessary use of any.
- Use descriptive names.
- Keep functions focused on clear responsibilities.
- Prefer composition over unnecessary inheritance.
- Reuse existing utilities before creating new ones.
- Prefer Server Components unless client-side functionality is required.
- Clean up GSAP timelines and browser event listeners.
- Avoid unnecessary re-renders and layout shifts.
- Write comments that explain reasoning rather than obvious implementation details.

## 9. Development Workflow

For significant tasks:

1. Inspect existing implementations and relevant memories.
2. Identify requirements and affected modules.
3. Establish an implementation plan.
4. Delegate work where appropriate.
5. Implement and integrate changes.
6. Run relevant validation checks.
7. Review the changes.
8. Update documentation and memories.

Keep modifications within the requested scope.

Do not overwrite unrelated user changes.

Ask for approval before introducing new dependencies, making destructive changes or changing the established architecture.

## 10. Validation

Use the following commands where appropriate:

- pnpm dev
- pnpm exec eslint .
- pnpm exec tsc --noEmit
- pnpm build

Run relevant automated tests once a testing framework has been established.

Verify responsiveness, keyboard navigation, reduced-motion behaviour, accessibility and animation performance.

Never report a successful test or build unless it was actually executed and passed.

## 11. Security and Version Control

- Never commit credentials, tokens or secrets.
- Preserve local and machine-specific configuration.
- Review Git changes before completing a task.
- Do not commit, push or force-push without explicit authorisation.
- Do not disable operating system security controls.
- Report security concerns and dependency compatibility issues.

## 12. Completion Report

At the end of a development task, report:

- Implemented functionality
- Files created or modified
- Agents used
- Architectural decisions
- Validation results
- Known limitations
- Remaining tasks

Distinguish verified results from assumptions.

## Git and GitHub Workflow

- The main branch contains stable, production-ready code.
- The develop branch is used for integration.
- Implement new functionality in dedicated feature branches.
- Use descriptive branch names and Conventional Commits.
- Inspect Git status before modifying files.
- Preserve existing user changes.
- Assign clear file ownership when multiple agents work concurrently.
- Use separate Git worktrees when agents require isolated parallel implementation.
- Run relevant tests, linting and build checks before proposing a merge.
- Update relevant Serena memories and project documentation after completed milestones.
- Do not commit, push, merge or create pull requests without explicit user approval.
- Never commit credentials, secrets, machine-specific configuration or generated dependency directories.