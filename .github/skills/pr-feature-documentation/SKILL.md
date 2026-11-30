---
name: pr-feature-documentation
description: "Use when creating or preparing a pull request to document its user-facing feature and code changes in Confluence."
---

# PR feature documentation

Create concise, reader-focused feature documentation in Confluence when a pull request is being prepared or opened. This workflow is general: do not assume a particular app, product area, audience, team, or Confluence space.

## Trigger

Use this skill when the user asks to create/open a pull request or asks for the feature delivered by a pull request to be documented. Treat documentation as a companion to the PR, not as a substitute for reviewing the issue and code changes.

## Project destination setup

This skill is general, so each project must have its own Confluence destination. Before researching or drafting documentation:

1. Read `settings.json` next to this `SKILL.md`.
2. If `confluenceRootPageUrl` is missing or empty, ask the user where this project's feature documentation belongs. Request the Confluence root/parent page URL under which main feature pages should be created.
3. After the user provides the URL, save it to this skill's `settings.json` as `confluenceRootPageUrl`. Reuse it for later PRs in this project; do not assume it applies to another project.
4. If a configured URL is inaccessible or the user requests a different destination, ask for the replacement and update the setting only after the user provides it.

Create one page for each main feature or flow (for example, an initialization flow). Do not create sub-feature pages or infer a nested feature hierarchy.

## Gather evidence

1. Identify the repository, PR, base branch, and head branch. If the PR does not exist yet, use the proposed PR title/body and the current branch diff.
2. Read the issue and relevant PR details, then inspect the changed files and tests needed to understand user-visible behavior.
3. Describe only behavior supported by the issue, code, tests, or explicit user input. Label unresolved details as unknown; do not infer rollout, availability, metrics, or guarantees.
4. Search Confluence for an existing feature page before creating one. Update a clearly matching page only when the user requests an update or confirms the proposed target; otherwise prepare a new-page proposal.

## Required page structure

Use these three headings in this order:

1. `Feature` — a short, recognizable name and the user outcome.
2. `General Description` — what changed, who benefits, and the key behavior in plain language.
3. `Diagram Flow` — a Mermaid flowchart showing actors, decisions, and important success/error paths.

Use the PR's user-facing feature as the organizing topic. Summarize implementation details only when they help explain behavior; do not paste a raw diff.

## Recommended additions

Add these as separate headings when relevant, useful to the audience, and supported by evidence:

- `Behavior and Edge Cases` — loading, empty, offline, error, retry, and prerequisite states.
- `Data and Integrations` — meaningful API, database, configuration, or migration changes.
- `Validation and Known Gaps` — tests and checks performed, limitations, and unsupported behavior.
- `Android Target` — the Android API level or minimum Android version required by the feature.
- `References` — links to the PR, issue, designs, and related documentation.
- `Accessibility and UX` — accessibility considerations or interaction details that affect use.

## Confluence workflow

1. Use the configured `confluenceRootPageUrl` as the project destination. Place the main feature page beneath it; do not create sub-feature pages.
2. Search under that destination for an existing page for the same feature. Prefer updating only an explicitly selected existing page; do not overwrite unrelated content.
3. Before creating or updating content, load the space's authoring instructions and the Confluence format guide using the Atlassian tools available in the session. Follow their requirements and preserve existing page content when editing.
4. Present the proposed title, complete content, and destination for user review before publishing. Create a draft if supported and requested; otherwise wait for explicit approval before creating or publishing. Do not silently publish.
5. Link the PR and issue where available. Report the resulting Confluence URL and whether it is a draft or published page. If Confluence tools are unavailable, provide the reviewed page content in chat instead.

## Diagram guidance

Use a rendered flowchart when the target Confluence space supports one. If Mermaid rendering is unavailable, use supported Confluence HTML layout and panel elements to show the flow as visual boxes and decision/arrow text; do not leave Mermaid source in a plain code block. Include meaningful decision points and failure/retry paths, and provide a brief text equivalent for accessibility.

## Quality check

Before handing off, verify that:

- The three required sections are present and ordered correctly.
- The description distinguishes user impact from implementation detail.
- The diagram agrees with the code and does not invent paths.
- Recommendations and unknowns are clearly labeled rather than presented as shipped behavior.
- Links point to the correct PR, issue, and Confluence page.
