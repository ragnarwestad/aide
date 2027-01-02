# AI Dev Tools — News Log

## Table of contents

- [Maintenance](#maintenance)
  - [Sources](#sources)
  - [Watched pages](#watched-pages)
  - [YouTube channels](#youtube-channels)
- [Notation](#notation)
- [News log](#news-log)
  - [2027-01-02](#2027-01-02)
  - [2027-01-01](#2027-01-01)
  - [2026-12-31](#2026-12-31)
  - [2026-12-30](#2026-12-30)
  - [2026-12-29](#2026-12-29)
  - [2026-12-28](#2026-12-28)
  - [2026-12-27](#2026-12-27)
  - [2026-12-26](#2026-12-26)
  - [2026-12-25](#2026-12-25)
  - [2026-12-24](#2026-12-24)
  - [2026-12-23](#2026-12-23)
  - [2026-12-22](#2026-12-22)
  - [2026-12-21](#2026-12-21)
  - [2026-12-20](#2026-12-20)
  - [2026-12-19](#2026-12-19)
  - [2026-12-18](#2026-12-18)
  - [2026-12-17](#2026-12-17)
  - [2026-12-16](#2026-12-16)
  - [2026-12-15](#2026-12-15)
  - [2026-12-14](#2026-12-14)
  - [2026-12-13](#2026-12-13)
  - [2026-12-12](#2026-12-12)
  - [2026-12-11](#2026-12-11)
  - [2026-12-10](#2026-12-10)
  - [2026-12-09](#2026-12-09)
  - [2026-12-08](#2026-12-08)
  - [2026-12-07](#2026-12-07)
  - [2026-12-06](#2026-12-06)
  - [2026-12-05](#2026-12-05)
  - [2026-12-04](#2026-12-04)
  - [2026-12-03](#2026-12-03)
  - [2026-12-02](#2026-12-02)
  - [2026-12-01](#2026-12-01)
  - [2026-11-30](#2026-11-30)
  - [2026-11-29](#2026-11-29)
  - [2026-11-28](#2026-11-28)
  - [2026-11-27](#2026-11-27)
  - [2026-11-26](#2026-11-26)
  - [2026-11-25](#2026-11-25)
  - [2026-11-24](#2026-11-24)
  - [2026-11-23](#2026-11-23)
  - [2026-11-22](#2026-11-22)
  - [2026-11-21](#2026-11-21)
  - [2026-11-20](#2026-11-20)
  - [2026-11-19](#2026-11-19)
  - [2026-11-18](#2026-11-18)
  - [2026-11-17](#2026-11-17)
  - [2026-11-14](#2026-11-14)
  - [2026-11-13](#2026-11-13)
  - [2026-11-12](#2026-11-12)
  - [2026-11-11](#2026-11-11)
  - [2026-11-10](#2026-11-10)
  - [2026-11-09](#2026-11-09)
  - [2026-11-08](#2026-11-08)
  - [2026-11-07](#2026-11-07)
  - [2026-11-06](#2026-11-06)
  - [2026-11-05](#2026-11-05)
  - [2026-11-04](#2026-11-04)
  - [2026-11-03](#2026-11-03)
  - [2026-11-02](#2026-11-02)

---

Living changelog for the four AI dev tools Aide supports:
Claude Code, GitHub Copilot CLI, OpenAI Codex CLI and OpenCode.

The log is the research feed that drives continuous improvement of Aide.
It is further distilled into two documents:

- [AI_SUPPORT_MATRIX.md](./AI_SUPPORT_MATRIX.md) — distilled current state (versions, mechanisms, follow-up items)
- [`.claude/skills/ai-tools-reference/SKILL.md`](../.claude/skills/ai-tools-reference/SKILL.md) — verified config reference, loaded on demand


## Maintenance

Run the `/check-news` skill to update the log. It fetches changelogs from
the sources below, assesses relevance for Aide, adds a new dated
section at the top of the [News log](#news-log), and **flags proposed** changes
to `AI_SUPPORT_MATRIX.md` and `ai-tools-reference.md` that you approve before they
are written.

The skill lives in `.claude/skills/check-news/SKILL.md` — it is repo-local and runs
only when you are working in Aide.

The log keeps the reviews of about the last two months. What mattered in an older review is already in the
two documents above, so `/check-news` deletes reviews older than that when it adds a new one; git history keeps
them.

### Sources

The changelog and news sources the skill fetches from (since the last review). The OpenAI developer blog shows no
dates on its listing, so a post is opened to see when it was published. Artificial Analysis' Coding Agent
Index compares coding agents by score, cost and time per task, and its Harness Comparisons section runs the same
model through each coding agent at maximum reasoning effort. Its charts are drawn in the browser, so a fetch sees
the text and the methodology but only placeholders for the numbers; no score or ranking is read from a fetch. The
generative AI tag on martinfowler.com lists articles out of date order, each with its date.

| Tool               | Changelog                                                                                          | News                                                                                                         |
|--------------------|----------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------|
| Claude Code        | <https://github.com/anthropics/claude-code/releases><br><https://claude.com/changelog>             | <https://claude.com/blog/><br><https://claude.com/resources/articles><br><https://www.anthropic.com/news>    |
| GitHub Copilot CLI | <https://github.com/github/copilot-cli/releases><br><https://github.blog/changelog/label/copilot/> | <https://github.blog/ai-and-ml/github-copilot/>                                                              |
| OpenAI Codex CLI   | <https://github.com/openai/codex/releases><br><https://learn.chatgpt.com/docs/changelog>           | <https://developers.openai.com/blog>                                                                         |
| OpenCode           | <https://github.com/anomalyco/opencode/releases><br><https://opencode.ai/changelog>                | —                                                                                                            |
| All four           | —                                                                                                  | <https://artificialanalysis.ai/agents/coding-agents><br><https://martinfowler.com/tags/generative%20AI.html> |
| Claude Cookbooks   | <https://github.com/anthropics/claude-cookbooks/commits/main/>                                     | <https://github.com/anthropics/claude-cookbooks>                                                             |

For Claude Cookbooks, review new and substantially changed recipes about evaluations, agents, tool use, cost and
latency. Open the relevant commits and recipes to assess what Aide could use. Report meaningful changes since the
last review, not every commit, repository statistics or formatting-only edits.

### Watched pages

The best-practice pages the skill fetches on every run and compares with the copy kept from the previous
run. They change without an announcement, so none of the sources above shows it. This table is the one list of
watched pages: a page is added or removed here. A pattern in the third column adds every link on that page matching
it, so a page that lists one page per model brings each new model's page in by itself. `scripts/news/watch-pages.py`
reads the table, and keeps the copies in `~/.aide/news-check/watched-pages/` and each change's diff in
`~/.aide/news-check/watched-diffs/`, on the machine that runs the news check, outside the repository.

| Tool               | Page                                                                                                       | Also its links to                                                                             |
|--------------------|------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------|
| Claude Code        | <https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices>                         |                                                                                               |
| Claude Code        | <https://code.claude.com/docs/en/best-practices>                                                           |                                                                                               |
| Claude Code        | <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices> | <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-*> |
| Claude Code        | <https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents>                        |                                                                                               |
| Claude Code        | <https://www.anthropic.com/engineering/building-effective-agents>                                          |                                                                                               |
| Claude Code        | <https://www.anthropic.com/engineering/writing-tools-for-agents>                                           |                                                                                               |
| Claude Code        | <https://code.claude.com/docs/en/hooks-guide>                                                              |                                                                                               |
| OpenAI Codex CLI   | <https://developers.openai.com/codex/learn/best-practices>                                                 |                                                                                               |
| OpenAI Codex CLI   | <https://developers.openai.com/codex/guides/agents-md>                                                     |                                                                                               |
| OpenAI Codex CLI   | <https://learn.chatgpt.com/docs/build-skills>                                                              |                                                                                               |
| OpenAI Codex CLI   | <https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide>                              |                                                                                               |
| GitHub Copilot CLI | <https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results>                            |                                                                                               |
| GitHub Copilot CLI | <https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions>     |                                                                                               |
| GitHub Copilot CLI | <https://docs.github.com/en/copilot/concepts/customizations/agent-skills>                                  |                                                                                               |
| OpenCode           | <https://opencode.ai/docs/rules>                                                                           |                                                                                               |
| OpenCode           | <https://opencode.ai/docs/skills>                                                                          |                                                                                               |
| OpenCode           | <https://opencode.ai/docs/agents>                                                                          |                                                                                               |
| All four           | <https://agentskills.io/specification>                                                                     |                                                                                               |
| All four           | <https://agents.md>                                                                                        |                                                                                               |

### YouTube channels

The YouTube channels whose videos the news check lists. This table is the one list of channels: a channel is added
or removed here. `scripts/news/fetch-youtube.py` reads it and lists each channel's videos published since the last
review from the channel's feed, which holds its newest 15 videos, or with yt-dlp when the feed fails.

| Channel               | Channel id                 |
|-----------------------|----------------------------|
| AI Engineer           | UCLKPca3kwwd-B59HNr-_lvA   |
| Code with Beto        | UCh247h68vszOMA_OWpGEa5g   |
| Convex                | UCoC_9mdiPwIu1sDxDtGQggQ   |
| Chase AI              | UCoy6cTJ7Tg0dqS-DI-_REsA   |
| Bart Slodyczka        | UC8F7X90NDmMr1mGx8897r_A   |
| Jas Wong              | UCv5t6x3G9jpfVRhkDxIYRsQ   |
| Simon Scrapes         | UCdCR4-uYOg5ju-IUuDnfnQA   |
| Grace Leung           | UCrB7UFnkosBjAhOg3a9NdWw   |
| Anthropic             | UCrDwWp7EBBv4NwvScIpBDOA   |
| Claude                | UCV03SRZXJEz-hchIAogeJOg   |
| OpenAI                | UCXZCJLdBC09xxGZ6gcdrc6A   |
| Agentic AI Foundation | UCgkApalw5crKXOtr_mqtPQg   |
| Ray Amjad             | UCLA7cJBnqr0nLF2bQBD9uUg   |
| Ben AI                | UC3KK7ENB_ierAXvrxVNnbZQ   |

---

## Notation

Relevance markers in each review's `Relevance for aide` section:

| Symbol | Meaning                                            |
| ------ | -------------------------------------------------- |
| ⭐     | Direct impact on Aide (requires action)            |
| ✅     | Useful, but no immediate action                    |
| ℹ      | Informative, low relevance                         |
| ⚠️     | Breaking change or something that must be verified |

---

## News log

### 2027-01-02

Review period: January 1–2, 2027. Older material surfaced by fresh X is identified by its original date.

**Claude Code (January 1–2):**

| Date           | Version                 | News                                                                                                                                | Source                                                                   |
| -------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Jan 1–2        | —                       | Info: No new CLI release or in-period vendor coding-agent article found.                                                            | [Source](https://github.com/anthropics/claude-code/releases)             |
| Jan 1 surfaced | Research (Jan 29, 2026) | Action: Add an optional comprehension exercise for learning unfamiliar code; a small trial is not evidence of universal skill loss. | [Source](https://www.anthropic.com/research/AI-assistance-coding-skills) |

**GitHub Copilot CLI (January 1–2):**

| Date    | Version                     | News                                                                                                                     | Source                                                   |
| ------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Jan 1–2 | 1.0.130-23–26 (pre-release) | Info: Model switching, history after compaction, PowerShell plan writes and install/permission fixes; no stable release. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (January 1–2):**

| Date    | Version | News                                                                                    | Source                                             |
| ------- | ------- | --------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Jan 1–2 | —       | Info: No new CLI release found; X claims of unexpected model routing remain unverified. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (January 1–2):**

| Date  | Version                        | News                                                                                                                      | Source                                                                                |
| ----- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Jan 1 | 0.1.0-preview.12 (pre-release) | Info: Native Rust client sign-in, TUI, experimental device pairing, telemetry and API sync; bundled server remains 2.7.0. | [Source](https://github.com/anomalyco/opencode/releases/tag/cli-rs-v0.1.0-preview.12) |

**Cross-tool practices (January 1–2):**

| Date           | Version                   | News                                                                                                                | Source                                                |
| -------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Jan 1 surfaced | Research (Dec 31, 2026)   | Action: Test whether accepted but flawed examples bias later review; do not extrapolate swarm results to the board. | [Source](https://arxiv.org/abs/2612.49975)            |
| Jan 1          | Video / parallel work     | Action: Measure repeated clarification requests across concurrent jobs before changing instructions.                | [Source](https://www.youtube.com/shorts/kjpMxTT3ec0)  |
| Jan 2          | Video / hooks             | Info: Recap of lifecycle hooks; official Claude Code docs confirm events, not universal cross-tool parity.          | [Source](https://www.youtube.com/shorts/Ke8eJ1CjAiI)  |
| Jan 1          | Video / latency           | Info: Speculation about faster inference; no measured change to installed tools.                                    | [Source](https://www.youtube.com/shorts/gVnMNEBkpj8)  |
| Jan 1          | Video / maintenance       | Info: Predictions about maintenance and expertise; no new product mechanism.                                        | [Source](https://www.youtube.com/shorts/sXJKZxtydco)  |
| Jan 1          | Video / SaaS alternatives | Info: Skill/MCP app roundup; hosting and connector caveats do not establish an installer requirement.               | [Source](https://www.youtube.com/watch?v=72oyrCeEgv4) |
| Jan 1 surfaced | Freehand (Dec 1, 2026)    | Useful: Previously covered research supports measured prompt comparisons, not removing permission boundaries.       | [Source](https://github.com/microsoft/FreeHand)       |

**Relevance for aide:**

- ⭐ Add an accepted-but-flawed-example case to scripts/review_eval and document the comparison in docs/REPLAY.md. The Dec 31 swarm preprint surfaced in fresh X; its abstract links cheating to shared accepted work. Test transfer to Aide before adopting monitors or changing approvals. [Source](https://x.com/omarsar0/status/2139002712696254915) [Source](https://arxiv.org/abs/2612.49975)

- ⭐ Add an optional explain-back or independent debugging exercise for unfamiliar code to the session guidance in docs/AGENTS_AND_LOOPS.md. Anthropic’s Jan 29, 2026 study surfaced in fresh X; 52 developers learned Trio, with lower immediate quiz scores in the assisted group. It does not establish permanent skill loss or a general effect of Claude Code. [Source](https://x.com/thesupermannx/status/2138914095218991442) [Source](https://www.anthropic.com/research/AI-assistance-coding-skills)

- ⭐ Video — Five Coding Agents, Twenty Questions Each: add a sampled-run evaluation of repeated clarification requests to docs/REPLAY.md and use it to assess core/rules/communication.md. Aide already separates concurrent specs and keeps people at both ends; the video motivates measuring the combined decision burden, not an arbitrary agent cap or fewer required approvals. [Source](https://www.youtube.com/shorts/kjpMxTT3ec0)

- ✅ Fresh X resurfaced Freehand and advice to verify output before scaling. Freehand was already reviewed in December; keep existing measured prompt comparisons and independent runner checks. No new harness migration follows. [Source](https://x.com/HowToPrompt__/status/2139027718474002745) [Source](https://github.com/microsoft/FreeHand) [Source](https://x.com/akshay_pachaar/status/2138890151233499517)

- ℹ The hook video recaps existing lifecycle events; Claude Code documentation confirms them. The latency video is speculative, Jas Wong’s video is predictions, and Simon Scrapes’s SaaS roundup supplies no demonstrated need for an Aide change. All five selected captions were read. [Source](https://www.youtube.com/shorts/Ke8eJ1CjAiI) [Source](https://code.claude.com/docs/en/hooks-guide) [Source](https://www.youtube.com/shorts/gVnMNEBkpj8) [Source](https://www.youtube.com/shorts/sXJKZxtydco) [Source](https://www.youtube.com/watch?v=72oyrCeEgv4)

- ℹ X claims about Codex model routing, personal performance comparisons and shared-process trade-offs lack verified new CLI behavior. Sift discussion repeats the already logged disclosure, which explicitly excludes terminal Claude Code. No new matrix/reference change is established. [Source](https://x.com/AdamHoltererer/status/2139129814518816979) [Source](https://support.claude.com/en/articles/19350237-chat-titles-and-location-data-erroneously-shared-with-our-fraud-prevention-provider)

- ℹ All 17 Sources addresses were fetched. No in-period cookbook commit or Fowler article was found. Artificial Analysis charts expose no numeric results in fetched text. Anthropic News’s January 2 listing date does not change the linked model announcement’s December 21 publication date. [Source](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) [Source](https://artificialanalysis.ai/agents/coding-agents)

- ℹ All 30 watched addresses were fetched; agents.md changed only a popularity counter, from 4971 to 4976. No recommendation changed. [Source](https://agents.md)

- ℹ Fresh X: 324 posts collected and read; 15 retained as assessment context. Exact coverage: 2027-01-01 04:30:57 UTC to 2027-01-02 04:30:57 UTC (24 hours); this does not cover time outside that interval. [Source](https://x.com/i/lists/1992629307080929379)

- ℹ All 14 YouTube channels were read and eight videos listed. Four feeds returned HTTP 503 and recovered through yt-dlp. Five videos were selected and all five captions read; no chosen video is unassessed and no channel remained unavailable. [Source](https://www.youtube.com/shorts/kjpMxTT3ec0)

### 2027-01-01

Review period: December 31, 2026–January 1, 2027. Older material surfaced by fresh X is identified separately.

**Claude Code (December 31–January 1):**

| Date            | Version                  | News                                                                                                          | Source                                                                                                                                        |
| --------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Dec 31–Jan 1    | —                        | Info: No new CLI release or in-period vendor coding-agent article found.                                      | [Source](https://github.com/anthropics/claude-code/releases)                                                                                  |
| Dec 31 surfaced | Desktop / web privacy    | Info: Official Sift disclosure covers titles and limited mobile location data; terminal CLI and API excluded. | [Source](https://support.claude.com/en/articles/19350237-chat-titles-and-location-data-erroneously-shared-with-our-fraud-prevention-provider) |
| Dec 31          | Video / skill evaluation | Action: Compare the same task with and without a skill; distinguish local from hosted schedules.              | [Source](https://www.youtube.com/watch?v=ukwOLRPfm-c)                                                                                         |

**GitHub Copilot CLI (December 31–January 1):**

| Date         | Version                     | News                                                                                               | Source                                                   |
| ------------ | --------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 31–Jan 1 | 1.0.130-20–23 (pre-release) | Info: Preview timeline, hooks, MCP, permissions, memory and installation fixes; no stable release. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 31–January 1):**

| Date         | Version             | News                                                                                                                                                    | Source                                                        |
| ------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Dec 31–Jan 1 | —                   | Info: No new CLI release found.                                                                                                                         | [Source](https://github.com/openai/codex/releases)            |
| Dec 31       | Desktop / analytics | Warning: Maintainer confirms app sent Git diffs despite analytics off; feature disabled and server discards events. Training opt-out remained enforced. | [Source](https://x.com/thsottiaux/status/2138705110570336332) |

**OpenCode (December 31–January 1):**

| Date         | Version | News                                                                         | Source                                                   |
| ------------ | ------- | ---------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 31–Jan 1 | —       | Info: No new release found; undated changelog features were already covered. | [Source](https://github.com/anomalyco/opencode/releases) |

**Cross-tool practices (December 31–January 1):**

| Date            | Version                      | News                                                                                                                                  | Source                                                           |
| --------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Dec 31          | X / factory evaluation       | Action: Evaluate sampled run transcripts and code alongside replay benchmarks, with human review of proposed improvements.            | [Source](https://x.com/BHolmesDev/status/2138680056377401591)    |
| Dec 31 surfaced | X / memory research (Dec 28) | Useful: Relevant memory can still be misused; research separates retrieval from appropriate use. No memory plugin adoption follows.   | [Source](https://x.com/sermakarevich/status/2138576323664859315) |
| Dec 31          | X / verification             | Useful: Investigate why escaped bugs passed checks and retain human review of verification layers; matches existing regression rules. | [Source](https://x.com/addyosmani/status/2138534760326774900)    |
| Dec 31          | Video / delegation           | Action: Audit worker prompts for invented constraints; retain user intent, facts and permission limits.                               | [Source](https://www.youtube.com/watch?v=fxOzSLRhWig)            |

**Relevance for aide:**

- ⚠️ Add a scoped Codex Desktop analytics incident note and data-control distinction to .claude/skills/ai-tools-reference/SKILL.md, with a privacy pointer in docs/AI_SUPPORT_MATRIX.md. The maintainer confirms an app path bypassed analytics checks and was disabled server-side; training opt-out remained enforced. The issue reproduces Linux Desktop behavior, not standalone CLI behavior. [Source](https://x.com/thsottiaux/status/2138705110570336332) [Source](https://github.com/openai/codex/issues/71902)

- ⭐ Open Factory Spec: assess a small, human-reviewed sample of completed run transcripts plus code for quality and wasted work, alongside existing replay measurements. This bears on docs/REPLAY.md and scripts/review_eval; Aide already versions its workflow and benchmarks it, but does not establish that a general production scorer improves it. Compare before adopting automatic suggestions; preserve fixed steps and human Merge decisions. [Source](https://x.com/BHolmesDev/status/2138680056377401591) [Source](https://github.com/warpdotdev/open-factory-spec)

- ⭐ Video — Master Claude Code but I respect your time: add a same-task, with/without-skill comparison example to docs/SKILL_GUIDE.md and relate it to docs/REPLAY.md. Keep only skills with measured benefit. The video mixes Desktop Projects, local files and cloud scheduling; do not infer portable instruction loading or headless support from that. [Source](https://www.youtube.com/watch?v=ukwOLRPfm-c) [Source](https://claude.com/resources/articles/building-always-on-agents)

- ⭐ Video — How I'm Really Running Hundreds of Agents (Without Losing My Mind): add an evaluation case for worker prompts that invent implementation constraints to scripts/review_eval and document it in docs/REPLAY.md and docs/AGENTS_AND_LOOPS.md. Compare preserving user wording, verified facts and permission limits with overly prescriptive orders. The linked repository corroborates explicit delegation rules; the personal demo does not prove model superiority or justify a coordinator migration. [Source](https://www.youtube.com/watch?v=fxOzSLRhWig) [Source](https://github.com/ray-amjad/chief-of-staff)

- ✅ MemOrch research separates retrieving memory from deciding whether and how to use it. The Dec 28 paper reports conversational-assistant benchmarks, not coding-repository gains; the third-party adapter is not official hook documentation. Aide already uses fresh sessions and spec files; no installer or hook change is justified by this result alone. [Source](https://x.com/sermakarevich/status/2138576323664859315) [Source](https://arxiv.org/abs/2612.45291) [Source](https://github.com/sermakarevich/memorch)

- ✅ Addy Osmani recommends tracing escaped bugs back to failed verification and keeping people reviewing verification layers. This supports core/rules/testing.md and existing review evaluation; no new rule is needed. [Source](https://x.com/addyosmani/status/2138534760326774900)

- ℹ Anthropic's official disclosures distinguish Desktop fraud checks from Sift title sharing and exclude terminal Claude Code and API accounts from these incidents. The prior telemetry follow-up remains relevant; do not describe a Desktop incident as a terminal installer defect. [Source](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude) [Source](https://support.claude.com/en/articles/19350237-chat-titles-and-location-data-erroneously-shared-with-our-fraud-prevention-provider)

- ℹ All 17 Sources addresses were fetched. No in-period cookbook change or Fowler article was found. Artificial Analysis chart scores were unavailable in fetched text; no ranking was inferred. Anthropic News's January 1 page date is not a new publication date. All 30 watched addresses were fetched; only agents.md changed, and only a popularity counter. [Source](https://agents.md)

- ℹ Fresh X: 312 posts collected and read; 17 retained as assessment context. Coverage is 2026-12-31 04:30:46 UTC to 2027-01-01 04:30:46 UTC, exactly 24 hours. Private model comparisons, usage resets and speculative forecasts do not establish new CLI behavior. [Source](https://x.com/i/lists/1992629307080929379)

- ℹ All 14 YouTube channels were read; 13 HTTP 503 feeds recovered through yt-dlp. Two videos were listed, selected and assessed from captions; no selected video lacked captions. Warp's additional blog URL returned HTTP 403 and also failed through the web tool; its complete article was supplied in fresh X and its official repository was read. [Source](https://x.com/BHolmesDev/status/2138680056377401591)

### 2026-12-31

Review period: December 30–31, 2026. Earlier material newly surfaced by fresh X is identified by its original date.

**Claude Code (December 30–31):**

| Date            | Version              | News                                                                                                                                            | Source                                                                         |
| --------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Dec 30–31       | —                    | Info: No new CLI release or in-period vendor coding-agent article found.                                                                        | [Source](https://github.com/anthropics/claude-code/releases)                   |
| Dec 30          | Video / fundamentals | Useful: Define outcome, context and constraints; reuse skills and connect outside tools. Medium effort and 100x prompts are personal advice.    | [Source](https://www.youtube.com/watch?v=UPQXEq3k2Zo)                          |
| Dec 30 surfaced | Existing / retention | Action, repeated from Dec 25: Transcript cleanup defaults to 30 days; 0 is invalid. Clarify terminal versus Desktop retention in the reference. | [Source](https://code.claude.com/docs/en/settings-reference#cleanupperioddays) |

**GitHub Copilot CLI (December 30–31):**

| Date      | Version                     | News                                                                                           | Source                                                   |
| --------- | --------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 30–31 | 1.0.130-18–20 (pre-release) | Info: Preview compaction, cache, MCP-schema and resumed-session fixes; not assessed as stable. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 30–31):**

| Date      | Version           | News                                                                                                         | Source                                                |
| --------- | ----------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Dec 30–31 | —                 | Info: No CLI release or new in-period developer article found.                                               | [Source](https://github.com/openai/codex/releases)    |
| Dec 30    | Video / Cloud iOS | Unassessed: Preview iOS apps in Codex Cloud has no English captions; description alone is not an assessment. | [Source](https://www.youtube.com/watch?v=jL8TOX4IxLQ) |

**OpenCode (December 30–31):**

| Date   | Version                        | News                                                                                                                         | Source                                                                                |
| ------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Dec 30 | 0.1.0-preview.11 native client | Info: Rust terminal-client preview bundles server 2.7.0; authentication, TUI, ACP and service fixes. Not assessed as stable. | [Source](https://github.com/anomalyco/opencode/releases/tag/cli-rs-v0.1.0-preview.11) |

**All four (December 30–31):**

| Date            | Version                        | News                                                                                                                                                         | Source                                                                                                                                         |
| --------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Dec 30          | X / build and review benchmark | Action: Compare build/review model and effort combinations locally. One mixed-family review pair found more serious bugs in a small private-task study.      | [Source](https://github.com/phuryn/experiments/tree/main/build-review-bench)                                                                   |
| Dec 30 surfaced | X / delegation paper (Dec 25)  | Action: Measure solo work against delegated work at equal resources; asking for subagents improved waiting time on only one of three tested tasks.           | [Source](https://arxiv.org/abs/2612.41716)                                                                                                     |
| Dec 30          | X / random forest of LLMs      | Action: Evaluate isolated repeated reviews with evidence and counts; validate rare findings instead of dropping them by majority vote.                       | [Source](https://x.com/sermakarevich/status/2138150575057564015)                                                                               |
| Dec 30          | X / verification               | Action, repeated from Dec 30: Behavior-focused tests, fast checks, QA, property testing and model checking reinforce the existing verification follow-up.    | [Source](https://x.com/BHolmesDev/status/2138414486814089223)                                                                                  |
| Dec 30 surfaced | X / MCP caching (Dec 29)       | Useful: The measured savings came from enabling provider prompt caching, not sorting tools; sample-specific cost estimates are not a CLI speed claim.        | [Source](https://aaif.io/blog/measuring-prompt-caching-savings-in-mcp-applications)                                                            |
| Dec 30          | X / maintainability            | Useful: Staged requirements and regression checks expose failures hidden by isolated checkpoint scores; supports existing regression and code-health checks. | [Source](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/benchmarking-new-models-on-slop-code-bench.md) |
| Dec 31 observed | Watched page / agents.md       | Info: Only a repository counter changed, 4968 to 4970; no changed advice.                                                                                    | [Source](https://agents.md)                                                                                                                    |

**Relevance for aide:**

- ⭐ Extend the local replay comparison of build/review model families and effort levels before changing defaults. The author reports 584 runs on 20 private tasks; reviewers also judged their own model family, and the underlying bugs are not public. Treat the 80% mixed-pair serious-bug result as study-specific, not a universal ranking. [Source](https://github.com/phuryn/experiments/tree/main/build-review-bench) [Source](https://x.com/PawelHuryn/status/2138344872205578545) [Source](https://x.com/PawelHuryn/status/2138344861740740694)
- ⭐ Evaluate solo versus delegated execution in scripts/replay_specs and docs/REPLAY.md under the same resource budget. Solo or Spawn was published Dec 25 and surfaced in fresh X on Dec 30; its small CI-repair study does not justify a blanket instruction to spawn more agents. [Source](https://arxiv.org/abs/2612.41716) [Source](https://x.com/omarsar0/status/2138300837776826514)
- ⭐ Evaluate isolated repeated plan/code reviews, preserve finding provenance and verify minority findings against source. The random-forest article reports eight local experiments, not ground-truth coverage; docs/AGENTS_AND_LOOPS.md already describes independent plan reviewers, so measure the incremental value before expanding them. [Source](https://x.com/sermakarevich/status/2138150575057564015) [Source](https://github.com/sermakarevich/agentic_factory/blob/main/app/random_forest/README.md)
- ⭐ Repeated retention follow-up from Dec 25: add terminal transcript cleanup semantics and Desktop/Cowork exceptions to .claude/skills/ai-tools-reference/SKILL.md; assess rather than impose an installer policy. cleanupPeriodDays defaults to 30, accepts positive integers and rejects 0. Fresh X raised existing behavior. [Source](https://code.claude.com/docs/en/settings-reference#cleanupperioddays) [Source](https://x.com/AdamHoltererer/status/2138416467443864032)
- ⭐ Repeated verification follow-up from Dec 30: extend guidance with measured property-test and model-checking examples, using the existing tests and TLA+ model. Do not interpret the author’s trust claim as permission to drop reviews or automatically merge. [Source](https://x.com/BHolmesDev/status/2138414486814089223)
- ✅ Chase AI captions: explicit outcome, context, constraints, reusable skills and outside tools fit Aide’s spec, skill and schedule guidance. Add a concrete sourced example to docs/SPEC_WRITING_SOURCES.md if taken up; personal effort defaults and unmeasured 100x goals should not become rules. [Source](https://www.youtube.com/watch?v=UPQXEq3k2Zo)
- ✅ AAIF’s MCP caching study separates discovery caching from provider prompt reuse and checks complete correct tasks. It supports measurement before optimization; Aide does not need a LangChain/Spring ordering patch or a new CLI caching setting. [Source](https://aaif.io/blog/measuring-prompt-caching-savings-in-mcp-applications) [Source](https://x.com/AgenticAIFdn/status/2138344786579145017)
- ✅ The AAIF maintenance article and the original SlopCodeBench writeup reinforce testing old behavior after each new requirement. Existing regression and code-health rules cover the principle; no runner change follows from a forecast of 2027 scores. [Source](https://x.com/AgenticAIFdn/status/2138447890573906007) [Source](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/benchmarking-new-models-on-slop-code-bench.md)
- Unassessed Preview iOS apps in Codex Cloud: selected video has no English captions; title and description do not establish CLI behavior. [Source](https://www.youtube.com/watch?v=jL8TOX4IxLQ)
- Source fallback Claude Cookbooks commits page returned HTTP 429 (curl 56); WebFetch also could not access the commits API, but a direct GitHub API fetch succeeded and returned an empty list since Dec 30. Repository page read successfully; no in-period recipe change found. [Source](https://github.com/anthropics/claude-cookbooks/commits/main/) [Source](https://api.github.com/repos/anthropics/claude-cookbooks/commits?since=2026-12-30T00:00:00Z&per_page=100)
- ℹ All 17 Sources addresses were attempted. All 30 watched addresses were fetched; only agents.md changed, and only its counter. No in-period Fowler article found. Artificial Analysis chart values were unavailable in fetched text; no ranking was inferred. Undated OpenCode changelog features were already covered on Dec 30. [Source](https://agents.md) [Source](https://artificialanalysis.ai/agents/coding-agents)
- ℹ Fresh X collection is complete: 295 collected, 8 retained posts, from 2026-12-30 04:30:38 UTC to 2026-12-31 04:30:38 UTC. This is a 24-hour source interval, not coverage of the whole calendar review period. Model complaints, memory anecdotes and rate-limit jokes did not establish new CLI features. [Source](https://x.com/i/lists/1992629307080929379)
- ℹ All 14 YouTube channels were read. Thirteen feeds returned HTTP 503 and succeeded through yt-dlp; no channel remained unavailable. Four videos were listed; one selected caption file was read, one selected video lacked English captions. Grace Leung’s marketing forecast and Claude’s woodworking story were excluded from caption selection by title/description.

### 2026-12-30

Review period: December 29–30, 2026. Existing behavior and repeated video coverage are identified below.

**Claude Code (December 29–30):**

| Date            | Version                  | News                                                                                                                                  | Source                                                         |
| --------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Dec 29–30       | —                        | Info: No new CLI release or in-period vendor article found.                                                                           | [Releases](https://github.com/anthropics/claude-code/releases) |
| Dec 29 surfaced | Desktop / existing       | Useful: Official support confirms the ended Desktop fraud test excluded terminal Claude Code; telemetry follow-up was already logged. | [Support](https://support.claude.com/en/articles/19289096)     |
| Dec 29          | Video / always-on agents | Useful: Hosted schedules, event triggers and Projects differ from a session-bound loop; repeats earlier guidance.                     | [Video](https://www.youtube.com/shorts/zq0rqK1pkSM)            |

**GitHub Copilot CLI (December 29–30):**

| Date      | Version                     | News                                                                                   | Source                                                     |
| --------- | --------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Dec 29–30 | 1.0.130-15–18 (pre-release) | Info: Preview compaction, extension, usage-limit and Fusion fixes; assess when stable. | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 29–30):**

| Date            | Version                 | News                                                                                                                                                      | Source                                                                                |
| --------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Dec 29–30       | —                       | Info: No CLI release since Dec 29.                                                                                                                        | [Releases](https://github.com/openai/codex/releases)                                  |
| Dec 29          | Article / spatial audio | Useful: Generate separate sound layers, listen and revise, then connect them to scene events; no configuration change.                                    | [Article](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better) |
| Dec 30 observed | Watched prompting guide | Useful: Added an executable wrong-event example, offline/live run commands and maintenance instructions; reinforces checking behavior beyond tool syntax. | [Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)  |

**OpenCode (December 29–30):**

| Date   | Version | News                                                                                                                                                               | Source                                                               |
| ------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Dec 29 | 2.7.0   | Action: Standalone webfetch removed in favor of Code Mode fetch; opencode_api controls API routes. Review runner permissions and document migration.               | [Release](https://github.com/anomalyco/opencode/releases/tag/v2.7.0) |
| Dec 29 | 2.7.0   | Useful: Subagents await background jobs; persistent jobs and compaction retain work. Several experimental flags are now always on; skill loading precedes plugins. | [Release](https://github.com/anomalyco/opencode/releases/tag/v2.7.0) |

**All four (December 29–30):**

| Date   | Version                | News                                                                                                                                                     | Source                                                         |
| ------ | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Dec 29 | X / verification       | Action: Warp describes behavior-focused tests, fast checks, QA and property testing; extend guidance using existing property tests and TLA+ as examples. | [Article](https://x.com/BHolmesDev/status/2138010573598032078) |
| Dec 30 | Video / citations      | Action: Judge whether a cited source supports the particular claim, rather than accepting the presence of a link.                                        | [Video](https://www.youtube.com/shorts/-_28WKcY1Gk)            |
| Dec 29 | Video / migrations     | Useful: Enforce forbidden migration patterns with static checks and protect public API checks from casual edits.                                         | [Video](https://www.youtube.com/shorts/2xO9EckDzKE)            |
| Dec 29 | Video / judge evidence | Action, repeated: A judge accepted a nonexistent email action despite failed tool results; already recorded on Dec 29.                                   | [Video](https://www.youtube.com/shorts/CT_DhVgO4Y4)            |
| Dec 29 | Video / credentials    | Useful: Keep secrets outside chats and repositories, bound API spend, and separate agent identities; account advice is not a universal rule.             | [Video](https://www.youtube.com/shorts/8F0sFW2YOCs)            |

**Antigravity (fresh X) (December 29–30):**

| Date   | Version       | News                                                                                                                        | Source                                                         |
| ------ | ------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Dec 29 | Web / Desktop | Info: Official thread announces previews, remote forks, MCP Apps and plugin sync; no terminal installer change established. | [Thread](https://x.com/antigravity/status/2138005673271075090) |

**Relevance for aide:**

- ⭐ OpenCode 2.7.0: update the OpenCode headless-use section in docs/AI_SUPPORT_MATRIX.md and the scoped OpenCode notes in .claude/skills/ai-tools-reference/SKILL.md. Verify core/scripts/lib/run-spec/setup/safety-flags.sh and the merge repair configuration against Code Mode fetch and opencode_api, including inherited custom-agent rules; do not assume shell denies cover API mutations. The release says plan denies opencode_api by default, so this is a verification requirement, not a demonstrated bypass. [Release](https://github.com/anomalyco/opencode/releases/tag/v2.7.0)
- ✅ OpenCode 2.7.0 also waits for subagent jobs, retains jobs across compaction, supports persistent processes and removes several experimental opt-outs. Review lifecycle expectations with the permission migration; no installer change is established. [Release](https://github.com/anomalyco/opencode/releases/tag/v2.7.0)
- ⭐ Warp verification article: core/skills/tdd-coach/SKILL.md and core/rules/testing.md could explain when invariant-based generated tests help. Aide already has fast-check in dashboard/test/queue/spec-transitions/spec-phase-bash-agrees.test.ts and a TLA+ merge-lock model; extend those practices selectively, rather than adopting a new framework everywhere. The article also supports existing rules against markup tests and unnecessary full-suite runs. [Article](https://x.com/BHolmesDev/status/2138010573598032078)
- ⭐ Video — Does That Citation Actually Support the Claim?: add a mismatched-citation case to review evaluation and keep the evidence requirement explicit in review instructions. The captions describe checking claim support and reproducibility; no model speed or price ranking is inferred from unseen slides. [Video](https://www.youtube.com/shorts/-_28WKcY1Gk)
- ✅ Video — How to Stop an Agent From Taking Migration Shortcuts: static forbidden-pattern checks and protected public-API checks reinforce existing code-health rules. Consider documenting a concrete migration example in the TDD skill. [Video](https://www.youtube.com/shorts/2xO9EckDzKE)
- ⭐ Video — The Agent Made Up an Email. The Judge Approved It.: carry forward the Dec 29 follow-up for core/scripts/lib/run-spec/turn/review-prompts.sh, scripts/review_eval and docs/REPLAY.md. A failed record creation and a successful task creation do not prove an email was sent or scheduled. Repeated coverage, not a new incident. [Video](https://www.youtube.com/shorts/CT_DhVgO4Y4)
- ✅ Video — 10/10 security habits I would start today as a business owner: secrets, spend limits and separate agent identities bear on unattended-run guidance. Review the runner documentation for a short pointer; do not generalize the banking or Google Sign-In advice. [Video](https://www.youtube.com/shorts/8F0sFW2YOCs)
- ✅ Video — 4 ways to build Claude agents that work 24/7: distinguish hosted tasks and Projects from terminal /loop in the reference. Repeats the Dec 29 session follow-up; the official always-on architecture article is older, not an in-period release. [Video](https://www.youtube.com/shorts/zq0rqK1pkSM) [Official architecture](https://claude.com/resources/articles/building-always-on-agents)
- ✅ The changed Codex prompting guide supplies executable negative cases, offline-first commands and explicit paid live runs; this supports existing regression-test and replay requirements. No CLI or SDK integration change follows for Aide. [Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
- ✅ The Dec 29 spatial-audio article illustrates small independent assets, listening to outputs and iterating against the scene. Useful workflow guidance; no change to Aide configuration is needed. [Article](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better)
- ℹ Fresh X: the official Desktop support page confirms the terminal exclusion; its telemetry follow-up is already in the Dec 29 review. Antigravity plugin documentation was read through the web tool after curl returned HTTP 403; this corroborates plugin packaging and cross-surface behavior, without establishing a terminal installation change. [Desktop support](https://support.claude.com/en/articles/19289096) [Plugins](https://antigravity.google/docs/plugins/)
- ℹ X claims about model review scores, compulsory human-review removal and temporary usage resets do not establish a release or justify changing model selection or review requirements. Advice to trim instructions and compare fresh runs supports existing replay practice; no new rule is adopted.
- ℹ Watched pages: 28 unchanged, 2 changed. agents.md only changed an example-project count (4954 to 4968); no advice changed. Both whole diff files were read. [agents.md](https://agents.md)
- Coverage gap: Drew Breunig’s Dec 29 compaction article returned HTTP 403 through curl and was inaccessible through the web tool. Its claimed compaction change is unassessed; no workaround or configuration change is inferred. [Article](https://www.dbreunig.com/2026/12/29/can-you-master-a-tool-you-can-t-understand.html)

### 2026-12-29

Review period: December 28–29, 2026. Existing behavior surfaced by new posts or videos is identified as such.

**Claude Code (December 28–29):**

| Date            | Version                  | News                                                                                                                      | Source                                                       |
| --------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Dec 28–29       | —                        | Info: No new stable CLI release or dated vendor article found in the period.                                              | [Source](https://github.com/anthropics/claude-code/releases) |
| Dec 28 surfaced | Existing telemetry       | Action: Document telemetry controls and provider defaults; the Desktop fraud test never ran in terminal Claude Code.      | [Source](https://code.claude.com/docs/en/data-usage)         |
| Dec 28          | Video / always-on agents | Useful: Distinguish hosted runs from local folders; prefer explicit wake-up events. Linked vendor article is from Nov 13. | [Source](https://www.youtube.com/watch?v=5ulv7Ca1y5M)        |
| Dec 28          | Video / 3D Builds        | Info: Physical prototypes expose missing fit constraints; anecdotes do not establish a coding-agent improvement.          | [Source](https://www.youtube.com/watch?v=R7zhBuCHYCg)        |

**GitHub Copilot CLI (December 28–29):**

| Date      | Version                     | News                                                  | Source                                                   |
| --------- | --------------------------- | ----------------------------------------------------- | -------------------------------------------------------- |
| Dec 28–29 | 1.0.130-13–15 (pre-release) | Info: Preview fixes only; assess changes when stable. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 28–29):**

| Date   | Version             | News                                                 | Source                                             |
| ------ | ------------------- | ---------------------------------------------------- | -------------------------------------------------- |
| Dec 28 | 0.181.0-alpha.33–34 | Info: Pre-releases only; assess changes when stable. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (December 28–29):**

| Date      | Version | News                                                                                    | Source                                                   |
| --------- | ------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 28–29 | —       | Info: No release found; undated changelog text does not establish an in-period release. | [Source](https://github.com/anomalyco/opencode/releases) |

**All four (December 28–29):**

| Date   | Version                 | News                                                                                                             | Source                                                    |
| ------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Dec 29 | Video / judge evidence  | Action: A judge accepted a fabricated email despite failed tool results; add evidence-grounded evaluation cases. | [Source](https://www.youtube.com/shorts/CT_DhVgO4Y4)      |
| Dec 28 | Video / review checks   | Useful: Mine recurring review comments for executable checks; measure them before adoption.                      | [Source](https://www.youtube.com/shorts/sarJmP5fFbw)      |
| Dec 28 | Video / semantic review | Info: Factory walkthrough demo repeats earlier coverage; no new measured result or required change.              | [Source](https://www.youtube.com/shorts/EBOcP1_LBjQ)      |
| Dec 28 | X / task constraints    | Useful: Test problems with non-obvious hard limits; this supports existing test and verification rules.          | [Source](https://x.com/rakyll/status/2137658621312020721) |
| Dec 28 | X / routing baseline    | Useful: Compare routing with random routing and weigh task success against cost; no new routing requirement.     | [Source](https://x.com/AIE/status/2137639726710485192)    |

**Relevance for aide:**

- ⭐ Add provider-specific telemetry guidance to .claude/skills/ai-tools-reference/SKILL.md and a short privacy pointer in docs/AI_SUPPORT_MATRIX.md. Official docs distinguish metrics, error reporting and feedback; DISABLE_TELEMETRY or CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC can affect Remote Control. Recognized third-party providers default metrics/error reporting off; changing a base URL is not evidence of every privacy control. The separate Desktop fraud test never ran in terminal Claude Code. Existing behavior surfaced by fresh X posts. [Source](https://x.com/yuhasbeentaken/status/2137584785757265987) [Source](https://code.claude.com/docs/en/data-usage) [Source](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude)
- ⭐ Video — The Agent Made Up an Email. The Judge Approved It.: strengthen evidence requirements in core/scripts/lib/run-spec/turn/review-prompts.sh and add a planted fabricated-success case to scripts/review_eval, documented in docs/REPLAY.md. A successful task creation does not prove an email was scheduled. This is a new excerpt of the previously reviewed talk, not a new CLI feature. [Source](https://www.youtube.com/shorts/CT_DhVgO4Y4)
- ✅ Video — Turn Your Last 1,000 Review Comments Into 20 Checks: recurring feedback can become CI checks. Aide already requires regression tests and code-health checks; assess a small reviewed set of recurring failures in docs/REPLAY.md and the relevant validation tests rather than installing generated rules unreviewed. [Source](https://www.youtube.com/shorts/sarJmP5fFbw)
- ✅ Video — Anthropic Just Revealed How to Make Claude Work 24/7: explicit events, durable progress and cloud/local separation bear on scheduling guidance. Add an official-link note in the Claude reference distinguishing hosted schedules from session-bound /loop; no automatic migration of the board. The vendor article is dated Nov 13 and was already reviewed; the video is new. Its claimed token efficiencies are not verified. [Source](https://www.youtube.com/watch?v=5ulv7Ca1y5M) [Source](https://claude.com/resources/articles/building-always-on-agents)
- ✅ Fresh X advice on hard-limit test cases and routing baselines supports existing verification and replay practices; no immediate change. [Source](https://x.com/rakyll/status/2137658621312020721) [Source](https://x.com/AIE/status/2137639726710485192)
- ℹ X suggestions about three universal skills, post-compaction regressions and a thinner agent stack remain personal advice or unverified claims; no model ranking, MCP migration or replacement of Aide rules follows. [Source](https://x.com/poteto/status/2137630422595231887) [Source](https://x.com/dbreunig/status/2137436342305108326) [Source](https://x.com/LearnWithBrij/status/2137435899562426690)
- ℹ Watched pages: 29 unchanged; agents.md changed only its example-project count (4951 to 4954), with no recommendation change. [Source](https://agents.md)
- Coverage gap: Ray Amjad feed returned HTTP 503; yt-dlp then required sign-in to confirm the client is not a bot. No videos from that channel were assessed. [Source](https://www.youtube.com/channel/UCLA7cJBnqr0nLF2bQBD9uUg)
- Source fallback: Claude Cookbooks commits page returned HTTP 429. The GitHub commits API was read successfully and returned no commits since Dec 28; the repository page was also read. [Source](https://github.com/anthropics/claude-cookbooks/commits/main/) [Source](https://api.github.com/repos/anthropics/claude-cookbooks/commits?since=2026-12-28T00:00:00Z&per_page=100)

### 2026-12-28

Review period: December 27–28, 2026. Existing features surfaced by new posts or videos are identified as such.

**Claude Code (December 27–28):**

| Date      | Version                  | News                                                                                                          | Source                                                       |
| --------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Dec 27–28 | —                        | Info: No new stable CLI release or in-period vendor article found.                                            | [Source](https://github.com/anthropics/claude-code/releases) |
| Dec 27    | Video / skill evaluation | Action: Compare actual task outputs, include a no-skill baseline and reserve held-out tasks.                  | [Source](https://www.youtube.com/watch?v=eNxW99ua70Y)        |
| Dec 27    | Video / prompt caching   | Useful: A model switch rebuilds the conversation cache; choose models with that cost in mind.                 | [Source](https://www.youtube.com/shorts/wK8AgLMzmyc)         |
| Dec 27    | Video / cleanup app      | Info: A third-party app advertises usage analysis and deletion; its broad usage-saving claims are unverified. | [Source](https://www.youtube.com/shorts/Z4vtjHV-WoU)         |

**GitHub Copilot CLI (December 27–28):**

| Date      | Version | News                                                | Source                                                   |
| --------- | ------- | --------------------------------------------------- | -------------------------------------------------------- |
| Dec 27–28 | —       | Info: No release or in-period vendor article found. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 27–28):**

| Date   | Version             | News                                                       | Source                                             |
| ------ | ------------------- | ---------------------------------------------------------- | -------------------------------------------------- |
| Dec 27 | 0.181.0-alpha.24–32 | Info: Pre-releases only; changes are assessed when stable. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (December 27–28):**

| Date      | Version | News                                                                                      | Source                                                   |
| --------- | ------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 27–28 | —       | Info: No release found; undated changelog items cannot establish a new in-period release. | [Source](https://github.com/anomalyco/opencode/releases) |

**Antigravity (December 27–28):**

| Date            | Version             | News                                                                                                        | Source                                                         |
| --------------- | ------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Dec 28 surfaced | X / existing Mobile | Action: Document cloud runs versus paired local hosts, and mobile app regional exclusions including Norway. | [Source](https://x.com/antigravity/status/2137356588222460088) |

**All four (December 27–28):**

| Date   | Version                 | News                                                                                                            | Source                                                        |
| ------ | ----------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Dec 27 | Video / shell and files | Info: Existing shell/file orchestration pattern; no evidence that native agent controls can be removed.         | [Source](https://www.youtube.com/shorts/jz0tnXM9a0I)          |
| Dec 27 | X / regression checks   | Useful: Move repeatable checks into tests, types or lint and prove they fail without the fix; already required. | [Source](https://x.com/addyosmani/status/2137071457217786299) |

**Relevance for aide:**

- ⭐ Extend the evaluation guidance in docs/REPLAY.md and the relevant evaluation scripts with a no-skill baseline and held-out tasks. Simon Scrapes surfaces Darwin; its repository confirms both ideas. Existing replay compares versions, but does not describe these controls. The video describes an older three-judge process; current Darwin 3.1 uses two judges. Do not adopt its performance claims or install it automatically. [Source](https://www.youtube.com/watch?v=eNxW99ua70Y) [Source](https://github.com/alchaincyf/darwin-skill/blob/master/README_EN.md)
- ⭐ Add an Antigravity Mobile note to docs/AI_SUPPORT_MATRIX.md and link the official setup from .claude/skills/ai-tools-reference/SKILL.md. The official X walkthrough surfaces existing functionality. Remote Agents run in a cloud sandbox; Remote Control uses an online local host. Native mobile apps exclude the EEA, including Norway, the UK and Switzerland; desktop, web and CLI remain supported there. [Source](https://x.com/antigravity/status/2137356588222460088) [Source](https://antigravity.google/docs/mobile/overview/) [Source](https://antigravity.google/docs/remote-control/)
- ✅ Convex’s captioned tips surface an existing prompt-cache cost: changing the model rebuilds the conversation cache. Add a short cost caveat and official link to the Claude reference. Keep the qualification that effort changes depend on model and provider; no blanket ban on model switching follows. [Source](https://www.youtube.com/shorts/wK8AgLMzmyc) [Source](https://code.claude.com/docs/en/prompt-caching)
- ✅ Addy Osmani’s shift-left advice agrees with the current regression-test rule, including proving the check fails without the fix. Portable instructions and visual mockups also agree with existing shared skills and documentation guidance. No new rule or runner change follows from these posts. [Source](https://x.com/addyosmani/status/2137071457217786299) [Source](https://x.com/sermakarevich/status/2137071799804608515) [Source](https://x.com/Voxyz_ai/status/2137299987923169366) [Source](https://code.claude.com/docs/en/best-practices)
- ℹ Philipp Schmid’s captioned short describes shell calls and files for logs, plans and memory. Aide already uses scripts and files; the short does not establish that native subagent lifecycle controls or permissions are unnecessary. [Source](https://www.youtube.com/shorts/jz0tnXM9a0I)
- ℹ Ben AI’s captioned cleanup-app short is a third-party demonstration, not a new CLI feature. Its complete usage visibility and claim that unused chats or skills consume usage were not independently established. Official artifact-app permissions do not validate those claims. The destructive-file incident on X is also an unverified report; no cleanup app, hook or dependency is installed. [Source](https://www.youtube.com/shorts/Z4vtjHV-WoU) [Source](https://support.claude.com/en/articles/18516354-install-an-artifact-as-an-app) [Source](https://x.com/yuhasbeentaken/status/2137175553031405642)
- ℹ All 17 Sources addresses were fetched. No in-period cookbook commit or Fowler article was found. Artificial Analysis exposes methodology, not chart values; no ranking was inferred. Anthropic News’s page date is not an article publication date. Of 30 watched addresses, 28 were unchanged; the hooks guide changed wording only and agents.md changed a repository popularity count, with no advice change. [Source](https://github.com/anthropics/claude-cookbooks/commits/main/) [Source](https://artificialanalysis.ai/agents/coding-agents) [Source](https://code.claude.com/docs/en/hooks-guide) [Source](https://agents.md)
- ℹ All 14 YouTube channels were listed, yielding 11 videos. Five were selected and four caption files were read. Who Reviews Hundreds of Pull Requests a Day? is unassessed: YouTube required sign-in to confirm the client was not a bot. Other videos were excluded by title/description or had already been assessed in the preceding review. [Source](https://www.youtube.com/shorts/EBOcP1_LBjQ)
- ℹ Fresh MyAI X collection was complete: 2026-12-27T04:30:31+00:00 to 2026-12-28T04:30:31+00:00; 217 posts collected, 5 retained. All collected post text and supplied article/quote data were read. This is a 24-hour interval, not a claim of coverage before it. Other posts were low-relevance, repeated, promotional or unverified. [Source](https://x.com/i/lists/1992629307080929379)

---

### 2026-12-27

Review period: December 26–27, 2026. Existing features surfaced by new posts or videos are identified as such.

**Claude Code (December 26–27):**

| Date      | Version               | News                                                                                                        | Source                                                       |
| --------- | --------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Dec 26–27 | —                     | Info: No new stable CLI release or dated in-period vendor article found.                                    | [Source](https://github.com/anthropics/claude-code/releases) |
| Dec 26    | Video / Projects      | Action: Distinguish a cloud project coordinating separate sessions from subagents inside one CLI session.   | [Source](https://www.youtube.com/shorts/CFDid-L4ZOE)         |
| Dec 26    | Video / existing apps | Action: Document installed artifact apps separately from CLI skills, with explicit per-app permissions.     | [Source](https://www.youtube.com/watch?v=Wpu8ANU-iAY)        |
| Dec 27    | Video / retrospective | Info: Simon Willison describes November 2025 as the everyday coding-agent turning point; no new capability. | [Source](https://www.youtube.com/shorts/DMhL3UD7x5I)         |

**GitHub Copilot CLI (December 26–27):**

| Date   | Version            | News                                                      | Source                                                   |
| ------ | ------------------ | --------------------------------------------------------- | -------------------------------------------------------- |
| Dec 26 | 1.0.130-12 preview | Info: Pre-release only; changes are assessed when stable. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 26–27):**

| Date      | Version             | News                                                  | Source                                             |
| --------- | ------------------- | ----------------------------------------------------- | -------------------------------------------------- |
| Dec 26–27 | 0.181.0 alpha.23–25 | Info: Pre-releases only; no new stable release found. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (December 26–27):**

| Date   | Version                 | News                                                      | Source                                                   |
| ------ | ----------------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| Dec 26 | native 0.1.0-preview.10 | Info: Pre-release only; changes are assessed when stable. | [Source](https://github.com/anomalyco/opencode/releases) |

**Antigravity (December 26–27):**

| Date            | Version           | News                                                                                                              | Source                                          |
| --------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Dec 26 surfaced | X / existing Apps | Action: Document that Apps deployment uses Remote Agents, including CLI remote mode, rather than a local session. | [Source](https://antigravity.google/docs/apps/) |

**All four (December 26–27):**

| Date   | Version              | News                                                                                                                                           | Source                                                        |
| ------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Dec 26 | X / design decisions | Useful: Report choices left open by the task and alternatives; the implementation step already records decisions and risks.                    | [Source](https://x.com/trq212/status/2136923689232855137)     |
| Dec 26 | X / larger tasks     | Useful: Give measurable outcomes, verify the running app, and challenge conclusions with fresh evidence; existing rules cover the core advice. | [Source](https://x.com/addyosmani/status/2136723307953262903) |

**Relevance for aide:**

- ⭐ Add a short Projects note to docs/AGENT_APPS.md under the Claude desktop app, with a link from the Claude section of docs/AI_SUPPORT_MATRIX.md. Lydia Hallie’s captioned video shows one conversation coordinating other sessions. The official Projects guide confirms that threads perform the work. Keep this separate from in-session CLI subagents and the board’s own queue. [Source](https://www.youtube.com/shorts/CFDid-L4ZOE) [Source](https://code.claude.com/docs/en/claude-projects)
- ⭐ Add a compact installed-artifact-app note to the Claude section of docs/AI_SUPPORT_MATRIX.md and link the official permissions reference from .claude/skills/ai-tools-reference/SKILL.md. Ben AI’s captioned video surfaces an existing Desktop feature, not a new CLI release. Apps can reuse connectors, but computer access requires permission; approval applies to one app version, with an exception for externally loaded code. [Source](https://www.youtube.com/watch?v=Wpu8ANU-iAY) [Source](https://support.claude.com/en/articles/18516354-install-an-artifact-as-an-app) [Source](https://claude.com/resources/articles/install-as-app)
- ⭐ Add an Antigravity Apps capability note to docs/AI_SUPPORT_MATRIX.md and link its setup from .claude/skills/ai-tools-reference/SKILL.md. Official X posts surface existing Remote Agents deployment, also reached through agy --remote-agent. Local sessions are excluded; eligible personal Pro/Ultra accounts can use Starter Tier. Keep this separate from the board’s Deploy. [Source](https://x.com/antigravity/status/2136872647807922298) [Source](https://antigravity.google/docs/apps/)
- ✅ Thariq’s design-choice prompt and Addy Osmani’s larger-task article support explicit outcomes, reproducible checks and visible assumptions. The implementation step already writes Decisions and risks; analysis records alternatives, testing covers regressions and unchanged-output rewrites, and setup-review covers stale rules. No new mandatory decision file, blanket Stop test loop or provider switch follows from this advice. [Source](https://x.com/trq212/status/2136923689232855137) [Source](https://x.com/addyosmani/status/2136723307953262903) [Source](https://code.claude.com/docs/en/best-practices)
- ℹ Simon Willison’s captioned short is a historical assessment of coding-agent adoption, not a new release or a proposed change. [Source](https://www.youtube.com/shorts/DMhL3UD7x5I)
- ℹ Fresh X reports about silent changes, multi-agent agreement, dramatic speedups and model rankings remain anecdotes or unverified comparisons. ArchiveExplorer’s full article was read, but its pricing, benchmark and universal cross-tool hook claims are not adopted as verified configuration guidance. No installer or runner change is justified by these reports alone. [Source](https://x.com/yuhasbeentaken/status/2136828210113286222) [Source](https://x.com/ArchiveExplorer/status/2136789935189348631) [Source](https://x.com/somi_ai/status/2137023212718616938)
- ℹ All 17 Sources addresses were fetched and reviewed for the period; all 30 watched addresses were unchanged. No in-period cookbook commit or Fowler article was found. Artificial Analysis exposes methodology but no chart scores in fetched text; no ranking was inferred. The date at the top of Anthropic News is not an article publication date. [Source](https://artificialanalysis.ai/agents/coding-agents) [Source](https://github.com/anthropics/claude-cookbooks/commits/main/)
- ℹ All 14 YouTube channels were listed; nine HTTP 503 feeds recovered through yt-dlp. Six videos were listed, four selected and three caption files read. Ray Amjad’s How Anthropic Works Today Is How You’ll Code in 2027 is unassessed: yt-dlp required sign-in to confirm the client was not a bot. Jas Wong’s holiday vlog and Claude’s robot short were excluded by title and description. [Source](https://www.youtube.com/watch?v=XUOJmBQdM5E)
- ℹ No mandatory source or watched page was unavailable. One supplemental help URL returned a web-tool Internal Error; the current install-an-artifact-as-an-app help page was then found and read. The report records the failed address and answer. [Source](https://support.claude.com/en/articles/18516354-install-an-artifact-as-an-app)

X coverage: 2026-12-26T04:30:56Z to 2026-12-27T04:30:56Z (UTC), exactly 24 hours rather than the whole review period; 223 posts collected and read, 14 retained as assessment context.

---

### 2026-12-26

Review period: December 25–26, 2026. Watched-page changes are dated when observed.

**Claude Code (December 25–26):**

| Date      | Version | News                                                                                                                                | Source                                                       |
| --------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Dec 25–26 | —       | Info: No new stable CLI release or in-period vendor article found. The news page’s current date is not an article publication date. | [Source](https://github.com/anthropics/claude-code/releases) |

**GitHub Copilot CLI (December 25–26):**

| Date      | Version              | News                                                            | Source                                                   |
| --------- | -------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 25–26 | 1.0.130-9–12 preview | Info: Pre-releases only; changes are not assessed until stable. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 25–26):**

| Date            | Version             | News                                                                                                                                         | Source                                                                                |
| --------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Dec 25          | 0.181.0 alpha.21–22 | Info: Pre-releases only; no newer stable release found.                                                                                      | [Source](https://github.com/openai/codex/releases)                                    |
| Dec 26 observed | Watched guide       | Useful: New API integrations should use the current Python example with in-memory Agents SDK diffs; the standalone patch script is archived. | [Source](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide) |

**OpenCode (December 25–26):**

| Date      | Version | News                                                                                                              | Source                                                   |
| --------- | ------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 25–26 | —       | Info: No new release in the period. The undated website feature list does not establish a new stable CLI release. | [Source](https://github.com/anomalyco/opencode/releases) |

**Antigravity (December 25–26):**

| Date   | Version                   | News                                                                                                                                                           | Source                                                |
| ------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Dec 25 | Video / existing features | Action: Clarify Orchestrator, App/Web automations versus conversation timers, and permissions; a project folder alone does not guarantee filesystem isolation. | [Source](https://www.youtube.com/watch?v=7biuovOF5b8) |

**All four (December 25–26):**

| Date   | Version              | News                                                                                                                                                                   | Source                                                           |
| ------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Dec 25 | X / agent-evals      | Useful: Evaluate real side effects, repeat cases and test graders with bad-agent controls. Existing replay and planted-defect checks already cover the central advice. | [Source](https://x.com/sermakarevich/status/2136348398689403284) |
| Dec 25 | X / outcome guidance | Useful: Give the agent a goal and a measure of success; existing goal-driven and verification rules already support this.                                              | [Source](https://x.com/addyosmani/status/2136566249249468429)    |

**Relevance for aide:**

- ⭐ Add a compact Antigravity capability note to docs/AI_SUPPORT_MATRIX.md beyond the version rows, with the verified links also available from .claude/skills/ai-tools-reference/SKILL.md. Orchestrator alternates planner and executor in one conversation, not independent reviewer agents. Distinguish persistent App/Web automations from conversation-scoped /schedule. Explain that file access depends on permissions and sandboxing, not merely the project folder. These are existing features surfaced by the captioned video, not a new release. [Source](https://www.youtube.com/watch?v=7biuovOF5b8) [Source](https://antigravity.google/docs/learn/choosing-an-agent-pattern/) [Source](https://antigravity.google/docs/commands/automation/) [Source](https://antigravity.google/docs/permissions/)
- ✅ Grace Leung’s captioned video recommends reusable instructions and skills, a common brief, planning before building, a fresh browser check, new chats for unrelated tasks, and small teams unless work splits independently. This bears on step instructions, review, context guidance and model selection. Existing rules cover the main workflow; creator quota and speed claims do not justify changing runner defaults. [Source](https://www.youtube.com/watch?v=7biuovOF5b8)
- ✅ The watched Codex guide now directs new Responses API integrations to its current Python example and archives the standalone patch script. This applies to custom API integrations; the CLI runner needs no patch-application change. The broader guide rewrite was already assessed on December 24. [Source](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
- ✅ The fresh agent-evals article and repository advocate checking actual side effects, repeated cases and negative controls. docs/REPLAY.md already describes repeats and planted/clean cases; no LangGraph dependency or new evaluation framework is needed on this evidence. [Source](https://x.com/sermakarevich/status/2136348398689403284) [Source](https://github.com/sermakarevich/agent-evals)
- ✅ Addy Osmani’s outcome-and-success-measure advice fits existing goal-driven work and end-to-end verification. Theo’s reposted audit prompts repeat advice assessed December 25; no blanket parallelism, suite repetition or automatic merging is adopted. [Source](https://x.com/addyosmani/status/2136566249249468429) [Source](https://x.com/Deepusleepy/status/2136575319859769349)
- ℹ Claims about silent scientific-data changes, suspensions, model rankings and t3os performance remain reports or anecdotes, not verified general failures of the installed CLIs. The AAIF language-design article is a prediction, not a released workflow requirement. No provider or runner setting is changed. [Source](https://x.com/somi_ai/status/2136583359199682990) [Source](https://x.com/theo/status/2136532744041607632) [Source](https://x.com/AgenticAIFdn/status/2136661302231597297)
- ℹ All 17 Sources addresses and all 30 watched addresses were fetched. The Codex guide changed advice; agents.md changed only a repository counter from 4944 to 4948. Artificial Analysis chart scores were unavailable in fetched text, so no ranking is inferred. No in-period cookbook commit or Fowler article was found. [Source](https://agents.md) [Source](https://artificialanalysis.ai/agents/coding-agents)
- ℹ All 14 YouTube channels were listed, with 12 HTTP 503 feeds recovered through yt-dlp. Two videos were listed. Grace Leung’s captions were read; Jas Wong’s checkout-security and shopping vlog was excluded by title and description. No chosen video lacked captions. [Source](https://www.youtube.com/watch?v=7biuovOF5b8) [Source](https://www.youtube.com/watch?v=yvINwcBUF4A)
- ℹ Supplemental Google documentation was read through the web tool after direct curl returned HTTP 403; the initial /docs/automations address failed and was replaced by /docs/commands/automation/. The supplemental t3os.dev fetch returned HTTP 403 and was not read. All mandatory source tables were covered. [Source](https://antigravity.google/docs/commands/automation/) [Source](https://antigravity.google/docs/permissions/) [Source](https://t3os.dev)

X coverage: 2026-12-25T04:30:41Z to 2026-12-26T04:30:41Z (UTC), exactly 24 hours rather than the whole review period; 228 posts collected and read, 12 retained as assessment context.

---

### 2026-12-25

Review period: December 24–25, 2026. Watched-page changes are dated when observed.

**Claude Code (December 24–25):**

| Date   | Version      | News                                                                                                                                             | Source                                                                         |
| ------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Dec 24 | 2.1.358      | Info: Windows Git Bash auto-mode rm checks; already assessed Dec 24, no new stable release.                                                      | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.358)      |
| Dec 24 | X / settings | Action: History-retention advice exposes a reference gap: document CLI transcript cleanup, Desktop/Cowork exceptions and valid retention values. | [Source](https://code.claude.com/docs/en/settings-reference#cleanupperioddays) |

**GitHub Copilot CLI (December 24–25):**

| Date      | Version             | News                                                                                                                    | Source                                                                                                         |
| --------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Dec 24–25 | 1.0.130-7–9 preview | Info: Pre-releases only; not assessed as stable.                                                                        | [Source](https://github.com/github/copilot-cli/releases)                                                       |
| Dec 24    | JetBrains plugin    | Info: Cron automations, remote sessions, MCP elicitation and assisted approvals; IDE features, not a new CLI scheduler. | [Source](https://github.blog/changelog/2026-12-24-automations-cron-trigger-and-more-in-copilot-for-jetbrains/) |

**OpenAI Codex CLI (December 24–25):**

| Date      | Version             | News                                                                                                                                   | Source                                                |
| --------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Dec 24–25 | 0.181.0 alpha.14–22 | Info: Pre-releases only; not assessed as stable.                                                                                       | [Source](https://github.com/openai/codex/releases)    |
| Dec 24    | Video               | Useful: Combine source files around a question, expose calculations for checking, iterate and use Persistent mode for difficult tasks. | [Source](https://www.youtube.com/watch?v=0R96QvzoPfI) |

**OpenCode (December 24–25):**

| Date      | Version | News                                                                                                       | Source                                                   |
| --------- | ------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 24–25 | —       | Info: No new release in the period; undated website features are not evidence of a new stable CLI release. | [Source](https://github.com/anomalyco/opencode/releases) |

**All four (December 24–25):**

| Date   | Version           | News                                                                                                                                                                                            | Source                                                  |
| ------ | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Dec 24 | X workflow advice | Useful: Reproduce historical failures in evals; measure tool/CI delays; challenge audit findings before deleting code. Existing replay, review evaluation and testing rules cover much of this. | [Source](https://x.com/theo/status/2136193760891724100) |

**Relevance for aide:**

- ⭐ Add transcript-retention semantics to .claude/skills/ai-tools-reference/SKILL.md and assess an explicit retention policy in the Claude installer. cleanupPeriodDays defaults to 30, requires a positive integer and rejects 0; Desktop/Cowork normally keep transcripts longer. This is existing behaviour raised by fresh X advice, not a new release. Do not silently impose six-month retention. [Source](https://code.claude.com/docs/en/settings-reference#cleanupperioddays)
- ✅ Theo recommends reproducing failures from real agent history before improving prompts and tools; docs/REPLAY.md already describes fixed-defect review/verification cases. His measurement-first CI/tool advice and adversarial audit advice fit existing testing and untangle rules; do not adopt blanket ten-suite runs, automatic merges or unbounded parallelism. [Source](https://x.com/theo/status/2136193760891724100)
- ✅ OpenAI video: work from a clear question across files, expose evidence and calculations, revise against results, and use Persistent mode for hard tasks. Relevant to task analysis and verification guidance; this is not evidence of a new headless CLI flag. [Source](https://www.youtube.com/watch?v=0R96QvzoPfI)
- ℹ️ Independent-review, effort-level and model-ranking anecdotes on X are not controlled evidence for changing runner defaults. Existing replay evaluation is the appropriate way to compare them. [Source](https://x.com/theo/status/2136019536705200493)
- ℹ️ The gh-secure repository confirms status and dry-run controls, but the repost does not establish a new CLI feature or a need to alter this repository. No security settings were changed. [Source](https://github.com/GitHubSecurityLab/gh-secure)
- ℹ️ All 17 Sources addresses were fetched. All 30 watched addresses were fetched; agents.md changed only a repository counter (4942 to 4944), with no changed advice. Artificial Analysis chart values were unavailable in fetched text; no ranking was inferred. No in-period cookbook commit or Fowler article was found. [Source](https://agents.md)
- ℹ️ All 14 YouTube channels were listed; 13 feeds returned HTTP 503 and succeeded through yt-dlp. Two videos were listed. OpenAI captions were read; Jas Wong’s creator/security vlog was excluded based on its title and description, rather than assessed from unwatched content. No chosen video lacked captions. [Source](https://www.youtube.com/watch?v=deIxyWooUyI)
- ℹ️ Fresh X collection was complete: 295 collected posts, 11 retained as assessment context. Product demos, holiday quotas, reposts and unsupported model claims do not justify installer or runner changes. [Source](https://api.x.com/2/lists/1992629307080929379/tweets)

X coverage: 2026-12-24T04:30:32Z to 2026-12-25T04:30:32Z (UTC), a 24-hour interval rather than the whole review period; 295 posts collected, 11 retained.

---

### 2026-12-24

Review period: December 23–24, 2026. Watched-page changes are dated when observed.

**Claude Code (December 23–24):**

| Date   | Version     | News                                                                                                                                                                     | Source                                                                    |
| ------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Dec 24 | 2.1.358     | ℹ Windows auto mode improves checks for Git Bash rm commands with implicit targets; no change to this macOS board, which does not run in auto mode.                      | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.358) |
| Dec 23 | X thread    | ⭐ Boris Cherny: outcome-based requests, a verify skill, and explicit product/design/security principles; ✅ existing end-to-end verification and independent review.    | [Source](https://x.com/bcherny/status/2135821781680509089)                |
| Dec 23 | Article     | ⭐ Golden-library engineering: independent acceptance evidence, locked requirements and adversarial tests; transfer the engineering checks, not the mathematical claims. | [Source](https://www.anthropic.com/research/tools-for-a-golden-library)   |
| Dec 23 | X follow-up | ℹ Project messaging announcement points to a Dec 22 Claude-app beta; not a new CLI messaging interface.                                                                  | [Source](https://claude.com/changelog/projects-can-message-each-other)    |
| Dec 23 | Videos      | ✅ Blind model comparisons, reference-based deliverables and fresh visual reviewers; three captioned videos offer workflow lessons.                                      | [Source](https://www.youtube.com/watch?v=sJKr_hRTdeg)                     |

**GitHub Copilot CLI (December 23–24):**

| Date   | Version           | News                                                                                 | Source                                                   |
| ------ | ----------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Dec 23 | 1.0.130-6 preview | ℹ Pre-release only; not assessed as stable. No newer in-period vendor article found. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 23–24):**

| Date            | Version            | News                                                                                                                                      | Source                                                                                |
| --------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Dec 23          | 0.180.0            | ℹ Stable release was assessed in the Dec 23 review; no newer stable release found.                                                        | [Source](https://github.com/openai/codex/releases/tag/rust-v0.180.0)                  |
| Dec 23–24       | 0.181.0 alpha.3–15 | ℹ Pre-releases only; not assessed as stable.                                                                                              | [Source](https://github.com/openai/codex/releases)                                    |
| Dec 24 observed | Watched guide      | ⭐ Rewritten API guide replaces the long historical starter prompt with short, tool-matched instructions and application-enforced checks. | [Source](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide) |

**OpenCode (December 23–24):**

| Date   | Version                | News                                                                                                  | Source                                                                               |
| ------ | ---------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Dec 23 | cli-rs 0.1.0-preview.9 | ℹ Preview terminal client; bundled stable server remains 2.6.7. No new stable release in this period. | [Source](https://github.com/anomalyco/opencode/releases/tag/cli-rs-v0.1.0-preview.9) |

**All four (December 23–24):**

| Date          | Version  | News                                                                                                                            | Source                                                                                            |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Dec 23 update | Security | ⚠️ LeaderboardCoup update: initially clean skills gained a Windows backdoor; passing directory audits did not establish safety. | [Source](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/) |

**Relevance for aide:**

- ⭐ Codex guide changed its recommendations: keep instructions short and applicable to the supplied tools. Audit shared rules and step prompts, and record the current guidance in the reference; the older notebook is historical. [Source](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
- ⭐ Boris Cherny recommends goals and success measures instead of prescribing every intermediate action, a project-local verify skill, and explicit product/design/threat context. These touch step instructions, verification guidance and project documentation. [Source](https://x.com/bcherny/status/2135821781680509089)
- ⭐ Anthropic’s golden-library article separates requirement evidence from implementation and locks statements before proof work. Apply that engineering lesson to acceptance criteria, independent checks and review; existing RED and planted-review tests cover part of it. [Source](https://www.anthropic.com/research/tools-for-a-golden-library)
- ⚠️ JFrog’s Dec 23 update shows that a previously clean skill repository can gain a backdoor while directory audits remain green. Review source pinning and script inspection in skill installation guidance; this is not evidence of an infection on this host. [Source](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)
- ✅ Chase AI blind test: judge outputs before revealing the model and compare completed-task cost and time. The small creative-task sample and different native harnesses do not establish a universal coding ranking. [Source](https://www.youtube.com/watch?v=sJKr_hRTdeg)
- ✅ Chase AI 3D workflow: agree on a reference and quality bar, then have a separate evaluator compare the delivered artifact with it. Relevant to task analysis and review; no Blender or paid rendering integration is needed. [Source](https://www.youtube.com/watch?v=JAK_xEmRack)
- ✅ Bart Slodyczka: inspect actual output, ask a fresh reviewer to critique it, and make a bounded second pass. Relevant to browser/visual review guidance, without adding layout assertions. [Source](https://www.youtube.com/watch?v=ct_DHWdHhWQ)
- ℹ Convex holiday interview gives brief tips on cache continuity and trying different models, but no demonstrated new mechanism or change to Aide. [Source](https://www.youtube.com/watch?v=3JDywUo7AR0)
- ℹ Project messaging was announced Dec 22 and resurfaced on X Dec 23; it is a Claude-app beta with first-contact permission, not a headless runner interface. [Source](https://claude.com/changelog/projects-can-message-each-other)
- ℹ Chrome DevTools context comments resurfaced on X Dec 23; the primary article is dated Dec 8, outside this review period. Do not report it as a new Dec 23 release. [Source](https://developer.chrome.com/blog/devtools-agents-context-comments?hl=en)
- ℹ All 17 Sources addresses and all 30 watched addresses (including followed model pages) were fetched. agents.md changed only repository counters; the other watched pages were unchanged. Artificial Analysis exposes chart placeholders, so no rankings were inferred. No in-period cookbook commits or Fowler articles were found. [Source](https://agents.md)
- ℹ Fresh X collection was complete. Third-party model/quota claims, audio-generation anecdotes and product demos do not justify runner or model-default changes without stronger evidence. [Source](https://api.x.com/2/lists/1992629307080929379/tweets)

X coverage: 2026-12-23 04:30:50 UTC to 2026-12-24 04:30:50 UTC; 398 collected, 28 retained after relevance filtering. This interval is only the last 24 hours. All 14 YouTube channels were listed (6 videos); captions were read for 4 selected videos, with no selected video missing captions. Thirteen feeds returned HTTP 503 and were recovered through yt-dlp. No source or channel remained unavailable.


### 2026-12-23

**Claude Code (December 22–23):**

| Date      | Version     | News                                                                                 | Source                                                       |
| --------- | ----------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Dec 22–23 | 2.1.355–357 | Info: Bug fixes and reliability improvements; no detailed behavior change published. | [Source](https://github.com/anthropics/claude-code/releases) |

**GitHub Copilot CLI (December 22–23):**

| Date      | Version             | News                                             | Source                                                   |
| --------- | ------------------- | ------------------------------------------------ | -------------------------------------------------------- |
| Dec 22–23 | 1.0.130-2–6 preview | Info: Pre-releases only; not assessed as stable. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (December 22–23):**

| Date      | Version                       | News                                                                                                                                                              | Source                                                               |
| --------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 23    | 0.180.0                       | Warning: Automatic approval review defaults; Action: headless effort, service-tier, reviewer, search and memory controls; Useful: MCP tasks and compaction fixes. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.180.0) |
| Dec 22–23 | 0.180 alpha / 0.181 alpha.1–4 | Info: Pre-releases only; not assessed as stable.                                                                                                                  | [Source](https://github.com/openai/codex/releases)                   |

**OpenCode (December 22–23):**

| Date   | Version                | News                                                                                                                                                       | Source                                                              |
| ------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 22 | 2.6.7                  | Useful: Headless queued-prompt hang fix, MCP OAuth fixes and wider Persistent support; Warning: env_secrets, idle_compaction and wait experiments removed. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.7) |
| Dec 22 | cli-rs 0.1.0-preview.8 | Info: Preview terminal client only.                                                                                                                        | [Source](https://github.com/anomalyco/opencode/releases)            |

**Relevance for aide:**

- ⚠️ Codex default approval review needs a runner/configuration compatibility check; document the new exec controls in the support matrix and reference. [Source](https://github.com/openai/codex/releases/tag/rust-v0.180.0)
- ✅ OpenCode fixes queued headless prompts and MCP OAuth refresh; Persistent expands to supported Responses API models. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.7)
- ⚠️ OpenCode removes three opt-in experiments; check installed configuration and document their removal. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.7)
- ✅ Simon Scrapes: scoped context, measurable verification and fewer agent handoffs agree with existing rules; examine the remaining globally loaded instructions. [Source](https://www.youtube.com/watch?v=s7VmuWUpl-M)
- ✅ Convex Threadbear walkthrough: explicit decision cards and one thread per task are relevant to board decisions and job isolation. [Source](https://www.youtube.com/watch?v=-PTJVVte2mw)
- ✅ OpenAI/Qodo short: quality, governance and standards remain necessary when code generation gets easy; relevant to existing review and test requirements. [Source](https://www.youtube.com/shorts/XBz1yGo2NH4)
- ℹ Ben AI plugin catalogue and Chase AI 3D workflow are optional application-specific integrations; no demonstrated change needed to the installers or rules. [Source](https://www.youtube.com/watch?v=3nFkl33KZDw)
- ℹ agents.md changed only repository counters; no advice changed. [Source](https://agents.md)
- ℹ X unavailable: HTTP 402 Payment Required, credits depleted. No posts assessed. [Source](https://api.x.com/2/lists/1992629307080929379/tweets)


### 2026-12-22

Review period: December 21–22, 2026.

**Claude Code (Dec 21–22):**

| Date      | Version | News                                                                                                                                                    | Source                                                                                                             |
| --------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Dec 21    | 2.1.354 | ⭐ Opus/Sonnet 5.6; medium effort resets, provider migration caveats, sandbox.filesystem.ask; headless/worktree fixes; structured-output hook reversal. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.354)                                          |
| Dec 21–22 | —       | ⭐ Prompting guidance adds 5.6; Sonnet formatting rules can suppress requested lists.                                                                   | [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) |

**GitHub Copilot CLI (Dec 21–22):**

| Date      | Version             | News                                                                                           | Source                                                                                                              |
| --------- | ------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Dec 21–22 | 1.0.130-0–3 preview | ℹ Pre-releases only; not assessed as stable.                                                   | [Source](https://github.com/github/copilot-cli/releases)                                                            |
| Dec 21    | —                   | ⭐ GitHub staff skill workflows: source evidence, explicit unknown cases and a teammate trial. | [Source](https://github.blog/ai-and-ml/github-copilot/these-are-the-copilot-skills-github-employees-use-every-day/) |
| Dec 21    | —                   | ℹ Opus/Sonnet 5.6 announced in Copilot; GPT-Ada private preview.                               | [Source](https://github.blog/changelog/label/copilot/)                                                              |

**OpenAI Codex CLI (Dec 21–22):**

| Date      | Version             | News                                                                                                                               | Source                                                                                |
| ---       | ---                 | ---                                                                                                                                | ---                                                                                   |
| Dec 21–22 | 0.180.0 alpha.13–21 | ℹ Alpha releases only; latest stable changelog remains December 17.                                                                | [Source](https://github.com/openai/codex/releases)                                    |
| Dec 21    | —                   | ℹ WebMCP booking example concerns website agents, not coding-agent work.                                                           | [Source](https://learn.chatgpt.com/blog/webmcp-with-dots)                             |
| Dec 22    | —                   | ℹ Watched apply_patch examples replace GPT-5.1-Codex-Max with gpt-5.6-sol; no matching integration in this repository established. | [Source](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide) |

**OpenCode (Dec 21–22):**

| Date   | Version                | News                                                                | Source                                                   |
| ---    | ---                    | ---                                                                 | ---                                                      |
| Dec 21 | cli-rs 0.1.0-preview.7 | ℹ Preview release only; no stable change since the previous review. | [Source](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⭐ Update model and effort guidance for Claude 5.6, including explicit model pins, provider availability and the breaking Sonnet thinking setting. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.354)
- ⚠️ Structured-output enforcement must use PreToolUse on StructuredOutput; SubagentStop support introduced in 2.1.353 is reverted. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.354)
- ⭐ Review MCP hook retry/failure policy and headless lifecycle assumptions; hooks can run twice and need onFailure:block to fail closed. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.354)
- ⭐ Add an unfamiliar-input example and an independent teammate trial to skill authoring guidance; retain source wording for substantive claims. [Source](https://github.blog/ai-and-ml/github-copilot/these-are-the-copilot-skills-github-employees-use-every-day/)
- ⭐ Reconcile Sonnet 5.6 list formatting guidance with writing rules and evaluate effort before changing defaults. [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- ✅ Captioned Mac mini setup demonstrates host separation and recovery testing; broad permissions and disabled disk encryption are not recommendations for Aide. [Source](https://www.youtube.com/watch?v=GVcnj-od6MI)
- ✅ Captioned model comparison uses blind tasks plus time/cost; use repository replay rather than adopting its subjective ranking. [Source](https://www.youtube.com/watch?v=dvOIp3YK4gQ)
- ✅ Captioned Qodo story highlights dependencies across repositories and actionable review findings; vendor uplift is not independently reproduced. [Source](https://www.youtube.com/watch?v=Q1ZCj4CJ8-o)
- ⭐ Captioned Thomas Dohmke talk links session evidence to commits to support review of intent; assess traceability in review reports. [Source](https://www.youtube.com/watch?v=7XXHDXxkvLg)
- ℹ Claude launch short captions contain only music/sound labels; product claims unassessed from captions. [Source](https://www.youtube.com/shorts/hSEQpCT99fA)
- ℹ Other watched diffs clarify examples, update model links or counters; no further coding workflow change established. [Source](https://agents.md)
- ⚠️ X not read: HTTP 402 Payment Required, credits depleted. [Source](https://api.x.com/2/lists/1992629307080929379/tweets)


### 2026-12-21

Review period: December 20–21, 2026.

**Claude Code (Dec 20–21):**

| Date      | Version | News                                                                                                            | Source                                                   |
| ---       | ---     | ---                                                                                                             | ---                                                      |
| Dec 20–21 | —       | Action: Best-practices update: AGENTS.md fallback, explicit delegation, hook enforcement and worktree guidance. | [Source](https://code.claude.com/docs/en/best-practices) |

**GitHub Copilot CLI (Dec 20–21):**

| Date      | Version           | News                                        | Source                                                   |
| ---       | ---               | ---                                         | ---                                                      |
| Dec 20–21 | 1.0.130-0 preview | ℹ Pre-release only; not assessed as stable. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (Dec 20–21):**

| Date      | Version             | News                                          | Source                                             |
| ---       | ---                 | ---                                           | ---                                                |
| Dec 20–21 | 0.180.0 alpha.12–13 | ℹ Alpha releases only; no new stable release. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (Dec 20–21):**

| Date      | Version | News                                                                            | Source                                                              |
| ---       | ---     | ---                                                                             | ---                                                                 |
| Dec 20–21 | 2.6.6   | ℹ Experimental GUI plugins on Web and remote servers; UI and performance fixes. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.6) |

**Relevance for aide:**

- ⭐ Review the support matrix and tool reference for AGENTS.md fallback: adding CLAUDE.md or CLAUDE.local.md requires importing AGENTS.md to keep both. [Source](https://code.claude.com/docs/en/best-practices)
- ⭐ Review agent and worktree guidance: delegation is discretionary; the page drops worktree.symlinkDirectories and recommends installing dependencies. Hook failure blocking is explicitly scoped to events such as PreToolUse. [Source](https://code.claude.com/docs/en/best-practices)
- ℹ Other watched changes are link-label edits and repository counters, not changed recommendations.
- ℹ All 14 YouTube channels listed successfully (six through yt-dlp after feed HTTP 503); four videos listed, none selected for captions because their subjects are consumer demos, content production, robotics or general business security.
- ⚠️ X unavailable: HTTP 402 Payment Required, credits depleted; no posts assessed.

### 2026-12-20

Review period: December 19–20, 2026.

**Claude Code (Dec 19–20):**

| Date      | Version | News                                                                                     | Source                                 |
| ---       | ---     | ---                                                                                      | ---                                    |
| Dec 19–20 | —       | No new CLI release; monthly video recap covers desktop appearance and consumer features. | [Source](https://claude.com/changelog) |

**GitHub Copilot CLI (Dec 19–20):**

| Date      | Version | News                                             | Source                                                   |
| ---       | ---     | ---                                              | ---                                                      |
| Dec 19–20 | —       | No release or newly dated article in the period. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (Dec 19–20):**

| Date      | Version | News                                                                                                      | Source                                                |
| ---       | ---     | ---                                                                                                       | ---                                                   |
| Dec 19–20 | —       | No new CLI release; official developer video demonstrates Persistent mode and native video understanding. | [Source](https://www.youtube.com/watch?v=rULRmRt6UT0) |

**OpenCode (Dec 19–20):**

| Date      | Version | News                                                                                                                         | Source                                                              |
| --------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 19–20 | 2.6.5   | ✅ Empty-stop continuation, stateless Code Mode llm calls, MCP OAuth headers; Gemini Helium default for new Google sessions. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.5) |

**Relevance for aide:**

- ✅ OpenCode 2.6.5 improves unattended execution and MCP interoperability; no installer change established.
- ✅ Captioned OpenAI video explains Persistent mode; update capability guidance after checking CLI versus app availability.
- ✅ Captioned Bart Slodyczka evaluation supports unseen cases, baseline controls and structural security checks; reported scores are not independently reproduced.
- ⭐ Captioned Ben AI video recommends retained design feedback and approved examples; consider this for design guidance.
- ✅ Captioned Agentic AI Foundation short highlights the gap between generated changes and reviewer understanding.
- ℹ Captioned Claude monthly roundup concerns mostly consumer features and desktop appearance; no change required.
- ℹ Watched agents.md changed only repository counters; all other watched pages unchanged.
- ⚠️ X unavailable: HTTP 402 Payment Required, credits depleted; no posts assessed.



### 2026-12-19

Review period: December 18–19, 2026.

**Claude Code (Dec 18–19):**

| Date   | Version | News                                                                                                                                                  | Source                                                                                                         |
| ------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Dec 18 | 2.1.353 | Warning: MCP skills GA; earlier_results in headless JSON; hook failure and user-setting precedence changes; native rollback policy changes January 6. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.353)                                      |
| Dec 18 | article | Action: Required security review and a maintained threat model; evaluate against past vulnerabilities.                                                | [Source](https://claude.com/resources/articles/seven-security-projects-defenders-start-now)                    |
| Dec 18 | article | Useful: Safeguards belong in architecture; review privacy, retention and access.                                                                      | [Source](https://claude.com/resources/articles/salesforce-meir-amiel-on-why-safeguards-belong-in-architecture) |

**GitHub Copilot CLI (Dec 18–19):**

| Date   | Version           | News                                                                                                                  | Source                                                                |
| ------ | ----------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Dec 18 | 1.0.129           | Action: Project skills and MCP paths; Warning: malformed JSON fails non-interactive runs; sandbox isolates SSH agent. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.129) |
| Dec 18 | 1.0.129-5 preview | Info: Pre-release only, not assessed as stable.                                                                       | [Source](https://github.com/github/copilot-cli/releases)              |

**OpenAI Codex CLI (Dec 18–19):**

| Date   | Version         | News                                                | Source                                             |
| ------ | --------------- | --------------------------------------------------- | -------------------------------------------------- |
| Dec 18 | 0.180 alpha.4–8 | Info: Alpha builds only; no new stable CLI release. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (Dec 18–19):**

| Date   | Version | News                                                                                                          | Source                                                              |
| ------ | ------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 18 | 2.6.4   | Useful: Middle truncation preserves output ends; non-interactive shell defaults and persistent-shell cleanup. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.4) |

**Relevance for aide:**

- ⭐ Claude Code and Copilot stable changes require reference and compatibility updates.
- ⭐ Security article recommends required security review and a threat model maintained with code changes.
- ✅ Salesforce article reinforces architecture-level controls; examine report retention.
- ✅ Four captioned videos inform model evaluation, review cases, measurable goals and persistent-mode documentation; see session follow-ups.
- ✅ OpenCode 2.6.4 changes shell defaults and truncation; review reference guidance.
- ℹ Watched pages: seven changed; agents.md only counters, model pages mainly wording, navigation and clarification. No newly reversed coding recommendation identified.
- ⚠️ X unavailable: HTTP 402 Payment Required, credits depleted. No posts assessed.


### 2026-12-18

Review period: December 17–18, 2026.

**Claude Code (Dec 17–18):**

| Date   | Version | News                                                                                                                        | Source                                                                                               |
| ------ | ------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Dec 17 | 2.1.352 | MCP parameter deny/ask rules, localhost port allowlist; headless resume/output and subagent fixes; changed review defaults. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.352)                            |
| Dec 17 | article | ✅ Evaluate models on real work, effort, quality, cost and consistency; relevant to existing replay evaluations.            | [Source](https://claude.com/resources/articles/how-teams-evaluate-new-models)                        |
| Dec 17 | article | ⭐ Build an incident-based evaluation set and measure the longest wait before expanding automation.                         | [Source](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start) |

**GitHub Copilot CLI (Dec 17–18):**

| Date      | Version              | News                                                                                                        | Source                                                   |
| ---       | ---                  | ---                                                                                                         | ---                                                      |
| Dec 17–18 | 1.0.129-2…5 previews | ℹ Pre-releases only; not assessed as stable changes.                                                        | [Source](https://github.com/github/copilot-cli/releases) |
| Dec 17–18 | cloud/metrics        | ℹ Cloud dotfiles, Xcode general availability and usage metrics updates; no CLI installer change identified. | [Source](https://github.blog/changelog/label/copilot/)   |

**OpenAI Codex CLI (Dec 17–18):**

| Date      | Version                   | News                                                                                                                    | Source                                                               |
| --------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 17    | 0.179.0                   | ✅ Fresh approval for unsandboxed retries, symlink read-only enforcement and MCP recovery; TUI navigation improvements. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.179.0) |
| Dec 17–18 | 0.180 alpha / 0.179 alpha | ℹ Pre-releases only; not assessed as stable changes.                                                                    | [Source](https://github.com/openai/codex/releases)                   |

**OpenCode (Dec 17–18):**

| Date   | Version     | News                                                                                                               | Source                                                              |
| ---    | ---         | ---                                                                                                                | ---                                                                 |
| Dec 17 | 2.6.0–2.6.3 | ⚠️ Context caps, automation timeout defaults and foreground shell wait change; Desktop/Web UI migration and fixes. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.0) |

**Relevance for aide:**

- ⭐ Claude Code 2.1.352: document MCP parameter rules and sandbox.network.allowLocalPorts in the reference and support matrix; check whether runner hook handling depends on command output.
- ⚠️ OpenCode 2.6.0: verify runner timeout assumptions and document provider context caps and overrides; GUI plugin migration does not affect the thin CLI installer.
- ✅ Codex 0.179.0 fixes sandbox isolation and transient MCP startup failures; useful for unattended runs, no configuration change required.
- ✅ Model evaluation article supports the existing replay approach: real tasks, repeated runs and quality/cost comparisons.
- ⭐ SDLC article: extend review evaluation cases with incident/revert examples and measure board waiting time before choosing further automation.
- ℹ Watched pages changed: navigation/share controls, an agents.md project count and Rust SDK example syntax; no changed agent-work recommendation identified.
- X unavailable: HTTP 402 Payment Required, credits depleted. No posts assessed. All official source addresses and watched pages were fetched successfully.
- ✅ Chase AI video: ambitious optimization goals are useful only with a measured baseline and explicit scope; reported 315x gain is anecdotal.
- ⭐ Simon Scrapes video: compare skills with and without the skill on real jobs, and remove or trim those that do not improve results; touches skill evaluation.
- ✅ Convex Threadbear video: explicit decision requests and retained project decisions bear on board handoffs; account pooling and claimed transcript deletion are not adopted or verified.
- ✅ OpenAI CodeRabbit video: cross-file review cases and duplicate findings bear on review evaluation; reported improvement is a vendor testimonial.
- ✅ OpenAI MIXI video: retaining failures as context bears on regression tests and reusable evaluation cases; game QA is outside the CLI installer.


### 2026-12-17

Review period: December 16–17, 2026.

**Claude Code (Dec 16–17):**

| Date   | Version     | News                                                                                                                                                                                | Source                                                                                  |
| ---    | ---         | ---                                                                                                                                                                                 | ---                                                                                     |
| Dec 16 | 2.1.349–351 | MCP events beta, interactive Platform plugin and web-search model setting; fixes for resumed calls, forked skills and hooks. Sandbox startup and background-output behavior change. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.349)               |
| Dec 16 | article     | Reassess instructions, enforce irreversible boundaries outside prompts, protect checks and verify long-running work.                                                                | [Source](https://claude.dev/blog/rethinking-claude-code-best-practices/)                |
| Dec 16 | article     | Separate disposable review artifacts from maintained dashboards; preserve useful prompts.                                                                                           | [Source](https://claude.com/resources/articles/how-the-claude-code-team-uses-artifacts) |

**GitHub Copilot CLI (Dec 16–17):**

| Date      | Version              | News                                                                                                                                                | Source                                                                                                         |
| ---       | ---                  | ---                                                                                                                                                 | ---                                                                                                            |
| Dec 16    | 1.0.128              | Agent Plugins 1.1 portable hooks/skills, MCP profiles/extensions; model fallback, eight-denial schedule stop and host policies for remote sessions. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.128)                                          |
| Dec 16–17 | 1.0.129-0…2 previews | Pre-releases only; project skill/MCP paths and sandbox changes are not assessed as stable.                                                          | [Source](https://github.com/github/copilot-cli/releases)                                                       |
| Dec 16    | article              | Evaluate skill discovery and outcomes on real inputs before tuning; compare repeated runs across models.                                            | [Source](https://github.blog/ai-and-ml/github-copilot/how-to-use-evals-to-make-github-copilot-more-effective/) |

**OpenAI Codex CLI (Dec 16–17):**

| Date      | Version             | News                                                                 | Source                                             |
| ---       | ---                 | ---                                                                  | ---                                                |
| Dec 16–17 | 0.179 / 0.180 alpha | Only alpha builds in release feed; no new stable release identified. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (Dec 16–17):**

| Date      | Version | News                             | Source                                                   |
| ---       | ---     | ---                              | ---                                                      |
| Dec 16–17 | —       | No new dated release identified. | [Source](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- Claude sandbox/startup and background hook output changes require checking runner assumptions; reliability fixes also affect unattended runs.
- Claude practice article bears on instruction size, deterministic enforcement and protected verification; measure changes before adopting them.
- Copilot stable Agent Plugins 1.1 requires a reference and installer compatibility review.
- GitHub skill-evaluation article bears on replay, skill discovery and repeated real-input evaluation.
- Artifacts article agrees with disposable reports and maintained board views; no immediate change.
- Hooks watched page now clarifies idle_prompt applies in terminal/background sessions and adds startup|resume|clear|fork to a SessionStart example; check reference examples when updating hooks.
- Gitar video: business-intent checks complement passing CI; applies to review and acceptance rules.
- Migration video: equivalent behavior, telemetry and continuous comparison support existing rewrite rules.
- Brex video: human validation of security findings supports existing review practice.
- Telekom video: realistic edge cases and early testers support meaningful tests.
- ℹ Other watched diffs are copy controls, Rust examples and repository counters; no changed prompting recommendation.
- ℹ Other fetched news concerns apps, hardware, Xcode and cloud facilities; no local CLI installer change established.
- ⚠️ Source gap: MyAI X returned HTTP 402 Payment Required, credits depleted; complete=false, no posts assessed.

Sources: all 16 addresses and 28 watched pages fetched successfully. YouTube: all 14 channels listed, 25 videos; four chosen caption files read, none missing. Video links and session follow-ups are in the run report.


### 2026-12-16

Review period: December 15–16, 2026. Older material is identified by its original date.

**Claude Code (Dec 15–16):**

| Date      | Version              | News                                                                                                                                                                                                  | Source                                                                        |
| ---       | ---                  | ---                                                                                                                                                                                                   | ---                                                                           |
| Dec 15    | 2.1.348              | Prompt-hook attachments, opt-in config recovery and managed-hook stderr warnings; account-switch and piped-skill behavior changes. MCP, process cleanup, subagent instructions and concurrency fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.348)     |
| Dec 15    | MCP events beta      | Opt-in local terminal event subscriptions from 2.1.345, on Pro/Max/Ultra; no evidence of headless support.                                                                                            | [Source](https://claude.com/changelog/mcp-event-subscriptions-in-claude-code) |
| Dec 15    | voice / SSH          | Web/desktop voice beta and Desktop SSH generally available; remote commands run as the signed-in user. No voice CLI installer change.                                                                 | [Source](https://claude.com/changelog/voice-conversations-in-claude-code)     |
| Dec 15    | Cookbooks            | PR-review recipes now require SDK 0.2.192; replace gateway workaround with pass-through guidance and warn that demo isolation is insufficient for hostile PRs.                                        | [Source](https://github.com/anthropics/claude-cookbooks/commit/6456e20)       |
| Dec 15–16 | apps / older feature | Science and Salesforce app updates; Fable/Mythos 5.2 news-card is an older Nov 9 article, not a new release.                                                                                          | [Source](https://www.anthropic.com/claude-fable-and-mythos-5-2)               |

**GitHub Copilot CLI (Dec 15–16):**

| Date      | Version                         | News                                                                                                                                                                                                  | Source                                                                                                                   |
| ---       | ---                             | ---                                                                                                                                                                                                   | ---                                                                                                                      |
| Dec 15    | 1.0.127 stable                  | ACP manual-mode read-only approvals; successful empty final responses no longer fail headless runs; automatic review failure reasons visible in -p. Context, policy queue and resumed-call fixes.     | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.127)                                                    |
| Dec 15–16 | 1.0.127-2; 1.0.128-0…2 previews | Pre-release notes only: model retirement fallback, recurring denial limits and Agent Plugins 1.1 among preview changes.                                                                               | [Source](https://github.com/github/copilot-cli/releases)                                                                 |
| Dec 15    | models                          | Kimi K3.1 Pro rolls out to usage-billed plans including CLI; Business/Enterprise disabled by default. Several models retired Dec 14; Kimi K3 retirement is Dec 18.                                    | [Source](https://github.blog/changelog/2026-12-15-kimi-k3-1-pro-is-now-available-in-github-copilot/)                     |
| Dec 15    | cloud / review                  | Cloud computer use, terminal/files/ports/Tailscale; automation sharing/artifacts/branches; Agent Merge review fixes; Noodles invitation preview. These are cloud features, not local CLI equivalence. | [Source](https://github.blog/changelog/2026-12-15-new-ways-to-build-and-test-with-copilot-in-the-cloud/)                 |
| Dec 15    | review GA / billing             | Saved preview review settings now apply more widely; default effort changes to Adaptive Jan 14, 2027. Scans are optional and can add credits.                                                         | [Source](https://github.blog/changelog/2026-12-15-copilot-code-review-max-adaptive-security-scans-and-holiday-discount/) |
| Dec 15    | Fusion analysis                 | Energy savings are modeled benchmark estimates, not measured developer electricity. Advice to compare own repeated tasks, review burden and cost agrees with replay.                                  | [Source](https://github.blog/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/)  |

**OpenAI Codex CLI (Dec 15–16):**

| Date      | Version                              | News                                                                                                                                                                                                                                             | Source                                                               |
| ---       | ---                                  | ---                                                                                                                                                                                                                                              | ---                                                                  |
| Dec 15    | 0.178.0 stable                       | Conditional Astra default; Persistent controls; exec JSON adds tool/hook/subagent activity and warning labels. Resume/fork preserve model/effort and append piped stdin; active goals delay exec exit. Sandbox and MCP descendant cleanup fixes. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.178.0) |
| Dec 15–16 | 0.178.0-alpha.5.2; 0.179.0-alpha.3…5 | Pre-releases only; no additional stable release identified.                                                                                                                                                                                      | [Source](https://github.com/openai/codex/releases)                   |
| Dec 15–16 | blog                                 | Newest developer article remains Dec 13; no new article in the review period.                                                                                                                                                                    | [Source](https://developers.openai.com/blog)                         |

**OpenCode (Dec 15–16):**

| Date      | Version           | News                                                                                                                                                                                          | Source                                  |
| ---       | ---               | ---                                                                                                                                                                                           | ---                                     |
| Dec 15–16 | no GitHub release | No GitHub release since Dec 15. Rolling undated changelog includes desktop tab/picker fixes; quota, refusal and MCP pooling items remain undated and are not assigned a fresh stable version. | [Source](https://opencode.ai/changelog) |

**Cross-tool sources and videos (Dec 15–16):**

| Date      | Version                  | News                                                                                                                                                                                                     | Source                                                |
| ---       | ---                      | ---                                                                                                                                                                                                      | ---                                                   |
| Dec 15    | video / PostHog          | Use task rubrics, incident-derived review cases, isolated validation, small evidence reports and post-merge outcome checks. Scale and savings are speaker claims, not an Aide benchmark.                 | [Source](https://www.youtube.com/watch?v=bQp756z71R0) |
| Dec 15    | video / PR evidence      | Tie command results to directory, order and submitted contents; deterministic evidence briefs precede focused review. Project-local cost results do not establish universal savings.                     | [Source](https://www.youtube.com/watch?v=8DEN90VhnRo) |
| Dec 15    | video / evals            | Replace vague checks, use real inputs, measure noise, reserve unseen cases and enforce a quality floor while optimizing cost. Linked article is Sep 28, resurfaced by the video.                         | [Source](https://www.youtube.com/watch?v=rjI-Xieb9v8) |
| Dec 16    | video / voice            | Hands-free session steering and feedback demonstration; primary announcement confirms web/desktop beta and plans, not headless orchestration support.                                                    | [Source](https://www.youtube.com/watch?v=rhnN-UX8SOc) |
| Dec 15    | video / screen recording | Real-device test exposed a matching-threshold assumption; missing audio and invisible implementation details limit a recording as a complete requirement.                                                | [Source](https://www.youtube.com/watch?v=rcIb7pp4VgU) |
| Dec 15–16 | watched / other sources  | Four watched diffs: added language examples, SDK spelling and repository counters; no changed recommendation. Fowler tag has no new dated item. Artificial Analysis numbers remain browser placeholders. | [Source](https://agents.md)                           |

**Relevance for aide:**

- ⭐ Claude 2.1.348 adds prompt attachments and config-recovery controls, and makes managed-hook failures visible on stderr. Update the reference and check runner diagnostics without silently enabling recovery. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.348)
- ⚠️ Claude 2.1.348 changes account continuation, piped skill shell expansion and memory instruction priority. Check account fallback/resume paths and strict-rule placement before changing flags. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.348)
- ⭐ Document MCP event subscriptions as an opt-in terminal beta from 2.1.345, not a headless runner capability. [Source](https://claude.com/changelog/mcp-event-subscriptions-in-claude-code)
- ⭐ The updated PR-review recipes retract a gateway workaround and explicitly limit demo isolation to trusted PRs. This bears on runner isolation, verification and documentation of recipe reuse. [Source](https://github.com/anthropics/claude-cookbooks/commit/6456e20)
- ⭐ Copilot 1.0.127 changes headless success and ACP approval behavior; preserve the distinction between no final text and missing task evidence. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.127)
- ⚠️ Copilot retires several models and adds Kimi K3.1 Pro with plan/policy limits. Check configured model names rather than silently substituting them. [Source](https://github.blog/changelog/2026-12-15-github-copilot-models-deprecated-on-december-14-2026/)
- ⚠️ Copilot review GA activates saved preview settings more broadly; the January default-effort change may alter review costs. Cloud facilities do not establish local CLI support. [Source](https://github.blog/changelog/2026-12-15-copilot-code-review-max-adaptive-security-scans-and-holiday-discount/)
- ⭐ Codex 0.178.0 changes exec JSON activity, warnings, resume/fork input and Persistent completion. Update stale model-default text and verify reader assumptions against recorded output. [Source](https://github.com/openai/codex/releases/tag/rust-v0.178.0)
- ✅ Fusion recommends testing repeated tasks with success, review burden and cost. Aide already has replay; estimated energy is not a reason to change defaults. [Source](https://github.blog/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/)
- ⭐ Video — PostHog: scheduled scouts, incident-derived review benchmarks and post-merge outcome checks bear on scheduled runs and replay. Keep human shipping decisions and treat claimed scale as anecdotal. [Source](https://www.youtube.com/watch?v=bQp756z71R0)
- ⭐ Video — PR evidence: relate each test claim to the exact submitted contents, command directory and execution order. This bears on runner records and generated review summaries. [Source](https://www.youtube.com/watch?v=8DEN90VhnRo)
- ⭐ Video — evals: replay needs explicit grading claims, realistic inputs, repeated baselines, unseen cases and a quality floor. The older linked article supplies detail, not a new publication date. [Source](https://www.youtube.com/watch?v=rjI-Xieb9v8)
- ✅ Video — voice: useful manual session steering; the official source confirms web/desktop beta. It does not demonstrate a CLI/headless interface. [Source](https://www.youtube.com/watch?v=rhnN-UX8SOc)
- ✅ Video — screen recording: useful visual input plus a real-device check, with explicit gaps and a corrected threshold. Aide already requires requirements and meaningful tests; the demo supports that approach. [Source](https://www.youtube.com/watch?v=rcIb7pp4VgU)
- ℹ OpenCode has no new dated release; no provider/model default change is established. [Source](https://github.com/anomalyco/opencode/releases)
- ℹ All 16 source addresses and all 28 watched pages including linked model pages were fetched. Four diffs change examples/spelling/counters only. The Fable 5.2 article is Nov 9 despite the current news-card date. [Source](https://www.anthropic.com/claude-fable-and-mythos-5-2)
- ⚠️ Source gap: fresh MyAI X collection failed with HTTP 402 Payment Required: credits depleted. complete=false; no posts assessed, and no older digest substituted. [Source](https://api.x.com/2/lists/1992629307080929379/tweets)

YouTube: all 14 channels listed successfully, 25 videos found; five chosen caption files read, none missing. Six feeds returned HTTP 503 and were recovered through yt-dlp. X was unavailable, not quiet.

### 2026-12-15

Review period: December 14–15, 2026. Resurfaced findings carry their original dates.

**Claude Code (Dec 14–15):**

| Date                              | Version            | News                                                                                                                                                                                                                       | Source                                                                                             |
| ---                               | ---                | ---                                                                                                                                                                                                                        | ---                                                                                                |
| Dec 14                            | 2.1.347            | Breaking: alternate CLAUDE_CONFIG_DIR stops loading default global instructions; xargs no longer inherits Bash allow rules. SDK/Actions read-only shell syntax needs permission. Hook, compaction, MCP and subagent fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.347)                          |
| Dec 14                            | /eval-builder beta | Build review evals from past buggy and healthy PRs; test REVIEW.md changes. Subscription, telemetry and full history required; API keys unsupported.                                                                       | [Source](https://code.claude.com/docs/en/eval-builder)                                             |
| Dec 14                            | local compaction   | Fresh official X rollout: precomputed summaries reduce compaction waits, consume usage and can be disabled. Settings reference describes supported local/background sessions, not headless -p.                             | [Source](https://code.claude.com/docs/en/settings-reference#precomputecompactionenabled)           |
| Dec 14                            | vendor guidance    | Build realistic frozen eval data, versioned transcripts, expert feedback and held-out cases before scaling a custom agent.                                                                                                 | [Source](https://claude.com/resources/articles/dont-let-infrastructure-slow-down-your-agent-build) |
| Dec 14 resurfaced; Nov 17 article | chaos loop         | Staging-only failure injection with measurable invariants and human decisions for hard-to-undo changes; published cost estimates are not measured small-service results.                                                   | [Source](https://claude.dev/blog/chaos-loop-claude-docs-launch/)                                   |
| Dec 14                            | apps / enterprise  | Phone widgets beta, Enterprise router and partner reseller announcements; no CLI installation change follows.                                                                                                              | [Source](https://claude.com/resources/articles)                                                    |

**GitHub Copilot CLI (Dec 14–15):**

| Date      | Version                 | News                                                                                                                                                                                                                                | Source                                                                |
| ---       | ---                     | ---                                                                                                                                                                                                                                 | ---                                                                   |
| Dec 14    | 1.0.126 stable          | reasoningSummary; shared-home headless MCP OAuth; request-limit handling; MCP timeouts; plugin-skill file access; Browser Use 0.4.0. Sandbox now isolates GH_CONFIG_DIR and requires sandbox.auth.gh for GitHub CLI authentication. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.126) |
| Dec 14–15 | 1.0.127-0…2 pre-release | Preview only: ACP read-only approvals, headless empty-response handling, managed policy queues, context estimates and host-environment project IDs. Assess with a stable release.                                                   | [Source](https://github.com/github/copilot-cli/releases)              |

**OpenAI Codex CLI (Dec 14–15):**

| Date                                  | Version                                | News                                                                                                                                                                       | Source                                                               |
| ---                                   | ---                                    | ---                                                                                                                                                                        | ---                                                                  |
| Observed Dec 15; applies from 0.176.0 | skill discovery                        | Watched guide now explicitly documents names/locations only by default; implicit selection depends on names. features.omit_skill_descriptions=false restores descriptions. | [Source](https://learn.chatgpt.com/docs/build-skills)                |
| Dec 14–15                             | 0.178.0-alpha.5.1…7; 0.179.0-alpha.2…3 | Pre-release builds only; no new stable CLI release in fetched period.                                                                                                      | [Source](https://github.com/openai/codex/releases)                   |
| Dec 14                                | ChatGPT / desktop                      | Chat and Work converge, with shared ChatGPT/Codex allowance on listed plans. Skydive launches for macOS with plan/region limits; these are app changes, not a new CLI.     | [Source](https://learn.chatgpt.com/docs/changelog)                   |
| Dec 14 resurfaced; Dec 11 guide       | GPT-6.3 Astra migration                | X repeats removal of Pro/Ultrafast and advice to test prompt simplification; primary guide confirms it, already reviewed Dec 12.                                           | [Source](https://developers.openai.com/api/docs/guides/latest-model) |

**OpenCode (Dec 14–15):**

| Date      | Version               | News                                                                                                                                                                                                          | Source                                                            |
| ---       | ---                   | ---                                                                                                                                                                                                           | ---                                                               |
| Dec 14–15 | no new GitHub release | Rolling changelog remains undated: quota errors, refusals, Code Mode and MCP connection pooling cannot be assigned to a newly released stable version.                                                        | [Source](https://opencode.ai/changelog)                           |
| Dec 14    | X / provider claims   | DeepSeek Go availability, 47 parallel calls and model-cost comparisons are user reports; no independent confirmation of those numbers in fetched official release notes. No model or provider default change. | [Source](https://x.com/yuhasbeentaken/status/2132532328706572560) |

**Cross-tool sources and videos (Dec 14–15):**

| Date                            | Version                       | News                                                                                                                                                             | Source                                                                                    |
| ---                             | ---                           | ---                                                                                                                                                              | ---                                                                                       |
| Dec 14                          | OpenEnv evaluation            | Separate successful completion, attempted policy violations and truncation; a blocked unsafe attempt remains a failed policy result.                             | [Source](https://aaif.io/blog/beyond-task-success-evaluating-agent-behavior-with-openenv) |
| Dec 14 resurfaced; Dec 10 paper | MemCtrl                       | Primary abstract confirms imperfect Incognito/Forget/Withhold control across tested memory systems and chatbots. This is not a measurement of the board runner.  | [Source](https://arxiv.org/abs/2612.16892)                                                |
| Dec 14                          | video / multiplayer factories | Test combined intent, isolate data/context as well as branches, keep changes small, and account for review/CI costs.                                             | [Source](https://www.youtube.com/watch?v=jff02Et8VvA)                                     |
| Dec 14                          | video / Devin                 | Persistent shared context, explicit delegated access and outcome ownership; human grading remains essential for evaluating model verifiers.                      | [Source](https://www.youtube.com/watch?v=G5HSZdJKzCQ)                                     |
| Dec 14                          | video / model comparison      | Blind output review plus cost/time is useful; creative demos and anecdotal plan usage do not rank models for repository maintenance.                             | [Source](https://www.youtube.com/watch?v=1I2_bRY01Cw)                                     |
| Dec 14                          | video / local tools           | Sponsored local-tool tour demonstrates coding with a local model, with hardware, quality and speed tradeoffs; no evidence to replace installed CLIs.             | [Source](https://www.youtube.com/watch?v=pTFwEUe2d30)                                     |
| Dec 14                          | video / Higgsfield            | Sponsored content workflow: prove one output before scaling, separate template cost from marginal generation cost; human judgment still chooses what to publish. | [Source](https://www.youtube.com/watch?v=TBDy_Wi40xw)                                     |

**Relevance for aide:**

- ⭐ Codex skill discovery needs a matrix/reference correction and a review of task-specific skill names or explicit invocations. The watched guide now says 0.176.0 omits descriptions by default; do not silently change the installer setting. [Source](https://learn.chatgpt.com/docs/build-skills)
- ⚠️ Claude 2.1.347 changes global instruction loading with CLAUDE_CONFIG_DIR. The runner exports that variable for alternate accounts; verify each account receives intended global rules and document/import them explicitly. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.347)
- ⚠️ Claude 2.1.347 changes Bash permission matching for xargs and SDK/Actions read-only shell syntax. Check applicable allow rules and headless refusals; do not broaden permissions globally. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.347)
- ⭐ Document /eval-builder and its requirements; compare past-bug/healthy-case evaluation with the existing review and replay process before choosing an optional trial. [Source](https://code.claude.com/docs/en/eval-builder)
- ⭐ Document precomputeCompactionEnabled, plan/session scope and usage cost. The official X rollout is fresh, but the setting has older version history; do not claim it speeds up claude -p. [Source](https://code.claude.com/docs/en/settings-reference#precomputecompactionenabled)
- ⭐ Document Copilot 1.0.126 reasoningSummary and shared-COPILOT_HOME MCP OAuth behavior; credential reuse is not per-run isolation. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.126)
- ⚠️ Document Copilot sandbox GH_CONFIG_DIR isolation and sandbox.auth.gh migration for people relying on GitHub CLI authentication; no automatic authentication grant. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.126)
- ⭐ The new infrastructure article bears on replay and evaluation: frozen realistic inputs, versioned traces, expert-readable evidence and held-out cases. Aide has replay and run records; compare missing evidence and grader checks, rather than adding an enterprise gateway to every project. [Source](https://claude.com/resources/articles/dont-let-infrastructure-slow-down-your-agent-build)
- ⭐ The Nov 17 chaos-loop article, resurfaced by Dec 14 official X, bears on verification and runner experiments: isolated staging, telemetry and invariants before repeated repairs. A bounded opt-in experiment differs from ordinary unit/browser checks. [Source](https://claude.dev/blog/chaos-loop-claude-docs-launch/)
- ⭐ OpenEnv bears on replay acceptance: completion alone must not erase prohibited attempts or an exhausted budget. Its deterministic simulator does not establish the security of real MCP services. [Source](https://aaif.io/blog/beyond-task-success-evaluating-agent-behavior-with-openenv)
- ✅ Video — multiplayer factories: the board already tests merged results; evaluate whether a regression can catch semantic cross-change errors such as dollars versus cents, and document ownership of shared test data. [Source](https://www.youtube.com/watch?v=jff02Et8VvA)
- ✅ Video — Devin: shared context and outcome ownership are useful ideas; use human-calibrated verifiers, preserve explicit access boundaries and existing review/Deploy decisions. No Slack integration or automatic merging is authorized by this demo. [Source](https://www.youtube.com/watch?v=G5HSZdJKzCQ)
- ✅ Video — model comparison: useful evaluation method, not a model recommendation for Aide. Compare equivalent task configurations and include cost/time; the video initially excludes skills but later supplies an editing skill. [Source](https://www.youtube.com/watch?v=1I2_bRY01Cw)
- ℹ Video — local tools: hardware-sponsored overview, not a validated replacement for Aide-supported CLIs. No installed-tool change is established. [Source](https://www.youtube.com/watch?v=pTFwEUe2d30)
- ℹ Video — Higgsfield: useful creative workflow, with no required Aide change; cheap marginal reels exclude the work and credits spent finding a template. [Source](https://www.youtube.com/watch?v=TBDy_Wi40xw)
- ✅ Fresh AAIF AGENTS.md advice supports exact commands, package-specific instructions and importing into CLAUDE.md, as this repository already does. No new rule is needed. [Source](https://x.com/AgenticAIFdn/status/2132558746983559372)
- ℹ MemCtrl distinguishes avoiding storage, deleting memory and temporarily withholding it. The abstract corroborates the X claim, but its chatbot results do not show an Aide runner defect. [Source](https://arxiv.org/abs/2612.16892)
- ℹ RustXNG and anydoc are optional third-party tools. Primary READMEs confirm MCP search and local parsing; anydoc hosted OCR uploads the whole document. No automatic installation or speed/accuracy conclusion follows. [Source](https://github.com/firecrawl/anydoc)
- ℹ X advice to allow 128 subagents is not a requirement. Current primary config calls agents.max_threads a legacy alias for agents.max_concurrent_threads_per_session and does not establish a universal default of four. No concurrency change follows. [Source](https://learn.chatgpt.com/docs/config-file/config-reference)
- ℹ All 16 source addresses and 28 watched addresses fetched. Only build-skills changed substantive advice; Anthropic prompting changed wording, agents.md changed repository counters. No new dated Fowler article or Cookbook commit since the last review. Chart scores are not exposed in the fetched Artificial Analysis text. [Source](https://agents.md)

**Coverage:** All 16 Sources addresses and all 28 watched addresses fetched (19 listed pages plus nine followed model pages). All 14 YouTube channels listed 19 videos. Convex and Chase AI feeds returned HTTP 503; yt-dlp fallback succeeded. All five chosen English captions were read; none unassessed. The other 14 videos were screened by title and description only. No required source, watched page, channel or selected caption remained unread.

MyAI: complete, December 14 04:30:38–December 15 04:30:38 UTC; 443 collected, 38 retained as substantive candidates, including overlapping, previously reviewed and rejected claims. All supplied post text, quote references and article text were screened. Referenced-only posts and images were not independently read; X does not cover the hours before this interval. Primary verification and session actions are recorded in the run report.

### 2026-12-14

Review period: December 13–14, 2026. Older findings resurfaced by fresh X posts are identified below.

**Claude Code (Dec 13–14):**

| Date                                | Version                   | News                                                                                                                                            | Source                                                                      |
| ---                                 | ---                       | ---                                                                                                                                             | ---                                                                         |
| Dec 13–14                           | no new CLI release        | No release since Dec 13; vendor listings contain no new dated article in the period.                                                            | [Source](https://github.com/anthropics/claude-code/releases)                |
| Dec 13 resurfaced; existing feature | feedbackDrafts / 2.1.238+ | User/managed setting controls local feedback drafts; quiet still drafts, off removes SendFeedback. Non-interactive -p runs do not get the tool. | [Source](https://code.claude.com/docs/en/settings-reference#feedbackdrafts) |

**GitHub Copilot CLI (Dec 13–14):**

| Date   | Version                   | News                                                                                                                                               | Source                                                   |
| ---    | ---                       | ---                                                                                                                                                | ---                                                      |
| Dec 13 | 1.0.126-3–4 (pre-release) | Preview only: model picker, reasoning summaries, Browser Use, MCP OAuth/timeouts and sandbox fixes. Stable changes assessed with a stable release. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (Dec 13–14):**

| Date                                 | Version                         | News                                                                                                                                       | Source                                                                       |
| ---                                  | ---                             | ---                                                                                                                                        | ---                                                                          |
| Dec 13–14                            | no new CLI release              | No release since Dec 13; official product changelog still ends Dec 12 with 0.177.4, already reviewed.                                      | [Source](https://learn.chatgpt.com/docs/changelog)                           |
| Dec 13 resurfaced; existing guidance | Persistent reasoning / beta API | API time budget differs from cross-turn Goals; already covered in Dec 12 review. Personal model/cost anecdotes do not establish a ranking. | [Source](https://developers.openai.com/api/docs/guides/persistent-reasoning) |

**OpenCode (Dec 13–14):**

| Date      | Version        | News                                                                                                                                                 | Source                                  |
| ---       | ---            | ---                                                                                                                                                  | ---                                     |
| Dec 13–14 | no new release | No GitHub release since Dec 13. Rolling changelog remains undated; do not assign its quota, refusal, MCP or Code Mode notes to a new stable version. | [Source](https://opencode.ai/changelog) |

**Cross-tool sources and videos (Dec 13–14):**

| Date                             | Version            | News                                                                                                                                                                     | Source                                                              |
| ---                              | ---                | ---                                                                                                                                                                      | ---                                                                 |
| Dec 13 resurfaced; Dec 8 article | search query bias  | Dan Shapiro reports guessed prices in 579/1,075 runs; higher effort increased searches and exposed more runs to biased sampling. Inspect queries as well as citations.   | [Source](https://www.danshapiro.com/blog/2026/12/search-smuggling/) |
| Dec 13                           | X / planning       | Thariq recommends interviews, interactive mockups, incremental implementation and iteration; separates independent work threads from splitting one task into subagents.  | [Source](https://x.com/trq212/status/2132202069406994826)           |
| Dec 13                           | third-party plugin | Context Mode keeps raw output in a local index; README confirms Node 24.15+ and separate hook setup. Byte savings are project benchmarks, not proven task-quality gains. | [Source](https://github.com/mksglu/context-mode)                    |
| Dec 13                           | video / Omnigent   | Configurable review priorities, bounded human-requested repairs and regression tests; hook policies are not an OS sandbox.                                               | [Source](https://www.youtube.com/watch?v=TqWEJhxcWzk)               |
| Dec 13                           | video / vLLM       | Client tools and server tools have separate execution boundaries; compaction should preserve constraints, unfinished work and evidence.                                  | [Source](https://www.youtube.com/watch?v=8qaJcrhTraA)               |
| Dec 14                           | video / Chase AI   | Use cheap drafts and revise only affected shots. C++ timing excludes building the renderer; the demonstration is not an Aide benchmark.                                  | [Source](https://www.youtube.com/watch?v=ezoixH2YtUQ)               |
| Dec 13                           | video / Uber       | Fixed plans and deterministic context collection reduce unnecessary model calls for known operational steps; not advice to remove planning for novel tasks.              | [Source](https://www.youtube.com/shorts/3JV_8rx8d2A)                |

**Relevance for aide:**

- ⭐ Document feedbackDrafts and SendFeedback in the matrix/reference, including user/managed scope, quiet versus off and exclusion from headless -p runs. The X quota-cost claim is not established by the fetched official text. [Source](https://code.claude.com/docs/en/settings-reference#feedbackdrafts)
- ⭐ Search Smuggling bears on research rules and news verification: test neutral search queries and audit guessed answers embedded in queries. The Dec 8 study was resurfaced by fresh X; its one-question experiment does not prove a universal cure. [Source](https://www.danshapiro.com/blog/2026/12/search-smuggling/)
- ✅ Thariq’s planning thread supports interviews, incremental work and tangible feedback. Existing exploration forbids writing files; a prototype would need an explicitly authorized session. Personal subagent advice alone does not justify removing independent reviewers. [Source](https://x.com/trq212/status/2132202069406994826)
- ✅ Context Mode is a possible way to inspect large outputs without filling context. No installation or hook replacement follows from byte-saving claims alone. [Source](https://github.com/mksglu/context-mode)
- ✅ Video — Omnigent: useful for review priorities and tested repairs. Existing rules already require evidence and regression tests; keep native sandbox boundaries distinct from hook policy. [Source](https://www.youtube.com/watch?v=TqWEJhxcWzk)
- ✅ Video — vLLM: useful for provider compatibility and compaction evaluation; retaining a CLI does not establish identical server-side tools, permissions or state behavior. [Source](https://www.youtube.com/watch?v=8qaJcrhTraA)
- ✅ Video — Chase AI: cheap drafts and bounded revision are useful evaluation ideas. Report setup cost separately from execution cost; do not infer model speed on repository tasks from a video-rendering demo. [Source](https://www.youtube.com/watch?v=ezoixH2YtUQ)
- ✅ Video — Uber: supports deterministic collection and fixed execution for known steps, as the runner already does; no blanket removal of model planning is warranted. [Source](https://www.youtube.com/shorts/3JV_8rx8d2A)
- ℹ Persistent reasoning and Goals are different mechanisms; fresh X repeats existing model guidance, already reviewed on Dec 12. No automatic model/effort or runner change follows. [Source](https://developers.openai.com/api/docs/guides/persistent-reasoning)
- ℹ All 16 Sources addresses and 28 watched addresses were fetched. Only agents.md changed, adding one to a repository counter; no changed recommendation. No new Cookbook commit since Dec 9 or dated Fowler article in the period. Artificial Analysis exposes methodology, not chart scores. [Source](https://agents.md)
- ℹ Additional verification gaps: GitHub Projections returned HTTP 403 and the web reader could not open it; Activation Contexts research could not be identified from the supplied post and subject search, so its numbers are unverified. Neither establishes a change for Aide. [Source](https://x.com/omarsar0/status/2132199382548394262)

**Coverage:** All 16 Sources addresses and 28 watched pages (19 listed plus nine followed model pages) fetched. Only agents.md changed: one repository counter, no recommendation. All 14 YouTube channels listed six videos; all four chosen captions were read, none unassessed. The other two were screened by title/description only. No required source, watched page, channel or chosen caption fetch failed.

MyAI: complete, December 13 04:30:46–December 14 04:30:46 UTC; 240 collected, 22 retained as substantive candidates, including overlapping, unverified and rejected claims. All supplied post text, quote references and article fields were screened; linked-only content and images were not independently assessed. X does not cover the hours before that interval. Search Smuggling was read through the web reader after direct HTTP 403. Supplementary Projections returned HTTP 403; a guessed feedback guide returned HTTP 404, then the linked tools reference was read. Full fetch outcomes, verification limits and session actions are in the run report.

### 2026-12-13

Review period: December 12–13, 2026. Older research resurfaced by fresh X posts is identified by its original date.

**Claude Code (Dec 12–13):**

| Date      | Version                 | News                                                                                                                                                     | Source                                                       |
| ---       | ---                     | ---                                                                                                                                                      | ---                                                          |
| Dec 12–13 | no new CLI release      | No release since Dec 12. Vendor articles still end Dec 11; the Fable/Mythos headline is dated Nov 9 in the listing.                                      | [Source](https://github.com/anthropics/claude-code/releases) |
| Dec 12    | video / earlier article | Chase AI summarizes the Dec 8 harness article; its /doctor prompt-audit advice differs from the primary source’s /claude-api prompt-audit.               | [Source](https://www.youtube.com/shorts/YqFgQoJkxuE)         |
| Dec 12    | video                   | Simon Scrapes recommends real examples, checkable outcomes and paired skill/no-skill trials; avoid maintaining generic features vendors already provide. | [Source](https://www.youtube.com/watch?v=I513fFJkXYY)        |

**GitHub Copilot CLI (Dec 12–13):**

| Date   | Version                          | News                                                                                                                                                                                    | Source                                                                                            |
| ---    | ---                              | ---                                                                                                                                                                                     | ---                                                                                               |
| Dec 12 | decision models / public preview | Headless copilot -p --decision returns structured boolean or multiple-choice decisions; SDK decisions.ask supports up to 32 shared-context questions. Not in interactive model pickers. | [Source](https://github.blog/changelog/2026-12-12-decision-models-in-github-copilot-cli-and-sdk/) |
| Dec 12 | 1.0.126-2 (pre-release)          | Preview only: managed-settings approval guard, compaction and pasted attachment fixes. Assess changes when stable.                                                                      | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.126-2)                           |

**OpenAI Codex CLI (Dec 12–13):**

| Date      | Version                         | News                                                                                                                                                                      | Source                                                                          |
| ---       | ---                             | ---                                                                                                                                                                       | ---                                                                             |
| Dec 12    | 0.177.4                         | Stable patch. Linked comparison removes source-turn access-program inheritance from composer predictions; no new runner setting established.                              | [Source](https://github.com/openai/codex/compare/rust-v0.177.3...rust-v0.177.4) |
| Dec 12    | 0.178.0-alpha.4–5 (pre-release) | Preview releases only; assess with stable release.                                                                                                                        | [Source](https://github.com/openai/codex/releases)                              |
| Dec 12–13 | X / earlier model guidance      | Time-budget advice and independent judgment agree with existing guidance; social speed, refusal and benchmark anecdotes do not establish a general regression or ranking. | [Source](https://developers.openai.com/api/docs/guides/latest-model)            |

**OpenCode (Dec 12–13):**

| Date      | Version        | News                                                                                                                                    | Source                                  |
| ---       | ---            | ---                                                                                                                                     | ---                                     |
| Dec 12–13 | no new release | No release since Dec 12. Rolling changelog is undated: quota, refusal, MCP and Code Mode notes cannot be assigned a new stable version. | [Source](https://opencode.ai/changelog) |

**Cross-tool sources and videos (Dec 12–13):**

| Date                            | Version                  | News                                                                                                                                                                      | Source                                                |
| ---                             | ---                      | ---                                                                                                                                                                       | ---                                                   |
| Dec 12                          | video / Composio         | Focused security/SRE agents report to humans, monitor deployment changes and prune duplicate agents; connectivity/firewall claims are a vendor case study.                | [Source](https://www.youtube.com/watch?v=UexsaUJzmjg) |
| Dec 12                          | video / Factory          | Earn autonomy from measured merge outcomes; judge policy comes from mainline, and repeated adversarial review can expand scope.                                           | [Source](https://www.youtube.com/watch?v=PEkRWqhBbl4) |
| Dec 12                          | video / blind comparison | Bart Slodyczka ranks ten builds blind with isolated starts and shared prompts; published costs are estimates, visual rankings are not repository correctness tests.       | [Source](https://www.youtube.com/watch?v=Ik-qFyGGBN4) |
| Dec 12 resurfaced; Oct 22 paper | stale instructions       | Controlled Python-project study finds stale instructions can override observed conventions; evaluate conflict handling without overriding deliberate requirements.        | [Source](https://arxiv.org/abs/2610.30571)            |
| Dec 12 resurfaced; Sep 20 paper | XYEval                   | Misleading user suggestions hurt agent outcomes; general system instructions provide only partial mitigation, unlike the social post’s simple-fix framing.                | [Source](https://arxiv.org/abs/2609.23939)            |
| Dec 12 resurfaced; Dec 3 paper  | HarnessTax               | Fixed-model comparisons show substantial cost differences across harnesses; benchmark results motivate measured cost per successful task, not automatic tool replacement. | [Source](https://arxiv.org/abs/2612.05657)            |

**Relevance for aide:**

- ⭐ Copilot decision models need a public-preview capability entry in the matrix/reference, including headless-only discovery and output; no minimum stable CLI version is given. [Source](https://github.blog/changelog/2026-12-12-decision-models-in-github-copilot-cli-and-sdk/)
- ⭐ Factory video bears on Merge validation and replay: compare trusted mainline policy and tracking reverts/follow-up repairs before changing autonomy. [Source](https://www.youtube.com/watch?v=PEkRWqhBbl4)
- ⭐ Composio video bears on hosting/Deploy guidance: evaluate a bounded post-deployment observation with human escalation and restricted access; do not install its firewall or expand credentials from the talk. [Source](https://www.youtube.com/watch?v=UexsaUJzmjg)
- ⭐ Simon Scrapes video bears on skills and replay: compare the same task with and without a skill and preserve real examples/checkable outcomes; claims that all custom scheduling is obsolete are not established for Aide. [Source](https://www.youtube.com/watch?v=I513fFJkXYY)
- ✅ Chase AI video repeats the already-reviewed Dec 8 article. The reference already has /claude-api prompt-audit; use that primary-source command for a measured audit of step prompts, not the video’s /doctor spelling. [Source](https://www.youtube.com/shorts/YqFgQoJkxuE)
- ✅ Bart’s blind comparison offers an evaluation method for replay, not a basis for changing board models. The repository confirms ten builds, identical prompts and estimated API costs; no builds were executed in this check. [Source](https://www.youtube.com/watch?v=Ik-qFyGGBN4)
- ⭐ Fresh X resurfaced the October stale-instruction study: add replay cases for code/documentation convention conflicts and assess a narrowly scoped clarification to shared coding rules. The existing rule already says to follow surrounding style. [Source](https://arxiv.org/abs/2610.30571)
- ✅ XYEval supports the existing rule to question assumptions. Its primary text says mitigation is partial; the X post overstates a one-line cure. No shared-rule change proposed from this alone. [Source](https://arxiv.org/abs/2609.23939)
- ⭐ HarnessTax bears on replay reporting: compare cost per successful accepted task and tool/context overhead at fixed model/effort. Its benchmarks do not prove every Aide review or delegation is redundant. [Source](https://arxiv.org/abs/2612.05657)
- ℹ Codex 0.177.4 fixes composer prediction access-program inheritance; no change to the installed runner or reference established from this patch. [Source](https://github.com/openai/codex/commit/3700437a8c31432d7179ec8f7bc90b57125691fc)
- ℹ No cookbook commit since Dec 9 and no new dated Martin Fowler article. Artificial Analysis exposes methodology but no chart scores; X ranking screenshots were not used as verified numbers. [Source](https://artificialanalysis.ai/agents/coding-agents)

**Coverage:** All 16 listed source addresses and 28 watched pages (19 listed plus nine followed model pages) fetched. Only agents.md changed; its whole diff contains repository counters only. No listed source, watched page, channel or chosen caption fetch failed. A guessed Copilot decision-article URL returned HTTP 404; the actual linked article was then read. Factory’s supplementary Workstreams documentation returned HTTP 403; its talk was assessed from captions. The web reader could not open the Codex comparison, but GitHub’s compare API supplied the commits and changed files.

MyAI: complete, December 12 04:30:47–December 13 04:30:47 UTC; 322 collected, 11 retained as substantive candidates, including claims not established or rejected after verification. All supplied post text, quote and article fields were screened; linked-only posts and images are not independently assessed. The interval does not cover all of December 12. All 14 YouTube channels listed nine videos. Captions were read for the five videos above; none chosen is unassessed. The other four were screened by title/description only. Full per-source/channel coverage, exact fetch outcomes and session actions are in the run report.

### 2026-12-12

Review period: December 11–12, 2026. Same-day overlap with the previous review is identified.

**Claude Code (Dec 11–12):**

| Date      | Version           | News                                                                                                                                                                                           | Source                                                                                              |
| ---       | ---               | ---                                                                                                                                                                                            | ---                                                                                                 |
| Dec 11    | 2.1.346           | New repository sandbox option; Linux system bwrap/socat selection changes; headless prompt-build errors exit 1; mcp get redacts secrets. Worktree, instruction-loading and long-command fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.346)                           |
| Dec 11–12 | documentation     | Sandbox documentation clarifies shell-only scope and lack of a security boundary. Best-practices and hooks-guide diffs mostly reword existing guidance; auto-mode hook links added.            | [Source](https://code.claude.com/docs/en/sandboxing)                                                |
| Dec 11    | security guidance | Reduce exposed systems, prioritize critical patches and rehearse incident analysis with read-only log access; treat log contents as untrusted.                                                 | [Source](https://claude.com/resources/articles/giving-defenders-the-advantage-in-the-ai-transition) |
| Dec 11    | status reporting  | Availability now measures successful requests in five-minute buckets, with separate API, apps and Code series; no runner integration proposed.                                                 | [Source](https://x.com/ClaudeDevs/status/2131425756920304017)                                       |

**GitHub Copilot CLI (Dec 11–12):**

| Date      | Version                                | News                                                                                                                                                    | Source                                                                                      |
| ---       | ---                                    | ---                                                                                                                                                     | ---                                                                                         |
| Dec 11    | 1.0.125                                | Stable: sessions list --json, ACP follow-ups, MCP wait timeouts and secret isolation; remote creation and installation-token telemetry defaults change. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.125)                       |
| Dec 11–12 | 1.0.125-3–5; 1.0.126-0–2 (pre-release) | Preview releases only; changes assessed when stable.                                                                                                    | [Source](https://github.com/github/copilot-cli/releases)                                    |
| Dec 11    | GPT-6.3 Astra                          | Available in CLI and other clients with gradual rollout and administrator model policy; not a reason to change the board model automatically.           | [Source](https://github.blog/changelog/2026-12-11-gpt-6-3-astra-in-github-copilot/)         |
| Dec 11    | usage reporting                        | Cloud-agent attribution and code-review session counts corrected from Dec 10; billing and token totals unchanged.                                       | [Source](https://github.blog/changelog/2026-12-11-two-fixes-to-copilot-usage-reporting-ga/) |

**OpenAI Codex CLI (Dec 11–12):**

| Date   | Version                       | News                                                                                                                                                  | Source                                                               |
| ---    | ---                           | ---                                                                                                                                                   | ---                                                                  |
| Dec 11 | 0.177.3                       | Bundled catalog defaults to GPT-6.3 Astra; Bedrock and Vertex supported, but Persistent unavailable on both and Fast unavailable on Vertex.           | [Source](https://github.com/openai/codex/releases/tag/rust-v0.177.3) |
| Dec 11 | 0.176.1; 0.177.1              | Patch releases link comparisons without descriptive notes; no additional capability inferred.                                                         | [Source](https://github.com/openai/codex/releases)                   |
| Dec 11 | 0.177.0 (overlap)             | Already reviewed Dec 11: five-minute instruction loading, Cloud plugin discovery and compaction/worker fixes.                                         | [Source](https://github.com/openai/codex/releases/tag/rust-v0.177.0) |
| Dec 11 | 0.178.0-alpha.3 (pre-release) | Preview only; assess with stable release.                                                                                                             | [Source](https://github.com/openai/codex/releases)                   |
| Dec 11 | GPT-6.3 Astra / guide         | Native audio/video and optional Persistent; API migration drops Pro/Ultrafast. Test removing broad prompt rules individually on representative tasks. | [Source](https://developers.openai.com/api/docs/guides/latest-model) |

**OpenCode (Dec 11–12):**

| Date      | Version                                       | News                                                                                                                                        | Source                                                                               |
| ---       | ---                                           | ---                                                                                                                                         | ---                                                                                  |
| Dec 11    | @opencode/pty 0.6.1                           | Process-daemon package release, protocol 9; not a new stable OpenCode server.                                                               | [Source](https://github.com/anomalyco/opencode/releases/tag/process-daemon-v0.6.1)   |
| Dec 11    | opencode-native 0.1.0-preview.6 (pre-release) | Native client preview only; bundled server remains 2.5.1.                                                                                   | [Source](https://github.com/anomalyco/opencode/releases/tag/cli-rs-v0.1.0-preview.6) |
| Dec 12    | watched skills documentation                  | MCP skills advertised as server:skill; per-digest approvals and managed skill.use deny policy documented. No minimum stable version stated. | [Source](https://opencode.ai/docs/skills)                                            |
| Dec 11–12 | rolling changelog / undated                   | Read current quota, refusal and Code Mode fixes; no dates or version boundary establish new stable changes.                                 | [Source](https://opencode.ai/changelog)                                              |

**Cross-tool sources and videos (Dec 11–12):**

| Date   | Version          | News                                                                                                                                                               | Source                                                                               |
| ---    | ---              | ---                                                                                                                                                                | ---                                                                                  |
| Dec 11 | AAIF / AgenticOS | Short routed instructions, shared context, checks across every skill consumer and visible missing-tool coverage; local examples, not a general measured guarantee. | [Source](https://aaif.io/blog/from-agents-md-to-shared-context-and-mcp-in-agenticos) |
| Dec 11 | video            | Lucas Meijer: demand reproducible review findings; put planning decisions first and prepare the exact state for human evaluation.                                  | [Source](https://www.youtube.com/watch?v=-ZQHi-OiED0)                                |
| Dec 11 | video            | Kiro Crew: classify blocking review findings, inspect the review record, subtract unnecessary code and test install/run flows before release.                      | [Source](https://www.youtube.com/watch?v=dhlpFrzDyoU)                                |
| Dec 11 | video            | Claude Code Review, explained: severity and surrounding context; self-reported historical review outcomes, overlapping earlier coverage.                           | [Source](https://www.youtube.com/watch?v=FGnR--LaNJM)                                |
| Dec 11 | video            | Chase AI: Astra cost/time and Persistent trade-offs; vendor comparisons do not prove performance on Aide tasks.                                                    | [Source](https://www.youtube.com/watch?v=k55Ol4E_hFY)                                |
| Dec 11 | video            | OpenAI: audio-aware multi-angle video editing in Codex; demonstration, not evidence that caption collection can be removed.                                        | [Source](https://www.youtube.com/watch?v=DGDYHz6j2-8)                                |

**Relevance for aide:**

- ⚠️ Claude Code 2.1.346 changes headless failure status, secret output and sandbox behavior. Check runner assumptions and document the Linux executable paths and macOS repository option. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.346)
- ⭐ Sandbox guidance explicitly says it is not a security boundary; distinguish shell limits, file-tool permissions, hooks and MCP servers in the matrix/reference. [Source](https://code.claude.com/docs/en/sandboxing)
- ⚠️ Copilot 1.0.125 changes remote-session creation and installation-token telemetry defaults and limits repository MCP secret access. Update its capability/config reference; do not apply preview notes as stable. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.125)
- ⭐ Codex 0.177.3 changes the bundled default model. Update model guidance with provider-specific Persistent/Fast restrictions, separate from board model choices. [Source](https://github.com/openai/codex/releases/tag/rust-v0.177.3)
- ⭐ Watched Codex best-practices now recommends GPT-6.3 Astra for changes spanning packages; update model advice alongside the provider limits, then evaluate on representative work. [Source](https://developers.openai.com/codex/learn/best-practices)
- ⭐ GPT-6.3 Astra guidance calls for measured prompt simplification and verification of unattended results; assess shared rules and step prompts with replay, preserving required output formats and permission boundaries. [Source](https://developers.openai.com/api/docs/guides/latest-model)
- ⭐ OpenCode documents MCP skill discovery, content-digest approvals and managed skill.use policy. Extend the matrix/reference beyond local skill directories; do not infer a minimum stable version. [Source](https://opencode.ai/docs/skills)
- ⭐ Security article advises read-only incident-log access, untrusted-log handling and rehearsals. Compare hosting/incident guidance and replay cases; no standing access or plugin installation is authorized. [Source](https://claude.com/resources/articles/giving-defenders-the-advantage-in-the-ai-transition)
- ⭐ AAIF describes per-consumer checks for shared skill changes and visible unknown coverage; apply that comparison to shared rules/skills and replay without adopting the platform. [Source](https://aaif.io/blog/from-agents-md-to-shared-context-and-mcp-in-agenticos)
- ⭐ Video — Lucas Meijer: test reproducible user impact for review findings, decisions-first planning and prepared human evaluation; keep Merge and existing tests. [Source](https://www.youtube.com/watch?v=-ZQHi-OiED0)
- ⭐ Video — Kiro Crew: compare blocking/non-blocking findings, a review record and install/run verification after merge with current review and Deploy behavior. [Source](https://www.youtube.com/watch?v=dhlpFrzDyoU)
- ✅ Video — Claude Code Review, explained: useful context/severity and outcome measures; historical vendor numbers overlap earlier coverage and do not establish Aide review accuracy. [Source](https://www.youtube.com/watch?v=FGnR--LaNJM)
- ✅ Video — Chase AI: useful candidate for model/effort replay comparisons; its speed/cost and Persistent claims were checked against the official launch and release notes. [Source](https://www.youtube.com/watch?v=k55Ol4E_hFY)
- ✅ Video — OpenAI audio/video: useful evidence for recording-based evaluation where sound and motion matter; captions remain the news-check evidence in this run. [Source](https://www.youtube.com/watch?v=DGDYHz6j2-8)
- ✅ Fresh X posts led to the verified Astra guide, sandbox clarification, AAIF article and two assessed talks. Status-page changes need no software change. [Source](https://x.com/lydiahallie/status/2131464844360716666)
- ℹ No new cookbook commit since Dec 11; Martin Fowler has no newly dated article in the period. Artificial Analysis charts expose no scores to this fetch. Anthropic listing promotes Fable/Mythos 5.2 but the article dates itself Nov 9: not a new launch. [Source](https://www.anthropic.com/claude-fable-and-mythos-5-2)

**Coverage:** All 16 source addresses and 28 watched pages (19 listed, nine followed model pages) fetched. Five watched pages changed: Claude best practices (wording/notification text), hooks guide (auto-mode cross-references), Codex best practices (Astra model recommendation), OpenCode skills (MCP skills), and agents.md (counters only). No unavailable listed source or watched page. A guessed Copilot usage-article URL returned HTTP 404; the actual linked article was then read.

MyAI: complete, December 11 04:30:39–December 12 04:30:39 UTC; 482 collected, 16 retained, all posts assessed from the supplied text/quote/article fields. Referenced posts without supplied full text and image-only content were not independently read. X does not cover the hours before that interval. All 14 YouTube channels listed 20 videos; five feeds returned HTTP 503 but yt-dlp recovered every channel. Captions read for all five chosen videos listed above; none unassessed. The other 15 were screened by title/description only; the OpenSandbox stream is scheduled for Dec 17. Full source/channel coverage and session actions are in the run report.

### 2026-12-11

Review period: December 10–11, 2026. Social posts can repeat earlier findings; such overlap is identified.

**Claude Code (Dec 10–11):**

| Date   | Version                | News                                                                                                                                                                                                    | Source                                                                      |
| ---    | ---                    | ---                                                                                                                                                                                                     | ---                                                                         |
| Dec 10 | 2.1.345                | Auto mode no longer accepts approvals from skill/command/agent hooks or sandbox.autoAllowBashIfSandboxed; new managed sandbox/fetch controls, hook model/context metadata, headless and worktree fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.345)   |
| Dec 10 | Duet / apps            | Duet leaves research preview; starts or messages Claude Code sessions. Same plan allowance; EEA, UK and Switzerland not yet supported. No local runner replacement established.                         | [Source](https://claude.com/resources/articles/claude-duet-waitlist-lifted) |
| Dec 10 | changelog              | New unified product changelog with product/stage filters and RSS.                                                                                                                                       | [Source](https://claude.com/changelog)                                      |
| Dec 11 | watched documentation  | Best practices clarifies Stop-hook exceptions and shell-edit coverage; hooks guide adds Interrupt timeout and test permission details. Interrupt itself was already documented in Aide.                 | [Source](https://code.claude.com/docs/en/best-practices)                    |
| Dec 10 | research / informative | Updated alignment and automated AI R&D risk assessments; no new local CLI setting established.                                                                                                          | [Source](https://www.anthropic.com/news)                                    |

**GitHub Copilot CLI (Dec 10–11):**

| Date      | Version                   | News                                                                                                                                                             | Source                                                                                          |
| ---       | ---                       | ---                                                                                                                                                              | ---                                                                                             |
| Dec 10    | 1.0.123+ / public preview | Opt-in programmatic tool calling chains calls in restricted JavaScript via run_program; existing permissions, hooks and sandbox remain in force. Off by default. | [Source](https://github.blog/changelog/2026-12-10-programmatic-tool-calling-in-github-copilot/) |
| Dec 10–11 | 1.0.125-1–4 (pre-release) | Preview releases only; assess their changes when stable. No new stable CLI release in this collection.                                                           | [Source](https://github.com/github/copilot-cli/releases)                                        |
| Dec 10    | apps / informative        | Image generation GA, Desktop 4.0 and Office-file workflows; these announcements do not establish a local instruction-loading change.                             | [Source](https://github.blog/changelog/label/copilot/)                                          |

**OpenAI Codex CLI (Dec 10–11):**

| Date      | Version                                                  | News                                                                                                                                                                                                    | Source                                                               |
| ---       | ---                                                      | ---                                                                                                                                                                                                     | ---                                                                  |
| Dec 11    | 0.177.0                                                  | Cloud installed-plugin discovery/mentions, live conversation switching and managed-gateway telemetry; instruction loading timeout raised to five minutes, compaction steering and worker sandbox fixes. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.177.0) |
| Dec 10–11 | 0.177.0-alpha.2.1, .4–7; 0.178.0-alpha.1–3 (pre-release) | Preview releases only; stable changes assessed separately.                                                                                                                                              | [Source](https://github.com/openai/codex/releases)                   |

**OpenCode (Dec 10–11):**

| Date      | Version                                       | News                                                                                                                                                                      | Source                                                                               |
| ---       | ---                                           | ---                                                                                                                                                                       | ---                                                                                  |
| Dec 10    | opencode-native 0.1.0-preview.5 (pre-release) | Native client preview adds its own bundled-client/server updater; preview only. No new stable server release in the period returned by GitHub.                            | [Source](https://github.com/anomalyco/opencode/releases/tag/cli-rs-v0.1.0-preview.5) |
| Dec 10–11 | rolling changelog / undated                   | Quota error reporting, MCP resource filtering, refusal handling and interrupted Code Mode call fixes. Listing has no release dates; not assigned to a new stable version. | [Source](https://opencode.ai/changelog)                                              |

**Cross-tool sources and videos (Dec 10–11):**

| Date   | Version                | News                                                                                                                                                                   | Source                                                    |
| ---    | ---                    | ---                                                                                                                                                                    | ---                                                       |
| Dec 10 | Open Factory Spec v0.1 | Warp publishes versioned workers, blueprints, environments and evaluation definitions; useful comparison with existing board and replay, no format migration proposed. | [Source](https://github.com/warpdotdev/open-factory-spec) |
| Dec 10 | video                  | Chase AI: remove obsolete process scaffolding and mandatory delegation through measured audits; revisits the Dec 8 Anthropic article.                                  | [Source](https://www.youtube.com/watch?v=dr85dWcd5z4)     |
| Dec 10 | video                  | Claude Code Review: evaluate incident detection, acted-on findings and review rounds; after fixes, focus on what changed.                                              | [Source](https://www.youtube.com/watch?v=ghg9q7ptPtg)     |
| Dec 10 | video                  | Sonar: base merge decisions on evidence and risk; also verify deployments and curate operational knowledge.                                                            | [Source](https://www.youtube.com/watch?v=c3Zw3I_aowU)     |
| Dec 10 | video                  | Netlify: evaluate goal achievement, environment, service and agent decisions; compare traces and configuration variants.                                               | [Source](https://www.youtube.com/watch?v=3wXJbjV6YAE)     |
| Dec 10 | video                  | Exa: retrieval must satisfy every constraint, use current sources and return grounded excerpts; vendor benchmark claims are not an independent ranking.                | [Source](https://www.youtube.com/watch?v=4P4T9fvAsmA)     |

**Relevance for aide:**

- ⚠️ Claude Code changes auto-mode approvals. Update the matrix/reference distinction between auto mode and the board’s configured permission modes; verify applicability before changing sandbox.sh. New managed settings and hook payload fields also need documentation. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.345)
- ⭐ Watched best-practices changes affect hook guidance: Stop checks have structured-output exceptions, and file-edit hooks alone do not cover shell edits. The hooks guide adds a 30-second Interrupt default and requires permissions for tests run by agent hooks; do not present Interrupt as a newly discovered mechanism. [Source](https://code.claude.com/docs/en/best-practices)
- ⭐ Copilot programmatic tool calling needs a capability/config reference entry with its minimum version, opt-in setting and unchanged permission boundaries; do not enable it globally. [Source](https://github.blog/changelog/2026-12-10-programmatic-tool-calling-in-github-copilot/)
- ✅ Codex 0.177.0 improves headless instruction loading, queued steering and resumed-worker protections. Document the five-minute internal timeout and Cloud-only installed-plugin discovery separately from local skills. [Source](https://github.com/openai/codex/releases/tag/rust-v0.177.0)
- ⭐ The unified Claude changelog is an additional official news source to add to the Sources table in a session. [Source](https://claude.com/changelog)
- ✅ Open Factory Spec is a useful comparison for the existing board and replay; no adoption or file-format change follows from its publication. [Source](https://github.com/warpdotdev/open-factory-spec)
- ⭐ Video — Chase AI: compare simpler step/rule instructions with replay cases, retaining tests and enforced boundaries. Its general claim that modern agents verify everything is not proof that coding checks can be removed; use the vendor’s claude-api audit commands. [Source](https://www.youtube.com/watch?v=dr85dWcd5z4)
- ⭐ Video — Claude Code Review: extend review evaluation with incident-based cases, acted-on/incorrect/ignored finding outcomes and rounds; assess reviewing only new changes after each fix. [Source](https://www.youtube.com/watch?v=ghg9q7ptPtg)
- ⭐ Video — Building a Safe Software Factory: examine recording post-deployment evidence and curated incident lessons alongside existing Merge checks; retain human control for risky changes and recovery. [Source](https://www.youtube.com/watch?v=c3Zw3I_aowU)
- ⭐ Video — Beyond Pass/Fail: extend replay diagnostics to distinguish environment, service and agent failures, with traces and configuration variants; retain the existing outcome checks. [Source](https://www.youtube.com/watch?v=3wXJbjV6YAE)
- ✅ Video — What Your AI Doesn’t Know: current primary sources and complete constraint checks support news/research quality. Assess adding an explicit per-claim constraint/evidence check without adopting a search vendor. [Source](https://www.youtube.com/watch?v=4P4T9fvAsmA)
- ℹ All 16 Sources addresses and all 28 watched addresses (including model pages) were fetched. Three watched pages changed: the two Claude guides above and agents.md, whose diff only updates repository counts. No unavailable required source; no new Cookbook commit since Dec 9. [Source](https://agents.md)
- ℹ Fresh MyAI: 345 collected, 14 retained as supporting leads; all supplied post text, quote references and article data assessed. Google Ultra access was already reviewed on Dec 10; the official article does not establish the stronger privacy claims in social posts. Its direct fetch returned HTTP 403, then the web fetch succeeded. [Source](https://blog.google/innovation-and-ai/technology/developers-tools/google-ai-ultra-eligible-coding-agents/)
- ℹ All 14 YouTube channels listed successfully: 15 videos; five selected and all five captions read. No chosen video lacks captions. Unselected videos were screened by title/description only. [Source](https://www.youtube.com/)
- ℹ Artificial Analysis text/methodology was read; rendered scores and rankings are unavailable in the fetched page and are not inferred. No in-period developer-blog or martinfowler.com article was identified. [Source](https://artificialanalysis.ai/agents/coding-agents)

X coverage: 2026-12-10T04:30:53+00:00 to 2026-12-11T04:30:53+00:00 (UTC), exactly the collector’s 24-hour interval, not the full review period.

---

### 2026-12-10

Review period: December 9–10, 2026. Same-day releases already reviewed on December 9 are identified as overlap.

**Claude Code (Dec 9–10):**

| Date  | Version                       | News                                                                                                                                                                                                     | Source                                                                                                                  |
| ----- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Dec 9 | 2.1.341                       | Sandboxed commands hide saved SSH/cloud logins by default; new gateway header helper, account-switch and folder-trust requirements; headless, scheduling, worktree and managed-policy fixes.             | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.341)                                               |
| Dec 9 | cookbooks                     | New Agent SDK and Managed Agents PR review recipes: code runs proofs on clean old/new copies or controls before accepting fixes; agent commands and tests share an isolated environment.                 | [Source](https://github.com/anthropics/claude-cookbooks/blob/main/claude_agent_sdk/pr_review_crew/pr_review_crew.ipynb) |
| Dec 9 | API / GA; Managed Agents beta | Async tools let unrelated work continue while results are pending; custom-tool auto policy requires the application to enforce evaluated_permission. These are API features, not a new local CLI switch. | [Source](https://claude.com/resources/articles/async-tools)                                                             |
| Dec 9 | apps / informative            | Explore artifact discovery and remixing, plus enterprise sensitivity-label support; no local CLI configuration change established.                                                                       | [Source](https://claude.com/resources/articles)                                                                         |

**GitHub Copilot CLI (Dec 9–10):**

| Date     | Version                                | News                                                                                                                                                            | Source                                                                                                    |
| -------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Dec 9    | 1.0.124                                | Per-OS sandbox filesystem rules; remote MCP oauthScopes without oauthClientId; Linux Computer Use; ACP Fusion tiers; headless refusal and policy-refresh fixes. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.124)                                     |
| Dec 9–10 | 1.0.124-2–3; 1.0.125-0–1 (pre-release) | Preview releases only; assess their changes when stable.                                                                                                        | [Source](https://github.com/github/copilot-cli/releases)                                                  |
| Dec 9    | GitHub code review                     | Repository administrators can filter comments by severity; default remains all comments. No CLI instruction or review-policy change required.                   | [Source](https://github.blog/changelog/2026-12-09-filter-comments-by-severity-in-copilot-code-review-ga/) |

**OpenAI Codex CLI (Dec 9–10):**

| Date     | Version                                                       | News                                                                                                                                                                         | Source                                                               |
| -------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 9    | 0.175.0                                                       | Stable release already assessed on Dec 9: exec --cloud, plugin-declared hooks, legacy-only -c/--config and removal of cloud/apply; no new stable release in this collection. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.175.0) |
| Dec 9–10 | 0.176.0-alpha.10.1, alpha.45; 0.177.0-alpha.1–4 (pre-release) | Preview releases only; overlapping releases remain visible without new follow-up.                                                                                            | [Source](https://github.com/openai/codex/releases)                   |

**OpenCode (Dec 9–10):**

| Date  | Version                               | News                                                                                                                                                                                           | Source                                                                                                              |
| ----- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Dec 9 | 2.5.0                                 | Stricter plugin.use policy for Git/URL sources and aliases; remote MCP connection pooling with pool: false opt-out; Copilot Auto tiers and managed-config fixes.                               | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.5.0)                                                 |
| Dec 9 | 2.5.1                                 | Structured OpenAI refusals finish as content-filter results; Claude Agent quota limits report reset time rather than retry; Code Mode and interrupted-call fixes.                              | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.5.1)                                                 |
| Dec 9 | cli-rs-v0.1.0-preview.4 (pre-release) | Rust terminal client preview only; no stable client migration proposed.                                                                                                                        | [Source](https://github.com/anomalyco/opencode/releases)                                                            |
| Dec 9 | Google AI Ultra pilot                 | Official personal-plan connection in eligible apps including OpenCode, through Jan 9, 2027; separate allowance and inference-only access. Work/commercial code requires a paid Gemini API key. | [Source](https://blog.google/innovation-and-ai/technology/developers-tools/google-ai-ultra-eligible-coding-agents/) |

**Across tools (Dec 9–10):**

| Date              | Version             | News                                                                                                                                                                                              | Source                                                      |
| ----------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Dec 10 (observed) | watched pages       | Hook examples block unreadable JSON with exit 2; Fable/Opus add cryptanalysis category and clarify fallback availability. agents.md changes only counters.                                        | [Source](https://code.claude.com/docs/en/hooks-guide)       |
| Dec 9             | X / engineering     | Kent Beck distinguishes shared reasons to change from textual duplication; Warp describes explicit workflow states and sampled scoring. These are advice, not measured gains for this repository. | [Source](https://x.com/KentBeck/status/2130742056754774285) |
| Dec 9             | video               | AFK Engineering part 1: provide context, a definition of good work and reusable tools; audit corrections and compare models on actual tasks.                                                      | [Source](https://www.youtube.com/watch?v=GURwzKssTnk)       |
| Dec 9             | video               | AFK Engineering part 2: reusable PR-review skills and credential references replaced by an egress proxy, outside the agent sandbox.                                                               | [Source](https://www.youtube.com/watch?v=8y9S9nh60zQ)       |
| Dec 9             | video / informative | AFK Engineering part 3: Live API can start remote work and inject results while the conversation continues; a voice application example, not a required board feature.                            | [Source](https://www.youtube.com/watch?v=G1vNAkHrKIQ)       |
| Dec 9             | video / informative | Ben AI demonstrates Claude app projects, memory and connector skills. Its Dream skill is presented as something his team built; no new CLI support guarantee follows.                             | [Source](https://www.youtube.com/watch?v=s5QNBNHzFEw)       |
| Dec 9             | video / informative | Netlify describes previewing on copies before publishing, consistent with existing Test server and Merge controls; adoption counts are customer statements.                                       | [Source](https://www.youtube.com/watch?v=q3b7xJ_6svY)       |

**Relevance for aide:**

- ⚠️ Claude Code 2.1.341 changes saved-login access in sandboxed commands. Review headless authentication assumptions before granting any exception. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.341)
- ⭐ Claude Code adds gateway header generation and new account-switch, folder-trust and MCP callback controls. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.341)
- ⚠️ Copilot 1.0.124 adds per-OS sandbox configuration and Linux Computer Use side effects; MCP OAuth scopes no longer require a client ID. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.124)
- ⚠️ OpenCode 2.5.0 tightens plugin.use checks against actual package sources, including aliases. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.5.0)
- ⭐ OpenCode pools remote MCP connections and reports structured refusals and quota limits differently. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.5.1)
- ⚠️ The watched hooks guide now blocks malformed hook input. scripts/guard-push currently returns 0 when json.load raises ValueError, so this input error permits the call. [Source](https://code.claude.com/docs/en/hooks-guide)
- ⭐ Fable 5.2 and Opus 5.5 prompting guidance adds cryptanalysis refusal classification; Opus clarifies beta server-side fallback platforms. [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- ⭐ New PR-review cookbooks turn findings into code-checked proofs before patching. They distinguish regressions, new code with a control, and broken promises. [Source](https://github.com/anthropics/claude-cookbooks/blob/main/claude_agent_sdk/pr_review_crew/pr_review_crew.ipynb)
- ⭐ Google confirms a time-limited official Ultra route for OpenCode, with personal-account eligibility and a separate allowance. [Source](https://blog.google/innovation-and-ai/technology/developers-tools/google-ai-ultra-eligible-coding-agents/)
- ⭐ Ivan Leo’s captions advise outcome-based prompts, durable context and turning repeated corrections into deterministic tools. [Source](https://www.youtube.com/watch?v=GURwzKssTnk)
- ⭐ Philipp Schmid’s captions demonstrate a PR-review agent whose real credentials stay outside the sandbox and are substituted by a proxy. [Source](https://www.youtube.com/watch?v=8y9S9nh60zQ)
- ⭐ Kent Beck’s original X post says duplication is about things that must change together. Aide’s eight-line textual-duplication rule deserves a measured comparison. [Source](https://x.com/KentBeck/status/2130742056754774285)
- ✅ Async tool results and custom-tool permission outcomes are confirmed in platform docs. Aide currently orchestrates installed CLIs; no direct Messages API integration or automatic permission-policy opt-in is required. [Source](https://platform.claude.com/docs/en/managed-agents/permission-policies)
- ✅ Warp’s original posts on explicit workflow states and sampled efficiency/test-quality scoring reinforce existing queue states and replay evaluation. The scheduled self-improvement idea needs calibrated evidence, not automatic edits; the scoring-doc URL attempted here was unavailable. [Source](https://x.com/BHolmesDev/status/2130735556640362575)
- ℹ The other three captioned videos concern voice UI, Claude app features and Netlify adoption/preview practices; they establish no additional required change. [Source](https://www.youtube.com/watch?v=G1vNAkHrKIQ)
- ℹ X model-launch rumors, unverified benchmark rankings, copied harness prompts and spec-regeneration essays do not establish new tool capabilities. No model switch or spec-as-source rewrite is proposed. [Source](https://x.com/omarsar0/status/2130693415792742404)
- Supporting primary sources: [Managed Agents review recipe](https://github.com/anthropics/claude-cookbooks/blob/main/managed_agents/CMA_review_pull_requests.ipynb); [Opus fallback guidance](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5); [MCP pooling and plugin policy](https://github.com/anomalyco/opencode/releases/tag/v2.5.0).

**Coverage:** All 16 Sources addresses and all 28 watched pages (including linked model pages) were fetched successfully. Four watched pages changed; agents.md changed counters only. MyAI: 2026-12-09 04:30:56 UTC–2026-12-10 04:30:56 UTC; 414 collected, 9 retained for this assessment. This X interval does not cover the full review period. All 14 YouTube channels were listed, yielding 13 videos; captions were read for five, with no selected video missing captions.

**Unavailable supporting source:** https://docs.warp.dev/agent-platform/agent/agent-scoring returned HTTP 403; the web tool also could not access it. The original Warp X article was read. Google’s pilot article returned HTTP 403 directly but was read through the web tool. An initially guessed GitHub severity article returned HTTP 404; its correct linked address was then fetched successfully. No listed source or channel was skipped.

---

### 2026-12-09

Review period: December 8–9, 2026.

**Claude Code (Dec 8–9):**

| Date  | Version    | News                                                                                                                                                        | Source                                                                    |
| ----- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Dec 8 | 2.1.340    | Managed lockedEffortLevel; acceptEdits now prompts for every mv, including headless runs; plugin/frontmatter limits and runner, hook, MCP and resume fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.340) |
| Dec 8 | article    | Unhobbling agent harnesses: measure and remove redundant checks, mandatory delegation and obsolete process rules; expose real resource limits.              | [Source](https://claude.dev/blog/unhobbling-agent-harnesses/)             |
| Dec 8 | article    | Outcome-calibrated code review and risk-based approval policies, held-out evaluation data and monitoring after merge.                                       | [Source](https://claude.dev/blog/our-prs-doubled-every-45-days/)          |
| Dec 8 | WAG / beta | OAuth-based, short-lived per-agent credentials for Claude Tag and Managed Agents; not a new local CLI authentication requirement.                           | [Source](https://claude.com/blog/workload-authorization-grant)            |

**GitHub Copilot CLI (Dec 8–9):**

| Date    | Version                              | News                                                                                                                                                         | Source                                                                |
| ------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Dec 8   | 1.0.123                              | Skill-budget truncation warnings and SKILL_CHAR_BUDGET; opt-in programmatic tool calling; instruction retention, headless output and host reliability fixes. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.123) |
| Dec 8–9 | 1.0.123-2; 1.0.124-0–2 (pre-release) | Preview releases only; assess changes when stable.                                                                                                           | [Source](https://github.com/github/copilot-cli/releases)              |

**OpenAI Codex CLI (Dec 8–9):**

| Date    | Version                                                                | News                                                                                                                             | Source                                                               |
| ------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 9   | 0.175.0                                                                | codex exec --cloud; plugin.json hook declarations; -c/--config deprecated and limited to legacy keys; codex cloud/apply removed. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.175.0) |
| Dec 8–9 | 0.175.0-alpha.28.1; 0.176.0-alpha.38–45; 0.177.0-alpha.1 (pre-release) | Preview releases only; alpha.38–39 overlap the previous review.                                                                  | [Source](https://github.com/openai/codex/releases)                   |

**OpenCode (Dec 8–9):**

| Date  | Version                                 | News                                                                                                                                     | Source                                                              |
| ----- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 8 | 2.4.6                                   | Gemini-native audio/video reads and media recovery; remote-pairing managed policy; targeted automation models; /speed and /fast removed. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.6) |
| Dec 8 | cli-rs-v0.1.0-preview.1–3 (pre-release) | Rust terminal client preview only; no stable-client migration proposed.                                                                  | [Source](https://github.com/anomalyco/opencode/releases)            |

**Across tools (Dec 8–9):**

| Date             | Version          | News                                                                                                                                                              | Source                                                              |
| ---------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 9 (observed) | watched pages    | dontAsk wording softened; cryptography refusal guidance added to Fable 5.2 and Opus 5.5. GitHub navigation and agents.md counters changed without advice changes. | [Source](https://code.claude.com/docs/en/best-practices)            |
| Dec 8            | X / advice       | Grade completed traces on separate criteria and sample runs; compare configuration changes on fixed tasks, including human correction cost.                       | [Source](https://x.com/zachlloydtweets/status/2130381209163170159)  |
| Dec 8            | X / architecture | Persistent-agent design separates harness, durable runtime, execution environment and deterministic authorization.                                                | [Source](https://www.langchain.com/blog/building-persistent-agents) |
| Dec 8            | video            | Vercel eve: keep credentials outside generated-code sandboxes, enforce approval in code and evaluate tool/skill changes.                                          | [Source](https://www.youtube.com/watch?v=8ySD9XA19_Y)               |
| Dec 8            | video            | Databricks: isolated branches need working data, files and memory; consolidate conflicting shared notes.                                                          | [Source](https://www.youtube.com/watch?v=1KedACPCONk)               |
| Dec 8            | video            | Skills teach procedures; subagents isolate context, permissions or parallel work. Avoid a specialist worker for every job.                                        | [Source](https://www.youtube.com/watch?v=bE-s1DQzh1E)               |
| Dec 8            | video            | Sierra demonstrates browser verification with a scenario matrix for 80 permissions; customer-reported productivity is not a controlled benchmark.                 | [Source](https://www.youtube.com/watch?v=xs5EmF0Wg_g)               |
| Dec 8            | video / short    | Sierra short repeats the two-day, 100-PR story; no independent measurement or additional technique.                                                               | [Source](https://www.youtube.com/watch?v=jMTZpXBFiaw)               |

**Relevance for aide:**

- ⚠️ Claude Code 2.1.340 makes every mv ask in acceptEdits, so unattended runs need an explicit allow rule. Update the permission reference and inspect the runner policy; do not grant a blanket permission from release notes alone. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.340)
- ⭐ Document lockedEffortLevel, the 64 KB frontmatter loading ceiling and the self-hosted-runner provider/sign-in change in the reference. These are release-note claims, not live probes of managed installations. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.340)
- ⚠️ Codex 0.175.0 deprecates -c/--config and rejects non-legacy keys, removes cloud/apply, adds exec --cloud and plugin-declared hooks. Update the reference and matrix capabilities; inspect actual invocations before changing the runner. [Source](https://github.com/openai/codex/releases/tag/rust-v0.175.0)
- ⭐ Copilot 1.0.123 adds skill-budget diagnostics and opt-in programmatic tool calling. Document the controls and restart requirement; no global opt-in is justified. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.123)
- ⭐ OpenCode 2.4.6 adds media reading on Gemini native routes, remote-pairing managed policy and per-automation model selection; removes experimental speed controls. Update the capability reference without changing the provider-neutral installer. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.6)
- ⭐ Anthropic’s harness article bears on step instructions, rules and replay: compare removing repeated review rituals, mandatory delegation and stale process rules while retaining completion criteria and enforced boundaries. Its support-desk experiments are illustrative, not proof that coding checks should be removed. [Source](https://claude.dev/blog/unhobbling-agent-harnesses/)
- ⭐ Anthropic’s review article bears on review evaluation and Merge: calibrate findings against incidents, reverts and fix-forwards on held-out cases, then monitor production outcomes. Aide already has replay/review evaluation; assess that gap before adding approval automation. [Source](https://claude.dev/blog/our-prs-doubled-every-45-days/)
- ⚠️ The watched best-practices page changed dontAsk from refusing anything else to refusing most other calls that would prompt. Recheck any blanket headless-permission guarantee in the reference; do not infer a precise exception list from this wording. [Source](https://code.claude.com/docs/en/best-practices)
- ⚠️ Fable 5.2 and Opus 5.5 prompting pages add a narrow cryptography-research refusal safeguard that cyber verification does not lift. Record that limit in model/refusal guidance; ordinary cryptography use in software is not described as prohibited. [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- ⭐ The fresh Warp article bears on replay and run records: score sampled completed traces for separate criteria, check the judges against human assessments and benchmark proposed instruction changes before adoption. Warp documentation confirms the method; no Warp migration follows. [Source](https://x.com/zachlloydtweets/status/2130381209163170159)
- ✅ The persistent-agent paper supports Aide’s separation of queue/runtime from tool-specific execution, schedules and deterministic boundaries. No immediate framework change follows; read through the web tool after direct fetch returned HTTP 403. [Source](https://www.langchain.com/blog/building-persistent-agents)
- ⭐ Owen Kephart’s captions bear on runner sandbox setup and evaluation: audit which credentials generated shell code can reach, keep authorization outside model control and test approval/tool flows. This is an architecture review proposal, not evidence of a credential exposure. [Source](https://www.youtube.com/watch?v=8ySD9XA19_Y)
- ⭐ Ankit Mathur’s captions bear on worktree isolation and realistic tests: audit shared mutable databases, files and memory outside the worktree before expanding parallel runs. His suggestion to move verification post-merge is not adopted: Aide verifies the combined result before updating main. [Source](https://www.youtube.com/watch?v=1KedACPCONk)
- ✅ Simon Scrapes’ captions reinforce Aide’s shared skills and thin installers: use subagents for context isolation, distinct permissions or independent parallel work, not one mandatory worker per domain. Cross-checked against Anthropic’s subagent and research-system documentation. [Source](https://www.youtube.com/watch?v=bE-s1DQzh1E)
- ✅ Sierra’s full video supports explicit scenario-based browser verification. Compare Aide’s existing acceptance-criteria evidence with the demonstrated scenario matrix; the linked case study is dated December 4, while this video is new on December 8. [Source](https://www.youtube.com/watch?v=xs5EmF0Wg_g)
- ✅ Sierra’s short adds no independent result to the full video. It bears on the same plan/delegate/verify approach already used by Aide and needs no separate implementation. [Source](https://www.youtube.com/watch?v=jMTZpXBFiaw)
- ℹ WAG is beta for hosted agent products, not a new authentication requirement for the installed CLIs. Claude Tag and QuickBooks announcements do not require an installer change. [Source](https://claude.com/blog/workload-authorization-grant)
- ℹ All 16 Sources addresses, 19 watched roots and 9 followed pages were fetched successfully; all 14 YouTube channels listed 11 videos. Five selected captions were read, with no selected video unassessed. GitHub page additions are navigation-only and agents.md changed example counters. Artificial Analysis exposes no chart scores in fetched text; no ranking is inferred. [Source](https://artificialanalysis.ai/agents/coding-agents)
- ℹ No new dated cookbook commits or developer-blog/GitHub advice articles were found in the period. Social benchmark and model-quality anecdotes were not promoted to established facts. [Source](https://github.com/anthropics/claude-cookbooks/commits/main/)

X coverage: 2026-12-08T04:30:49+00:00 to 2026-12-09T04:30:49+00:00, complete; 428 posts collected and 6 retained for assessment. The interval is exactly 24 hours, not the full review period. All collected text and supplied quote/article data were considered. All 14 YouTube channels were listed, yielding 11 videos; all five selected videos had captions read. No channel or selected-caption fetch failed; no selected video is unassessed.

Supplementary fetch gaps: the guessed Claude Tag article URL https://claude.com/blog/claude-tag returned HTTP 404 and was not read. Direct LangChain and Warp documentation fetches returned HTTP 403, but both were read successfully through the web tool (WebFetch fallback). No address in the Sources or Watched pages tables was unavailable. Browser-rendered Artificial Analysis chart values remain unavailable from text.

---

### 2026-12-08

Review period: December 7–8, 2026.

**Claude Code (Dec 7–8):**

| Date  | Version | News                                                                                                                                                                                                    | Source                                                                                             |
| ----- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Dec 7 | 2.1.339 | Auto-mode safety-check transition warnings; HTTP hook proxy/sandbox host requirements; ahead-of-time binaries and new runtime limits. Worktree preservation, Stop hook output and headless retry fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.339)                          |
| Dec 7 | article | Production-agent playbook: agree acceptance criteria, evaluate real cases, keep a held-out set, convert corrections to cases and maintain ownership.                                                    | [Source](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents) |

**GitHub Copilot CLI (Dec 7–8):**

| Date    | Version                   | News                                                                                                                                                            | Source                                                                |
| ------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Dec 7   | 1.0.122                   | Stable: organizations can require sandbox enforcement for allow-all; workspace-independent local MCP servers; managed-policy, OAuth and headless/session fixes. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.122) |
| Dec 7–8 | 1.0.123-0–2 (pre-release) | Preview releases only; changes deferred until a stable release.                                                                                                 | [Source](https://github.com/github/copilot-cli/releases)              |

**OpenAI Codex CLI (Dec 7–8):**

| Date    | Version                           | News                                                                                             | Source                                             |
| ------- | --------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Dec 7–8 | 0.176.0-alpha.28–39 (pre-release) | Preview releases only; alpha.28–30 overlap the previous review. No new stable CLI release found. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (Dec 7–8):**

| Date    | Version | News                                                                                                  | Source                                                   |
| ------- | ------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 7–8 | —       | No release since the last review; website still leads with previously reviewed MCP reconnect changes. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (Dec 7–8):**

| Date             | Version            | News                                                                                                                                                       | Source                                                         |
| ---------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Dec 8 (observed) | watched page       | agents.md example counters changed: 762 to 763 and 4871 to 4875; no advice changed.                                                                        | [Source](https://agents.md)                                    |
| Dec 7            | video              | Measure harness token efficiency and task cost; retest tool and prompt overhead when the model changes.                                                    | [Source](https://www.youtube.com/watch?v=AnUH-wLTizU)          |
| Dec 7            | video              | Finish migrations with a banned-pattern check, shrinking ignore list, temporary migration skill and explicit public-API constraints.                       | [Source](https://www.youtube.com/watch?v=BLXKd0IUqM8)          |
| Dec 7            | video / livestream | Preserve feedback traces and intent separately from model-specific prompts; externalize raw documents and measure cache effects.                           | [Source](https://www.youtube.com/watch?v=foA3Iio0Uzs)          |
| Dec 7            | video              | Reusable correctness properties should sit outside the coding agent’s own tests; enforce them through types and APIs.                                      | [Source](https://www.youtube.com/watch?v=fbse-wWIjGQ)          |
| Dec 7            | video              | Use agents to author workflows; execute known sequences with code, explicit failure handling and recorded runs.                                            | [Source](https://www.youtube.com/watch?v=UZsgAXhuc6Y)          |
| Dec 7            | X / research       | Freehand ChatGPT sign-in confirmed by its README; independent Bug Hunt results use different models, benchmarks and an older Codex than the latest stable. | [Source](https://x.com/PawelHuryn/status/2129898387810009333)  |
| Dec 7            | X / initiative     | Interoperable Context pledges reusable instructions, skills and artifacts; no new technical specification or migration requirement.                        | [Source](https://interoperable-context.org/letter)             |
| Dec 7            | X / advice         | Lauren Tan recommends deterministic code checks before rules and skills, and evaluating the remaining agent judgment.                                      | [Source](https://x.com/poteto/status/2130046873268334977)      |
| Dec 7            | Antigravity / X    | Official account announces optional context-window visibility in advanced appearance settings; no installer change follows.                                | [Source](https://x.com/antigravity/status/2130104762607484967) |

**Relevance for aide:**

- ⚠️ Claude Code 2.1.339 changes the auto-mode safety-check path and warns about hooks that edit tool input. Review the reference and interactive auto-mode guidance; the existing reference says board jobs explicitly choose bypassPermissions or acceptEdits, so this is not evidence that board jobs use auto mode. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.339)
- ⭐ Claude Code 2.1.339 requires HTTP-hook hosts in sandbox.network.allowedDomains behind a company proxy with Bash sandboxing. Document this conditional requirement and inspect installed hook configuration before changing any allowlist. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.339)
- ⚠️ Claude Code 2.1.339 binaries are ahead-of-time compiled, ignore BUN_INSPECT and most BUN_OPTIONS, require a stack limit of at least 540 KB on Linux/macOS, and add Linux memory-limit constraints. Check installer/preflight assumptions and document the limits. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.339)
- ⭐ Copilot 1.0.122 adds workspaceIndependent for eligible local MCP servers and organization-enforced sandboxing for allow-all. Update the configuration reference and matrix mechanisms after verifying the detailed configuration; do not enable either globally from release notes alone. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.122)
- ⭐ Anthropic’s agent-build playbook touches plan/review/replay evaluation: keep a held-out set and make each real correction a new case. Existing replay already measures repeated outcomes and step costs; explicitly define an untouched evaluation split and correction intake rather than replacing the current process. [Source](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents)
- ⭐ Philipp Schmid’s talk bears on step prompts and replay: compare a smaller tool/prompt setup on the same tasks, recording outcomes, tokens, cost and cache behavior. His approximately 350-task comparison ran each task once, so its cost finding is a reason to test, not proof of universal gains. [Source](https://www.youtube.com/watch?v=AnUH-wLTizU)
- ⭐ Justin Poehnelt’s talk bears on migration analysis and implementation: pair a temporary migration skill with fast checks for the old pattern and a shrinking exception list; protect public interfaces and remove the temporary skill at completion. [Source](https://www.youtube.com/watch?v=BLXKd0IUqM8)
- ⭐ The Sydney livestream bears on skill maintenance and evaluation: Drew Breunig distinguishes intent and feedback traces from prompt implementations, so retain the correction behind a rule when testing it on a new model. Tanya Dixit warns that aggressive summaries lose facts and within-turn context rewriting can break caching; her enterprise-Q&A numbers are not coding-agent benchmarks. [Source](https://www.youtube.com/watch?v=foA3Iio0Uzs)
- ✅ Shadaj Laddad’s talk supports reusable invariants independent of agent-written tests. Aide already has a merge-lock TLA+ model and code-health checks; consider those existing mechanisms before adopting a new distributed framework. [Source](https://www.youtube.com/watch?v=fbse-wWIjGQ)
- ✅ Marcio Klepacz’s talk supports Aide’s scripted Merge/Deploy and news collectors: deterministic sequences belong in code, with models used for judgment. The speaker did not know Claude Code hooks in the Q&A; no claim that DAGs replace hooks is inferred. [Source](https://www.youtube.com/watch?v=UZsgAXhuc6Y)
- ✅ The fresh Freehand posts correct subscription sign-in information; Microsoft’s README confirms ChatGPT Plus/Pro login and also says the alpha has no sandbox. The independent benchmark reports Codex 0.166.0 and three runs, not a comparison with current 0.174.0. No tool switch follows. [Source](https://github.com/microsoft/FreeHand)
- ✅ Lauren Tan’s first-hand advice reinforces Aide’s existing type checks, code-health checks and measured prompt changes. It does not justify replacing all checks with more prose. [Source](https://x.com/poteto/status/2130046873268334977)
- ℹ Interoperable Context supports the shared-standards direction already used by the installers; it supplies no new settings or implementation contract. [Source](https://interoperable-context.org/letter)
- ℹ All 16 source addresses, 19 watched-page roots plus 9 matching pages, and all 14 YouTube channels were fetched successfully. Only agents.md counters changed. Artificial Analysis chart scores are not available in the fetched text; no ranking is inferred. [Source](https://artificialanalysis.ai/agents/coding-agents)

X coverage: 2026-12-07T04:30:34+00:00 to 2026-12-08T04:30:34+00:00, complete; 340 posts collected, 9 retained for assessment. This covers 24 hours, not the full review period. All 14 YouTube channels were listed, yielding 10 videos; all five selected videos had captions read. No channel or selected-caption fetch failed, and no selected video is unassessed. No unavailable source was reported by the collectors.

---

### 2026-12-07

**Claude Code (Dec 6–7):**

| Date    | Version | News                                                       | Source                                                       |
| ------- | ------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| Dec 6–7 | —       | No stable CLI release or new dated official article found. | [Source](https://github.com/anthropics/claude-code/releases) |

**GitHub Copilot CLI (Dec 6–7):**

| Date    | Version | News                                                       | Source                                                   |
| ------- | ------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| Dec 6–7 | —       | No CLI release or newer Copilot blog/changelog item found. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (Dec 6–7):**

| Date    | Version                           | News                                                                               | Source                                             |
| ------- | --------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------- |
| Dec 6–7 | 0.176.0-alpha.22–30 (pre-release) | Preview releases only; alpha.22–23 overlap the previous review. No stable release. | [Source](https://github.com/openai/codex/releases) |

**OpenCode (Dec 6–7):**

| Date    | Version | News                                                                                | Source                                                   |
| ------- | ------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 6–7 | —       | No new release. Website still leads with previously reviewed MCP reconnect changes. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (Dec 6–7):**

| Date             | Version      | News                                                                                                                                                            | Source                                                            |
| ---------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Dec 7 (observed) | watched page | agents.md changed its example-repository counter from 4870 to 4871; no advice changed.                                                                          | [Source](https://agents.md)                                       |
| Dec 6            | video        | Machine Trust: bound autonomy with human-set ceilings, review finished sessions against policy, and revoke unused access.                                       | [Source](https://www.youtube.com/watch?v=_uyN-ie7L9g)             |
| Dec 6            | video        | Inference Engineering for Coding Agents: compare success and total task cost over repeated runs; consider cache affinity before switching models or compacting. | [Source](https://www.youtube.com/watch?v=u-Gy1PQ4dYw)             |
| Dec 6            | X / research | Freehand reports benefits from minimal scaffolding on frontier models, with the opposite result for weaker models; alpha has no sandbox.                        | [Source](https://github.com/microsoft/FreeHand)                   |
| Dec 6            | X / article  | Anatomy of an AI Software Factory: checkable criteria, isolated worktrees, independent inspection and serial merge checks.                                      | [Source](https://x.com/akshay_pachaar/status/2129640314420052121) |
| Dec 6            | X            | Ben Holmes connects PR risk assessment with explicit software rules and verification.                                                                           | [Source](https://x.com/BHolmesDev/status/2129674759722127383)     |

**Relevance for aide:**

- ⭐ Machine Trust touches the runner and its permission configuration: assess a separate post-run policy review and human-set access ceilings. This is a design recommendation, not a newly available CLI setting. The linked Anthropic cookbook confirms that completed-session review is distinct from enforcement. [Source](https://www.youtube.com/watch?v=_uyN-ie7L9g)
- ✅ Inference Engineering for Coding Agents supports the repeated runs, outcomes and step costs already recorded by replay. Keep total task cost and cache effects in model comparisons; no immediate implementation change. [Source](https://www.youtube.com/watch?v=u-Gy1PQ4dYw)
- ✅ Freehand is relevant research for prompt and harness comparisons, not a replacement recommendation. Its own README limits the gains to frontier models and explicitly supplies no sandbox. The X counterexample used different models and benchmarks; do not combine the scores. [Source](https://github.com/microsoft/FreeHand)
- ✅ The software-factory article and Ben Holmes reinforce checkable criteria, independent verification, isolated worktrees and serialized merge checks already used here. No new installer or rule change follows. [Source](https://x.com/akshay_pachaar/status/2129640314420052121)
- ℹ All 16 source addresses and all 14 channels were fetched successfully. All watched pages and discovered matching links were fetched; only the agents.md counter changed. No recommendation changed. [Source](https://agents.md)
- ℹ Two supplementary X-linked articles could not be assessed: The Case for AI Systems Engineering and earn-your-tokens both returned curl HTTP 403. Claims about drastic instruction reduction are not treated as verified advice. [Source](https://latent.space/p/aisys/)

X coverage: 2026-12-06T04:30:56+00:00 to 2026-12-07T04:30:56+00:00, complete; 228 posts collected, 8 retained for assessment. This covers 24 hours, not the whole review period. Both selected videos had captions read; all 14 channels were listed, yielding 7 videos. No selected video was left without captions.

---

### 2026-12-06

Review period: December 5–6, 2026.

**Claude Code (review period):**

| Date    | Version   | News                                                                                                                                    | Source                                                                |
| ------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Dec 5–6 | —         | No stable CLI release. X identifies a unified vendor changelog; latest entry there is Dec 4.                                            | [Source](https://claude.com/changelog)                                |
| Dec 5   | statement | Anthropic and OpenAI report cryptographic weaknesses and accelerate their own post-quantum migration; no affected algorithms disclosed. | [Source](https://www.anthropic.com/news/joint-statement-cryptography) |

**GitHub Copilot CLI (review period):**

| Date    | Version | News                                                                 | Source                                                   |
| ------- | ------- | -------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 5–6 | —       | No in-period CLI release or newer Copilot blog/changelog item found. | [Source](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (review period):**

| Date               | Version                           | News                                                                                                                                | Source                                             |
| ------------------ | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Dec 5–6            | 0.176.0-alpha.13–23 (pre-release) | Preview releases only; alpha.13–15 overlap the prior review. No stable release or stable follow-up inferred.                        | [Source](https://github.com/openai/codex/releases) |
| Dec 5 (discovered) | developer demo                    | mcpfs exposes MCP resources, skills and tools through Linux filesystems; explicitly not production ready. No installation proposed. | [Source](https://github.com/openai/mcpfs)          |

**OpenCode (review period):**

| Date    | Version | News                                                                                   | Source                                                   |
| ------- | ------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Dec 5–6 | —       | No new release; website still describes the previously reviewed MCP reconnect changes. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (review period):**

| Date             | Version      | News                                                                                                                                                                                    | Source                                                                                                   |
| ---------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Dec 6 (observed) | watched page | agents.md changed example-repository counters only; no recommendation changed.                                                                                                          | [Source](https://agents.md)                                                                              |
| Dec 5            | video        | Agent Shapes: From Long-Horizon to Open-Ended — Yacine Mahdid: preserve traces with meaningful outcomes; separate verification from agent-editable work; parallelize independent tasks. | [Source](https://www.youtube.com/watch?v=QMtY2ZVLyUY)                                                    |
| Dec 5            | video        | Judgement Is the Last Job — Ishaan Dey, Google DeepMind: revisit assumptions as models improve; faster production still needs human product judgment.                                   | [Source](https://www.youtube.com/watch?v=JNcLmpm7Gds)                                                    |
| Dec 5            | video        | 28 Life-Changing Concepts to Use in Claude in 2027 — Simon Scrapes: concrete inputs, explicit checks, approval boundaries and reusable commands; sponsored and anecdotal.               | [Source](https://www.youtube.com/watch?v=_QZPcKw8eRo)                                                    |
| Dec 5            | X / skill    | Writing-for-agents distinguishes always-loaded pointers from conditional reference and demands checkable, exhaustive completion criteria.                                               | [Source](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md) |
| Dec 5            | X / article  | Harrison Chase describes tickets as communication for task scope, approvals and durable long-horizon state; consistent with the board.                                                  | [Source](https://x.com/hwchase17/status/2129260263098679585)                                             |

**Relevance for aide:**

- ⭐ Add the unified Claude changelog to the news-check source list in a session. The announcement was discovered on X; the primary page confirms a cross-product changelog, not a new CLI release. [Source](https://x.com/addyosmani/status/2129109534765703570)
- ⭐ Assess skill-writing guidance against core/skills/ and core/rules/: make conditional references explicit and measure removal of deterministic prose through existing replay/evaluation tools. Do not adopt blanket instruction deletion. [Source](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md)
- ⚠️ The joint cryptography statement warrants a bounded inventory of the board’s transport/authentication dependencies before choosing changes. It identifies no specific affected algorithm or immediate public threat; an automatic migration is not justified. [Source](https://www.anthropic.com/news/joint-statement-cryptography)
- ⭐ Video — Agent Shapes: retain run traces alongside actual outcomes and protect independent verification; extend existing replay evaluation only where these signals are missing. Research percentages and benchmark anecdotes were not independently reproduced. [Source](https://www.youtube.com/watch?v=QMtY2ZVLyUY)
- ⭐ Video — Judgement Is the Last Job: test assumptions in step instructions against stronger models and protect human priority decisions; compare a smaller instruction set using docs/REPLAY.md rather than relaxing constraints without measurement. [Source](https://www.youtube.com/watch?v=JNcLmpm7Gds)
- ✅ Video — 28 Life-Changing Concepts to Use in Claude in 2027: explicit acceptance checks and permission boundaries match current rules. Consider adding its input-and-check examples to user guidance; /ship is already documented and must not replace board Merge. Desktop features do not establish headless capabilities. [Source](https://www.youtube.com/watch?v=_QZPcKw8eRo)
- ✅ Harrison Chase’s ticketing article supports the board’s existing task records and visible approvals; it establishes no missing feature by itself. [Source](https://x.com/hwchase17/status/2129260263098679585)
- ✅ The primary Gemini deep-research skill confirms primary-source checks, bounded searches and reporting gaps. The X claim of over 90% evaluation wins was not verified; no installer change follows. [Source](https://raw.githubusercontent.com/google-gemini/demolab/main/skills/deep-research/SKILL.md)
- ℹ mcpfs is a Linux developer demo, not a replacement for the installed MCP setup. Cua’s own guide confirms third-party Antigravity integration; the claim that Google released that guide is not established. [Source](https://github.com/openai/mcpfs)
- ℹ No in-period vendor coding-practice article, cookbook recipe or Fowler article found. OpenAI’s newest developer post is dated Nov 24. Artificial Analysis numbers remain browser placeholders. Anthropic’s landing-page current date does not redate the Nov 9 Fable/Mythos announcement. [Source](https://developers.openai.com/blog)
- ℹ All watched guidance is unchanged; agents.md only changes counters. Model rumors, quota anecdotes, T3 product promotion and unverified benchmark claims do not establish configuration changes. [Source](https://agents.md)

Coverage: all 16 Sources addresses, all 28 watched/followed pages and all 14 YouTube channels fetched successfully. 11 videos listed; three selected, all three captions read; none unassessed. Two listed livestreams are scheduled for December 7–8 and were not selected. MyAI: 268 posts collected; 24 retained for evidence/discovery, covering December 5 at 04:30:57 UTC to December 6 at 04:30:57 UTC only. No configured source unavailable. One guessed supplemental model-announcement URL failed through the web tool; the source listing dates that announcement November 9, so no new release is inferred.

### 2026-12-05

Review period: December 4–5, 2026. Releases dated December 4 overlap the previous review; already recorded changes are identified rather than assigned new follow-ups.

**Claude Code (review period):**

| Date             | Version      | News                                                                                                                                                                         | Source                                                                    |
| ---------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Dec 4            | 2.1.337      | Headless auto-mode check failures now return is_error and exit 1; background skills with an opt-out; MCP built_in metadata; headless, worktree, resume and compaction fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.337) |
| Dec 4            | Desktop      | Instruction editing, goal status, subagent steering and image comparison announced; these are desktop features, not new headless runner capabilities.                        | [Source](https://x.com/ClaudeDevs/status/2128934718662172914)             |
| Dec 5 (observed) | watched docs | ConfigChange guidance narrows blocking to reloads; primary reference documents policy exceptions and silent blocking. agents.md changes counters only.                       | [Source](https://code.claude.com/docs/en/hooks-guide)                     |

**GitHub Copilot CLI (review period):**

| Date  | Version                              | News                                                                                                                                              | Source                                                                                                              |
| ----- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Dec 4 | 1.0.121                              | Prompt-mode background completion fixes; SIGINT/SIGTERM startup exits 130/143; stricter branch/tag approvals and distinct MCP sampling approvals. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.121)                                               |
| Dec 4 | 1.0.121-2; 1.0.122-0–1 (pre-release) | Preview notes only; no stable follow-up inferred.                                                                                                 | [Source](https://github.com/github/copilot-cli/releases)                                                            |
| Dec 4 | VS Code / metrics                    | November IDE recap adds browser and remote previews; usage API adds per-user PR activity. Neither establishes a CLI installer change.             | [Source](https://blog.github.com/changelog/2026-12-04-github-copilot-in-visual-studio-code-november-2026-releases/) |

**OpenAI Codex CLI (review period):**

| Date    | Version                                            | News                                                                                                                                                    | Source                                                               |
| ------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 4   | 0.174.0                                            | Cloud chats, docked task list, reasoning summaries and exec approval-policy fixes; the approval change is already recorded in the reference and matrix. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.174.0) |
| Dec 4–5 | 0.175.0-alpha.28; 0.176.0-alpha.1–15 (pre-release) | Preview releases only; no stable follow-up inferred.                                                                                                    | [Source](https://github.com/openai/codex/releases)                   |

**OpenCode (review period):**

| Date  | Version | News                                                                                                                                                                      | Source                                                              |
| ----- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 4 | 2.4.5   | MCP tools survive reconnects; mcp_resilience removed; run without a configured/default explicit model reuses the most recent model; compatibility.requireSignature added. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.5) |

**Across tools (review period):**

| Date                             | Version   | News                                                                                                                                                                                                                                                                                          | Source                                                       |
| -------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Dec 4 (discovered)               | benchmark | Artificial Analysis now exposes a Harness Comparisons section and methodology; numeric plots remain browser-rendered placeholders.                                                                                                                                                            | [Source](https://artificialanalysis.ai/agents/coding-agents) |
| Dec 4 (X discovery; paper Dec 1) | research  | Freehand reports benefits from simpler harnesses for frontier models, with the opposite result for weaker models; abstract checked, experiments not reproduced.                                                                                                                               | [Source](https://arxiv.org/abs/2612.02442)                   |
| Dec 4                            | video     | Stop Prompting, Start Delegating — Ross Cefalu & Dex Horthy, Factory: Present reviews in dependency order with evidence; turn repeated review comments into executable checks. Commercial demo and throughput anecdotes are not independent validation.                                       | [Source](https://www.youtube.com/watch?v=OU0iA4Xo3Xw)        |
| Dec 4                            | video     | Fighting Slop — Ankit Jain, Aviator: Keep intent, acceptance criteria, decisions and evidence; convert suitable recurring findings into deterministic checks with an owner. Team productivity figures are self-reported.                                                                      | [Source](https://www.youtube.com/watch?v=Hs6nyeN5-bw)        |
| Dec 4                            | video     | Give Claude the Project You've Been Putting Off (Anthropic Engineer's Method): Record failed tasks with prompts, context and failed checks, retry with new models, and measure reversions. The video attributes these ideas to Addy Osmani; that attribution was not independently confirmed. | [Source](https://www.youtube.com/watch?v=PLT4RrYCFfg)        |
| Dec 4                            | video     | The Secret Workflow That Makes Claude a 3D Genius: Independent reviewers compare numeric constraints and reference images. This supports isolated review; 3D cost and speed claims are anecdotal.                                                                                             | [Source](https://www.youtube.com/watch?v=H5YzNSF2j0U)        |
| Dec 4                            | video     | Give Me 11 Minutes, You'll Finally Understand AI Agents & Skills: Keep reusable skills lean, start from a proven workflow, and isolate only reading-heavy or independent review tasks. Skill metadata still consumes context.                                                                 | [Source](https://www.youtube.com/watch?v=Pbn-i8GBU2E)        |

**Relevance for aide:**

- ⚠️ Claude 2.1.337 makes failed auto-mode checks a headless error. No runner regression is established: inspect actual launch modes before changing behavior. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.337)
- ⭐ Claude adds background execution for skills in Desktop, cloud and Remote Control, with background: false as an opt-out. This is host-specific behavior, not portable skill metadata. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.337)
- ✅ Claude adds built_in to MCP hook metadata; built-in desktop servers can execute commands or control the computer. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.337)
- ⚠️ The watched hooks guide removes the broad claim that ConfigChange blocks unauthorized modifications. The primary reference says it blocks reloads, not disk changes; managed policy exceptions and silent diagnostics matter. [Source](https://code.claude.com/docs/en/hooks)
- ✅ Copilot 1.0.121 fixes prompt-mode background completion and preserves meaningful interrupt exit statuses. Its release also distinguishes tool approval from sampling approval. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.121)
- ⭐ OpenCode 2.4.5 changes MCP reconnect/default behavior and implicit model selection; these mechanisms are absent from the current matrix. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.5)
- ✅ Codex 0.174.0 approval behavior is already recorded in both reference and matrix, and safety-flags.sh already describes it. Cloud/TUI additions require no runner change. [Source](https://github.com/openai/codex/releases/tag/rust-v0.174.0)
- ⭐ Artificial Analysis now has same-model harness comparisons. The log’s Maintenance/Sources description and previous reviews still describe waiting for such comparisons; no numerical winner can be read from the fetched page. [Source](https://artificialanalysis.ai/agents/coding-agents)
- ✅ Freehand’s abstract supports testing smaller instruction/tool overhead, not removing safety boundaries. The experiment already proposed in the previous review’s docs/REPLAY.md follow-up can use it as additional evidence. [Source](https://arxiv.org/abs/2612.02442)
- ⭐ X reports review-driven scope growth and recommends a real-user impact statement, stopping below meaningful severity, and reconsidering repeated findings. These are author experience, not a measured defect rate. [Source](https://x.com/PawelHuryn/status/2128979530056392893)
- ⭐ Video — Stop Prompting, Start Delegating — Ross Cefalu & Dex Horthy, Factory: Present reviews in dependency order with evidence; turn repeated review comments into executable checks. Commercial demo and throughput anecdotes are not independent validation. [Source](https://www.youtube.com/watch?v=OU0iA4Xo3Xw)
- ⭐ Video — Fighting Slop — Ankit Jain, Aviator: Keep intent, acceptance criteria, decisions and evidence; convert suitable recurring findings into deterministic checks with an owner. Team productivity figures are self-reported. [Source](https://www.youtube.com/watch?v=Hs6nyeN5-bw)
- ⭐ Video — Give Claude the Project You've Been Putting Off (Anthropic Engineer's Method): Record failed tasks with prompts, context and failed checks, retry with new models, and measure reversions. The video attributes these ideas to Addy Osmani; that attribution was not independently confirmed. [Source](https://www.youtube.com/watch?v=PLT4RrYCFfg)
- ✅ Video — The Secret Workflow That Makes Claude a 3D Genius: Independent reviewers compare numeric constraints and reference images. This supports isolated review; 3D cost and speed claims are anecdotal. [Source](https://www.youtube.com/watch?v=H5YzNSF2j0U)
- ✅ Video — Give Me 11 Minutes, You'll Finally Understand AI Agents & Skills: Keep reusable skills lean, start from a proven workflow, and isolate only reading-heavy or independent review tasks. Skill metadata still consumes context. [Source](https://www.youtube.com/watch?v=Pbn-i8GBU2E)
- ℹ Claude Desktop image comparisons and instruction editing are useful UI improvements; no installer or headless protocol change is established. [Source](https://code.claude.com/docs/en/desktop)
- ℹ Antigravity Remote Agents adds cloud setup, uploaded skills, browser, schedules and swarms. Direct curl returned HTTP 403; web fallback read the vendor documentation. This does not establish new local installer requirements. [Source](https://antigravity.google/docs/remote-agents/)
- ℹ No in-period Claude cookbook recipe, Fowler article, Claude blog article or OpenAI developer-blog article found. Anthropic landing-page December 5 text is not a new Fable/Mythos announcement: its list dates the release November 9. [Source](https://www.anthropic.com/news)
- ℹ Copilot IDE browser previews, per-user usage metrics and the previously reviewed SDK server authentication require no CLI installer change. A guessed VS Code URL returned 404; the actual linked article was fetched successfully. [Source](https://blog.github.com/changelog/2026-12-04-copilot-usage-metrics-api-adds-pull-request-activity-to-user-reports/)
- ℹ X model rumors (including Sonnet Next), model rankings and blanket performance claims are not verified configuration changes. Instruction-pruning and harness-cost posts support bounded experiments already proposed, not unmeasured rule removal. [Source](https://x.com/omarsar0/status/2128860130443981000)

Coverage: all 16 Sources addresses, all 28 watched/followed pages and all 14 YouTube channels fetched successfully. Two watched pages changed: hooks-guide advice and agents.md counters. 30 videos listed; five selected, all five captions read; no selected video lacks captions. OpenAI feed holds only its newest 15 videos; more in-period videos may exist. MyAI: 366 posts collected, 33 retained for evidence/discovery; the report gives its exact 24-hour interval. No configured source unavailable. Additional Antigravity docs returned HTTP 403 to curl but were read through the web fallback; a guessed GitHub article returned 404 before its correct linked address was fetched.

### 2026-12-04

Review period: December 3–4, 2026.

**Claude Code (review period):**

| Date             | Version      | News                                                                                                                                                                    | Source                                                                                          |
| ---------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Dec 3            | 2.1.336      | Headless exit/resume and stopped-command fixes; subagent usage-limit watchdog setting; plugin bin validation; managed organization hooks.                               | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.336)                       |
| Dec 3            | article      | IDC study of four enterprises: measure outcomes against local data; human product, priority and compliance decisions remain.                                            | [Source](https://claude.com/resources/articles/understanding-the-business-value-of-claude-code) |
| Dec 4 (observed) | watched docs | Best-practices text drops plugins from its --bare list without establishing changed loading behavior; hooks guide clarifies success and non-blocking error diagnostics. | [Source](https://code.claude.com/docs/en/hooks-guide)                                           |

**GitHub Copilot CLI (review period):**

| Date    | Version                              | News                                                                                                                                                                                               | Source                                                                                                                        |
| ------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Dec 3   | 1.0.120                              | Headless final-reply/background completion fixes; -p --silent excludes subagent replies; saved MCP sampling approvals; SIGTERM startup fixes; --extension-preload and --blind.                     | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.120)                                                         |
| Dec 3–4 | 1.0.120-2; 1.0.121-0–2 (pre-release) | Preview release notes; no stable follow-up inferred.                                                                                                                                               | [Source](https://github.com/github/copilot-cli/releases)                                                                      |
| Dec 3   | SDK / connectors                     | Server-to-server authentication GA uses GitHub App installation tokens; 17 connectors in public preview, including Azure DevOps and Cypress. SDK authentication is not proof of CLI token support. | [Source](https://github.blog/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/) |
| Dec 3   | code review                          | Dependency and license scans in public preview, off by default, consume additional AI credits; not CLI unit-test coverage.                                                                         | [Source](https://github.blog/changelog/2026-12-03-copilot-code-review-dependency-scans/)                                      |

**OpenAI Codex CLI (review period):**

| Date    | Version                                            | News                                                                                                                                                                         | Source                                                               |
| ------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 4   | 0.174.0                                            | Configured exec approvals and inherited resume/fork reviewer; read-only resume and symlink sandbox fixes; --cloud terminal chats; signed remote-plugin archive verification. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.174.0) |
| Dec 3–4 | 0.175.0-alpha.14–28; 0.176.0-alpha.1 (pre-release) | Alpha releases listed separately; no stable configuration change inferred.                                                                                                   | [Source](https://github.com/openai/codex/releases)                   |

**OpenCode (review period):**

| Date  | Version | News                                                                                                                                                                  | Source                                                              |
| ----- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 3 | 2.4.4   | HTTP plugin response interception; recommended API default; required approval policies; shell fullOutputPath and concurrent-write fixes. Already assessed December 3. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.4) |

**Cross-tool articles and videos (review period):**

| Date  | Version        | News                                                                                                                                                 | Source                                                    |
| ----- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Dec 3 | X / evaluation | Evaluate instruction removal on isolated tasks; inspect real traces; keep held-out cases and separate graders.                                       | [Source](https://x.com/poteto/status/2128595523787431957) |
| Dec 3 | video          | Should This Merge? — Itamar Friedman, Qodo: separate reach, complexity and possible damage.                                                          | [Source](https://www.youtube.com/watch?v=u97zh6Rx8to)     |
| Dec 3 | video          | Build a Coding Agent Harness From an Empty Loop — Tejas Kumar, IBM: enforce tool permissions and task budgets outside the model.                     | [Source](https://www.youtube.com/watch?v=hUCn9ZnXujQ)     |
| Dec 3 | video          | He Ships 50 GitHub Issues a Day With Autonomous Coding Agents: coordinator triage and conflict routing; throughput is personal experience.           | [Source](https://www.youtube.com/watch?v=9XrFl4WDjiM)     |
| Dec 3 | video          | Anthropic Just Rewrote the Claude Rulebook: deterministic checks, risk-sensitive review and sandbox boundaries; checked against vendor docs.         | [Source](https://www.youtube.com/watch?v=BO23yu3MjWs)     |
| Dec 3 | video          | Lessons from Creating Agent Plugins — Jonathan Hefner, Vercel: implementer commitments and portable packaging, not arbitrary frontmatter extensions. | [Source](https://www.youtube.com/watch?v=wz9xCv_UHts)     |

**Relevance for aide:**

- ⚠️ Codex 0.174.0 changes how exec honors configured approvals and carries the saved policy/reviewer on resume and fork. The runner currently bypasses the native sandbox inside srt; this needs a precise reference, not an inferred runner regression. Follow up: Re-verify .claude/skills/ai-tools-reference/SKILL.md, Headless runs, and docs/AI_SUPPORT_MATRIX.md, Codex CLI; reconcile the old exec approval statement in core/scripts/lib/run-spec/setup/safety-flags.sh with current CLI behavior. Keep the srt boundary explicit. [Source](https://github.com/openai/codex/releases/tag/rust-v0.174.0)
- ✅ Copilot 1.0.120 fixes premature headless completion and silent-mode output; saved MCP sampling approvals apply in prompt mode. Follow up: Update .claude/skills/ai-tools-reference/SKILL.md, Sandbox, approvals and -p, and docs/AI_SUPPORT_MATRIX.md with stable headless completion and sampling behavior; add a narrow recorded-output regression case under core/tests/specs/unit/core/scripts/run_spec/ if current result parsing depends on the old behavior. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.120)
- ✅ Claude 2.1.336 improves headless exit, resume and cancellation. The new watchdog can bound some subagent waits at usage limits. Follow up: Document CLAUDE_CODE_RETRY_WATCHDOG_MAX_SUBAGENT_MODEL_LIMIT_WAIT_MS in .claude/skills/ai-tools-reference/SKILL.md; assess its use alongside core/scripts/lib/run-spec/turn/provider-limit.sh instead of assigning an unverified timeout. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.336)
- ⭐ X — instruction removal needs empirical evaluation, not more prose by default. Aide already enforces code-health rules, but docs/REPLAY.md does not describe blinded full/domain/minimal instruction comparisons. Follow up: Extend docs/REPLAY.md with isolated full/domain/minimal instruction comparisons, a predefined retention rule, repeated runs and a blind judge. Review core/rules/ and core/skills/ only after measuring which text helps. [Source](https://x.com/poteto/status/2128595523787431957)
- ⭐ X article — Greg Isenberg recommends held-out cases, calibrated independent graders and a skill-only optimization boundary. Aide already has repeats and cost/time reporting; the missing experiment is protected grading/cases plus held-out skill evaluation. Follow up: Add a skill-evaluation example to docs/REPLAY.md with protected cases/grader, held-out cases and calibration against human scores; permit only an explicitly scoped skill file to change during an experiment. [Source](https://x.com/gregisenberg/status/2128546860163879229)
- ⭐ X — inspect agent conversations to identify recurring friction and measure improvements. This complements replayed archived specs rather than replacing them. Follow up: Extend docs/REPLAY.md and core/scripts/lib/steps/ reporting with a bounded proposal for trace-derived failure cases; review and redact traces before reuse, then measure changes on the fixed cases. [Source](https://x.com/zachlloydtweets/status/2128674703963312478)
- ⭐ Video — Should This Merge?: review reach, behavioral complexity and potential damage separately, and repeat the assessment after risk mitigation. Aide already has independent review; explicit separate risk explanations would improve it. Follow up: Extend review instructions under core/scripts/lib/steps/ with one evidence-backed sentence for each risk dimension and a fresh assessment after changes. Test against docs/REPLAY.md defect cases before changing any approval policy. [Source](https://www.youtube.com/watch?v=u97zh6Rx8to)
- ✅ Video — Build a Coding Agent Harness From an Empty Loop: tool permissions and usage limits belong in the harness. The permission refusal is demonstrated; the token/step-limit demo is not a rigorous verification. Follow up: Compare task limits and cancellation in core/scripts/lib/run-spec/turn/ with an explicit per-task budget test: blocked tools must not execute and exceeded budgets must end the run. Keep example limits out of defaults until measured. [Source](https://www.youtube.com/watch?v=hUCn9ZnXujQ)
- ⭐ Video — He Ships 50 GitHub Issues a Day With Autonomous Coding Agents: a coordinator batches triage and routes conflicting work. The speaker works on main and rejects unit tests; neither is evidence for abandoning Aide branches or TDD. Follow up: Add a triage-and-conflict-routing experiment to docs/REPLAY.md and assess dashboard/src/queue/ scheduling against it, retaining isolated worktrees, Merge and existing tests. Measure correctness and human decisions as well as throughput. [Source](https://www.youtube.com/watch?v=9XrFl4WDjiM)
- ✅ Video — Anthropic Just Rewrote the Claude Rulebook: executable checkpoints and independent review support Aide practices; permissions and a process sandbox protect different boundaries. Video performance percentages remain anecdotal. Follow up: Add an event-specific hook example to .claude/skills/ai-tools-reference/SKILL.md showing a failing check that blocks completion. Explain exit-code behavior per event and preserve the documented limitation that Read deny is not a boundary for arbitrary scripts. [Source](https://www.youtube.com/watch?v=BO23yu3MjWs)
- ✅ Video — Lessons from Creating Agent Plugins: implementer support defines portability; dependencies may belong in build/distribution tooling. This supports Aide’s thin installers and additive-only skill metadata. Follow up: Add a portable-packaging check to docs/SKILL_GUIDE.md for skills that share scripts or call other skills: verify the installed directory contains every required dependency; keep unsupported dependency fields out of frontmatter. [Source](https://www.youtube.com/watch?v=wz9xCv_UHts)
- ✅ Anthropic’s business-value article recommends checking assumptions against local outcomes. It describes an Anthropic-sponsored four-company IDC study, not a causal productivity guarantee; Aide already measures time, cost and quality. [Source](https://claude.com/resources/articles/understanding-the-business-value-of-claude-code)
- ✅ Watched hooks guide now describes Stop additionalContext diagnostics and non-blocking stderr more precisely. Best-practices changes mostly reword permissions and the --bare description; no changed plugin behavior is established. agents.md changes repository counters only. [Source](https://code.claude.com/docs/en/hooks-guide)
- ✅ OpenCode 2.4.4 changes are already in the previous review and current support matrix; no duplicate follow-up. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.4)
- ℹ Copilot SDK server authentication, connector additions and optional dependency scans do not require a new Aide installer or imply those SDK credentials work with the CLI. [Source](https://github.blog/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/)
- ℹ No new cookbook recipe since November 20; no in-period Fowler article or OpenAI developer-blog article found. Artificial Analysis still provides placeholders for its browser-rendered comparison. [Source](https://artificialanalysis.ai/agents/coding-agents)
- ℹ The Anthropic news landing page’s December 4 label is not the Fable/Mythos release date: the linked announcement is November 9. [Source](https://www.anthropic.com/claude-fable-and-mythos-5-2)
- ℹ X model speculation, subscription comparisons and headline benchmark numbers do not establish a configuration change. ShellBench’s publisher link returned HTTP 403, so the detailed benchmark was not assessed. [Source](https://openclaw.ai/blog/shellbench-december-update)
- ℹ Additional X-linked Tailscale changelog returned HTTP 403; the post alone is not verification of a dependency upgrade. [Source](https://tailscale.com/changelog#2026-12-02)
- ℹ AAIF’s A2A article distinguishes internal calls, service APIs and cross-domain collaboration. Aide’s existing process/queue interfaces need no new protocol. [Source](https://aaif.io/blog/when-to-use-a2a-for-agent-integration)

Coverage: all 16 Sources addresses, all 28 watched/followed pages and all 14 YouTube channels fetched successfully. Three watched pages changed. 33 videos listed; five selected, all five captions read. OpenAI feed is limited to its newest 15 videos; more in-period videos may exist. No selected video lacks captions. MyAI: 323 posts collected; 33 retained as evidence/discovery, not confirmed changes. The report records the exact 24-hour interval. No configured source unavailable. Additional Tailscale and ShellBench pages returned HTTP 403.


### 2026-12-03

Review period: December 2–3, 2026.

**Claude Code (review period):**

| Date             | Version        | News                                                                                                                                                                                   | Source                                                                                   |
| ---------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Dec 3            | 2.1.335        | Interrupt hook, claude mcp add --web, cloud repository skills/mods, harness audit; headless first-start plugins may load only on a later start; SIGTERM transcript and worktree fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.335)                |
| Dec 3 (observed) | watched docs   | Read deny applies to some Bash commands, not scripts opening files; retain sandbox protection. Hooks-guide edit only rewords Stop continuation.                                        | [Source](https://code.claude.com/docs/en/best-practices)                                 |
| Dec 2            | Managed Agents | Bedrock public preview: AWS-operated service, tools in customer account; AWS AI Factories provides on-premises inference. Separate from local CLI sandboxing.                          | [Source](https://claude.com/resources/articles/claude-managed-agents-for-amazon-bedrock) |

**GitHub Copilot CLI (review period):**

| Date    | Version                                | News                                                                                                                                                                                                         | Source                                                                                                 |
| ------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Dec 2   | 1.0.119                                | Change session directory tool, restored headless OpenTelemetry exports, custom extension agents, background-agent failure recovery; plugin hooks outside trusted folders; explicit enterprise ask respected. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.119)                                  |
| Dec 2–3 | 1.0.119-2–4; 1.0.120-0–2 (pre-release) | Preview fixes and additions listed separately; no stable configuration change inferred.                                                                                                                      | [Source](https://github.com/github/copilot-cli/releases)                                               |
| Dec 2   | usage REST API                         | Per-model raw token counts now included in AI credit usage endpoints. Aide does not consume this API.                                                                                                        | [Source](https://github.blog/changelog/2026-12-02-per-model-token-breakdown-in-the-ai-usage-rest-api/) |

**OpenAI Codex CLI (review period):**

| Date    | Version                          | News                                                                                                                                | Source                                                               |
| ------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 2   | 0.173.0                          | Shared MCP connections, blocking onFailure hooks, daemon-update control and OAuth discovery already covered in the previous review. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.173.0) |
| Dec 2–3 | 0.175.0-alpha.1–15 (pre-release) | Published alpha tags: 1–10 and 12–15; no alpha.11 in fetched releases. No stable change inferred.                                   | [Source](https://github.com/openai/codex/releases)                   |
| Dec 2–3 | videos                           | Iterative prototypes and recorded physical-device bugs demonstrated in two captioned OpenAI interviews.                             | [Source](https://www.youtube.com/watch?v=RF7Tv4AF4tU)                |

**OpenCode (review period):**

| Date  | Version | News                                                                                                                                                                        | Source                                                              |
| ----- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dec 3 | 2.4.4   | Recommended model API enabled by default; managed approval policy changes; fullOutputPath rename; HTTP hooks can return responses; sandbox, MCP and concurrent-write fixes. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.4) |

**Across tools (review period):**

| Date              | Version | News                                                                                                                                                          | Source                                                        |
| ----------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Dec 2–3           | videos  | Short instruction maps, friction logs, deterministic checks, independent review and evaluation-driven model routing in five captioned videos.                 | [Source](https://www.youtube.com/watch?v=Zo4hSRXD1Ww)         |
| Dec 2–3           | X       | Fresh MyAI: factory risk policies, measurable outcomes and ambitious tasks with explicit checks; anecdotal model claims kept separate from verified releases. | [Source](https://x.com/BHolmesDev/status/2128230520068915221) |
| Dec 2–3 (checked) | sources | Cookbooks latest commit Nov 20; Fowler latest dated article Nov 12; Coding Agent Index charts expose placeholders, so no ranking inferred.                    | [Source](https://artificialanalysis.ai/agents/coding-agents)  |

**Relevance for aide:**

- ⭐ Document the Interrupt event and remote connector command, including the distinction between cloud repository skills/mods and globally installed local skills. Follow up: Update the Claude hook and connector sections of docs/AI_SUPPORT_MATRIX.md and .claude/skills/ai-tools-reference/SKILL.md. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.335)
- ⚠️ Headless first-start plugin loading can be delayed. Cloud hooks reaching outside the plugin folder can fail and block shell commands. Follow up: Qualify the headless plugin guarantee in .claude/skills/ai-tools-reference/SKILL.md; check first-start LSP availability in core/implementations/claude-code/install.sh and runner startup before adding a workaround. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.335)
- ✅ New harness-audit and improved prompt-audit target obsolete loop limits, context management and unconditional delegation. Audit suggestions need measured review. Follow up: Use the audit against core/scripts/lib/steps/ and core/rules/ in a session, and compare proposed changes with docs/REPLAY.md cases before adoption. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.335)
- ⭐ Read deny wording now explicitly limits Bash coverage to some commands; scripts opening files remain outside the permission rule. Follow up: Clarify the permission-rule limits in .claude/skills/ai-tools-reference/SKILL.md; keep the OS sandbox distinction in docs/AI_SUPPORT_MATRIX.md and runner setup. [Source](https://code.claude.com/docs/en/best-practices)
- ⭐ Copilot stable 1.0.119 restores headless telemetry, supports extension-provided custom agents and runs plugin hooks outside trusted folders; repository hooks remain trust-gated. Follow up: Update docs/AI_SUPPORT_MATRIX.md and .claude/skills/ai-tools-reference/SKILL.md on hook trust and headless capabilities; check dashboard telemetry handling against restored exports. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.119)
- ⚠️ OpenCode 2.4.4 changes managed approval behavior, removes recommended_api and renames shell outputPath to fullOutputPath. It also adds HTTP-hook response overrides. Follow up: Update OpenCode sections in docs/AI_SUPPORT_MATRIX.md and .claude/skills/ai-tools-reference/SKILL.md; check core/scripts/lib/run-spec/ event consumers and managed-policy assumptions before changing runner flags. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.4)
- ⭐ Video — Closing the Agentic Loop: keep AGENTS.md a short map, collect development friction, and make shipping checks deterministic; use risk and reversibility to decide human review. Aide already has scripted Merge and fresh review, but lacks this explicit friction feedback in its step guidance. Follow up: Review core/scripts/lib/steps/ reporting and core/rules/ instruction size; add a bounded friction record and use docs/REPLAY.md to assess it. Review backup recovery and post-deploy checks without adopting unattended merges by default. [Source](https://www.youtube.com/watch?v=Zo4hSRXD1Ww)
- ✅ Video — I Will Make You a Top 1% Claude User in 10 Minutes (2027 Guide): goal/context/questions, reusable skills and fresh-context verification support existing Aide practices. Cross-model review still needs actual installed tools and access. Follow up: Add a worked fresh-context verification example to review guidance under core/scripts/lib/steps/; state tool and account prerequisites instead of promising automatic cross-model review. [Source](https://www.youtube.com/watch?v=-g_mz75HR7o)
- ✅ Video — Building Pico Cam with Codex: a physical-device recording is used to reproduce a bug the author could not screen-record; results still need device verification. Follow up: Add a device-bug example to analysis/implementation guidance under core/scripts/lib/steps/: attach the recording, expected result, affected device and a repeatable check. [Source](https://www.youtube.com/watch?v=RF7Tv4AF4tU)
- ✅ Video — Unleash your creativity with Codex: build and inspect a working prototype iteratively rather than expecting one complete prompt to settle the design. Follow up: Add an optional prototype-and-feedback example to core/skills/aide-explore/SKILL.md guidance, preserving its no-file contract; implementation of a prototype requires a separately authorized session. [Source](https://www.youtube.com/watch?v=NXDwvNO4_HI)
- ✅ Video — Your Automation Is Overthinking It: keep deterministic steps in code and evaluate small decision models against the same task data before replacing general reasoning. Vendor speed/cost figures are their own measurements. Follow up: Extend docs/REPLAY.md with a routing experiment that compares quality, total cost and wall time on fixed cases; do not add UiPath or a decision-model dependency based on the demo. [Source](https://www.youtube.com/watch?v=L7hEflQAQeg)
- ⭐ X article — Your Ambition is your Agent’s Bottleneck: test a larger outcome with explicit checks, keep failed task/prompt/context/check cases and rerun them as models improve. This goes beyond replaying successful archived specs. Follow up: Extend docs/REPLAY.md and exploration guidance with a failed-task evaluation set and explicit outcome/retirement criteria; keep broader scope as a chosen experiment, not an automatic instruction. [Source](https://x.com/addyosmani/status/2128026328871952420)
- ⭐ X — Warp factory account: risk-based review, targeted security checks and outcome/defect measurements complement cost and throughput. Optional review on obvious changes differs from mandatory review; this is the author’s own experience, not proof that review can be dropped. Follow up: Compare risk-specific review in core/scripts/lib/steps/ with replay defect cases; extend docs/REPLAY.md measurements before changing review policy. [Source](https://x.com/BHolmesDev/status/2128230520068915221)
- ℹ Watched hooks-guide diff rewords Stop continuation; agents.md changes repository counts only. Neither changes advice. [Source](https://code.claude.com/docs/en/hooks-guide)
- ℹ AWS Managed Agents preview and on-premises inference are deployment options, not a new local CLI permission boundary or an installer requirement. [Source](https://claude.com/resources/articles/claude-managed-agents-for-amazon-bedrock)
- ℹ The news landing page’s December 3 label does not date Fable 5.2: the linked announcement is November 9. Do not count it as a new release. [Source](https://www.anthropic.com/claude-fable-and-mythos-5-2)
- ℹ Fresh X speculation about 2M Claude context, unreleased models, quota/performance claims and replacing unit tests is not treated as a verified change. X vendor PQC statements do not establish a change to an Aide dependency. [Source](https://x.com/Deepusleepy/status/2128304461735231660)
- ℹ AAIF’s direct-MCP-to-goose article distinguishes a model refusal, a permission refusal and a server error; useful evidence vocabulary, but no goose integration is maintained here. [Source](https://aaif.io/blog/from-a-direct-mcp-client-to-goose)
- ℹ Additional article linked by the Chase AI video could not be fetched: curl returned HTTP 403. Its advice is unassessed. [Source](https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/)

Coverage: all 16 Sources addresses, all 28 watched/followed pages and all 14 YouTube channels fetched successfully. Three watched pages changed. 29 videos listed; five selected, all five captions read. No selected video lacks captions. MyAI: 339 posts collected; 30 retained as evidence/discovery, not 30 confirmed changes. The run report records the exact 24-hour interval and retained links. No configured source unavailable; one additional article returned HTTP 403.

---

### 2026-12-02

Review period: December 1–2, 2026.

**Claude Code (review period):**

| Date             | Version      | News                                                                                                                                                                                                      | Source                                                                    |
| ---------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Dec 1            | 2.1.334      | Folder-level REVIEW.md; auto-compaction near 400K for most current 1M models, including -p/SDK; worktree, resume, plugin and stream-json fixes.                                                           | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.334) |
| Dec 2 (observed) | watched docs | Hooks clarify that prompt-hook approval does not bypass permission prompts; agent hook timeout is 30 seconds on UserPromptSubmit. Best-practices text now says compaction occurs before the window fills. | [Source](https://code.claude.com/docs/en/hooks-guide)                     |

**GitHub Copilot CLI (review period):**

| Date    | Version                                  | News                                                                                                                                                          | Source                                                                                               |
| ------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Dec 1   | 1.0.118                                  | Stable: concise transcripts; COPILOT_ALLOW_PROCESS_SPAWN=0 disables child-process launching; proxy, hook-directory, headless output, resume and plugin fixes. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.118)                                |
| Dec 1–2 | 1.0.118-3; 1.0.119-0 to -3 (pre-release) | Preview-only fixes for shell state, prompt recovery, MCP trust/auth, background agents and ACP; not assessed as stable changes.                               | [Source](https://github.com/github/copilot-cli/releases)                                             |
| Dec 1   | policy                                   | Targeted organization model rules preview closes January 12, 2027; existing rules migrate to organization settings. No dependency in Aide identified.         | [Source](https://github.blog/changelog/2026-12-01-deprecation-of-org-model-targeting-rules-preview/) |

**OpenAI Codex CLI (review period):**

| Date  | Version                                    | News                                                                                                                                                                                          | Source                                                               |
| ----- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Dec 2 | 0.173.0                                    | Stable: shared MCP connections by default; synchronous command/MCP hooks can block on failure; managed daemon update control; OAuth discovery; running policy refresh; WebSocket diagnostics. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.173.0) |
| Dec 1 | 0.174.0-alpha.11 to .17; 0.173.0-alpha.4.1 | Pre-release tags only; no stable follow-up inferred.                                                                                                                                          | [Source](https://github.com/openai/codex/releases)                   |
| Dec 1 | Cloud video                                | Native cloud computer/browser use, repository-free default environment, GitLab, and remote inspection demonstrated; cloud availability is environment-dependent.                              | [Source](https://www.youtube.com/watch?v=LmvFi7__9fc)                |

**OpenCode (review period):**

| Date              | Version      | News                                                                                                                                       | Source                                                   |
| ----------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Dec 1–2 (checked) | —            | No GitHub release since Dec 1. Website changelog is undated; no newly published release inferred.                                          | [Source](https://github.com/anomalyco/opencode/releases) |
| Dec 2 (observed)  | watched docs | Optional agent frontmatter name overrides the path-derived ID; matching config ID is needed for merging. Already documented in the matrix. | [Source](https://opencode.ai/docs/agents)                |

**Across tools (review period):**

| Date              | Version | News                                                                                                                                                                                    | Source                                                         |
| ----------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Dec 1             | videos  | Expert-led evaluations and traces; database metadata for agent context; explicit review criteria; excessive permissions discussed in five captioned videos.                             | [Source](https://www.youtube.com/watch?v=TI9MiZJnFSg)          |
| Dec 1–2           | X       | Fresh MyAI posts corroborate 400K compaction; author reports describe attention limits and explicit workflow graphs. Enterprise auto-connect confirmed against connector documentation. | [Source](https://x.com/lydiahallie/status/2127937350835806672) |
| Dec 1–2 (checked) | —       | Cookbooks latest commit Nov 20; Fowler latest dated article Nov 12. Coding Agent Index fetch exposes methodology, not chart values; no tool ranking inferred.                           | [Source](https://artificialanalysis.ai/agents/coding-agents)   |

**Relevance for aide:**

- ⭐ Document folder-level REVIEW.md in docs/AI_SUPPORT_MATRIX.md and .claude/skills/ai-tools-reference/SKILL.md; retain the distinction between default-branch review instructions and working-tree instructions. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.334)
- ⚠️ Document the rolling auto-compaction default and assess long headless runs in the runner/replay guidance before choosing an override; do not assume a 1M context implies compaction near 1M. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.334); [Source](https://x.com/lydiahallie/status/2127937350835806672)
- ⭐ Clarify prompt-hook permission semantics and event-specific agent-hook timeouts in .claude/skills/ai-tools-reference/SKILL.md. [Source](https://code.claude.com/docs/en/hooks-guide)
- ⭐ Document Codex synchronous hook onFailure support in docs/AI_SUPPORT_MATRIX.md and .claude/skills/ai-tools-reference/SKILL.md; assess required installed hooks in core/implementations/codex/ before changing failure policy. [Source](https://github.com/openai/codex/releases/tag/rust-v0.173.0)
- ⭐ Document shared MCP connections, automatic config-server OAuth discovery and managed daemon-update control in the Codex matrix/reference sections. No installer default should change without checking its effect. [Source](https://github.com/openai/codex/releases/tag/rust-v0.173.0)
- ⭐ Document COPILOT_ALLOW_PROCESS_SPAWN in the Copilot matrix/reference sections as an optional runtime restriction; check inherited environment handling in the runner so it reports why commands cannot launch. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.118)
- ✅ Video — Codex Cloud Updates: update the cloud capability comparison in docs/AI_SUPPORT_MATRIX.md and the reference; evaluate cloud browser reproduction as an optional remote workflow, with environment and credential limits. [Source](https://www.youtube.com/watch?v=LmvFi7__9fc); [Source](https://learn.chatgpt.com/docs/cloud)
- ⭐ Video — Building World-Class GTM into an Agent: extend docs/REPLAY.md evaluation guidance with expert-scored task outcomes and readable traces; passing code checks alone does not establish the quality of a generated analysis or report. [Source](https://www.youtube.com/watch?v=TI9MiZJnFSg)
- ✅ Video — The New Job of the Data Team Is Providing Context to AI: add a database-task example to context guidance, using table/column/join metadata and known-answer evaluation cases. Use existing data infrastructure when applicable; no warehouse dependency is justified for Aide itself. [Source](https://www.youtube.com/watch?v=sMkeP2FQWbc)
- ⭐ Video — At what point would you stop reading the code?: make review acceptance criteria explicit in review/replay guidance before comparing automation levels; this is an opinion, not evidence that review can safely be removed. [Source](https://www.youtube.com/watch?v=cHVVb0yJSGc)
- ✅ Video — Blind Ranking AI threats with Huntress Cybersecurity Advisor: review installer/runner permission documentation against least privilege and third-party skill/MCP access. Treat the ranking as expert opinion, not measured prevalence. [Source](https://www.youtube.com/watch?v=jCH_ayAhzQs)
- ✅ X: author accounts of human attention limits and explicit workflow graphs support existing board transitions and replay measurements. No migration to Warp is established. [Source](https://x.com/Steve_Yegge/status/2127977854944288923); [Source](https://x.com/zachlloydtweets/status/2127823010287563127)
- ℹ X: enterprise auto-connect with Claude as trusted issuer is confirmed in connector documentation; no connector authorization server is maintained by Aide. [Source](https://x.com/ClaudeDevs/status/2127839008151736748); [Source](https://claude.com/docs/connectors/building/enterprise-managed-auth)
- ℹ MCP Events article discovered on X is dated November 30, outside this review period; no new CLI support inferred. [Source](https://aaif.io/blog/mcp-events-teaching-agents-to-react)
- ℹ OpenCode agent-name clarification is already covered in the matrix. Anthropic engineering-page changes affect acknowledgments only; agents.md changes counts only. No action.
- ℹ No new dated vendor workflow article in the fetched listings. Speculative model routing, Antigravity access claims, third-party performance/security rates and sponsor claims are not treated as verified changes to the four supported tools.
- ℹ All configured news sources, watched pages and YouTube channels were read. An additional attempted OpenAI partnership URL returned HTTP 404; the X Cyber announcement is retained as an announcement only, with no general-availability or installer change inferred. [Source](https://x.com/OpenAI/status/2127923202923860274)

Coverage: all 16 Sources addresses, all 28 watched/followed pages and all 14 YouTube channels fetched successfully. Seven watched pages changed; cosmetic changes are distinguished above. Fourteen videos listed; five selected, all five captions read. No selected video lacks captions. MyAI: 302 collected posts, 10 retained as evidence/discovery; the exact 24-hour interval and retained links are in the run report. Unavailable configured sources: none.

---

### 2026-12-01

Review period: November 30–December 1, 2026.

**Claude Code (Nov 30–Dec 1):**

| Date             | Version       | News                                                                                                                                                                                                                     | Source                                                                                                                                                                    |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nov 30           | 2.1.333       | Root REVIEW.md from the default branch for local code review; headless background lifecycle changes and keep_alive records; stricter multi-value --allowedTools/--tools; piped output, hook loops, MCP and memory fixes. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.333)                                                                                                 |
| Nov 30           | —             | Claude Security adds GitHub Actions PR scans, SARIF triage and attack surface analysis; Actions requires API/provider credentials, not subscription sign-in.                                                             | [Source](https://code.claude.com/docs/en/claude-security)                                                                                                                 |
| Nov 30           | —             | Projects beta expands to Team and Enterprise; owner controls, parallel threads and plan-dependent rollout.                                                                                                               | [Source](https://claude.com/resources/articles/claude-projects-beta-on-team-and-enterprise)                                                                               |
| Dec 1 (observed) | watched pages | Hooks guide specifies supported if argument matching; prompting guide clarifies progress updates, thinking limits and budget_tokens migration. No advice change in model-specific pages.                                 | [Source](https://code.claude.com/docs/en/hooks-guide); [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) |
| Nov 30–Dec 1     | —             | Blog/resources also lists restricted GovCloud cyber access (low relevance). Dated Anthropic news latest Nov 20; page header Dec 1 is not a new article date.                                                             | [Source](https://claude.com/blog/); [Source](https://claude.com/resources/articles); [Source](https://www.anthropic.com/news)                                             |

**GitHub Copilot CLI (Nov 30–Dec 1):**

| Date   | Version                 | News                                                                                                                                                      | Source                                                                                                                                                          |
| ------ | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dec 1  | 1.0.118-3 (pre-release) | Transcript folding, process-spawn control and fixes for headless output, hooks, settings, agents and MCP. Pre-release only; no action assessed.           | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.118-3)                                                                                         |
| Nov 30 | —                       | Independent complementary reviewers, deduplication and aggregation; quality, cost and latency trade-offs evaluated on ReviewBench and production traffic. | [Source](https://github.blog/ai-and-ml/github-copilot/more-agents-fewer-blind-spots-inside-github-copilot-code-review/)                                         |
| Nov 30 | —                       | Opus 4.8 (fast) removed across Copilot experiences; latest Opus suggested. JetBrains automation also announced; no CLI installer change established.      | [Source](https://github.blog/changelog/2026-11-30-claude-opus-4-8-fast-deprecated-on-november-30-2026/); [Source](https://github.blog/changelog/label/copilot/) |

**OpenAI Codex CLI (Nov 30–Dec 1):**

| Date                   | Version                           | News                                                                               | Source                                                                                           |
| ---------------------- | --------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Nov 30–Dec 1           | 0.174.0-alpha.10–12 (pre-release) | Alpha releases without substantive release notes. No stable release in the period. | [Source](https://github.com/openai/codex/releases)                                               |
| Nov 30–Dec 1 (checked) | —                                 | Changelog and developer blog latest Nov 24; no period item.                        | [Source](https://learn.chatgpt.com/docs/changelog); [Source](https://developers.openai.com/blog) |

**OpenCode (Nov 30–Dec 1):**

| Date                   | Version | News                                                                                                                            | Source                                                                                            |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Nov 30–Dec 1 (checked) | —       | No GitHub release since Nov 30; website highlights still cover existing Automations and related changes. No new period release. | [Source](https://github.com/anomalyco/opencode/releases); [Source](https://opencode.ai/changelog) |

**Cross-tool sources and YouTube (Nov 30–Dec 1):**

| Date                   | Version      | News                                                                                                                                                                                              | Source                                                                                                                                                                                                                                                                            |
| ---------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nov 30 (X)             | —            | Warp author compares Pi, Warp and Claude Code on identical internal tasks/model/skills; anecdotal internal benchmark, not a general ranking.                                                      | [Source](https://x.com/zachlloydtweets/status/2127520361696608681)                                                                                                                                                                                                                |
| Nov 30 (X discovery)   | —            | Project Vend follow-up (published Nov 27): delegation results change with evaluation duration; fixed script has privileged information. Compare duration, seeds and outcomes before generalizing. | [Source](https://aaif.io/blog/project-vend-ten-simulated-years-later)                                                                                                                                                                                                             |
| Nov 30                 | video        | Connector ambiguity and regression cases across models; proactive agents and useful silence; motion design references/storyboards/checks; founder problem validation; agentic coding commentary.  | [Source](https://www.youtube.com/watch?v=CPFzXqnxIfk); [Source](https://www.youtube.com/watch?v=cjiIvQqN5eI); [Source](https://www.youtube.com/watch?v=uoRNXp77Vwc); [Source](https://www.youtube.com/watch?v=K2IxihMHFZ8); [Source](https://www.youtube.com/watch?v=_9QsorrjN9k) |
| Dec 1 (observed)       | watched page | agents.md changed a repository count only; no instruction changed.                                                                                                                                | [Source](https://agents.md)                                                                                                                                                                                                                                                       |
| Nov 30–Dec 1 (checked) | —            | Cookbooks latest commit Nov 20; Fowler latest dated article Nov 11. Artificial Analysis text describes methodology but supplies no chart values; no ranking inferred.                             | [Source](https://github.com/anthropics/claude-cookbooks/commits/main/); [Source](https://github.com/anthropics/claude-cookbooks); [Source](https://martinfowler.com/tags/generative%20AI.html); [Source](https://artificialanalysis.ai/agents/coding-agents)                      |

**Relevance for aide:**

- ⚠️ Claude Code 2.1.333: verify headless lifecycle and keep_alive handling against runner output parsing. Current invocation uses no --allowedTools or --tools, so the stricter argument parsing is not an established runner bug. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.333)
- ⭐ Document local /code-review loading root REVIEW.md from the default branch in the matrix and reference; distinguish it from live working-tree instructions. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.333)
- ⭐ Clarify hook if filters in the reference: commands versus file paths versus search patterns, separate Edit/Write handlers, and best-effort matching rather than hard enforcement. [Source](https://code.claude.com/docs/en/hooks-guide)
- ⭐ Document optional Claude Security Actions integration and credential limits in the matrix/reference; evaluate it before adding any CI job or installer dependency. [Source](https://code.claude.com/docs/en/claude-security)
- ⭐ GitHub review article: Aide already uses independent plan reviewers. Evaluate complementary models and evidence-based aggregation on known review cases before changing review cost or reviewer counts. [Source](https://github.blog/ai-and-ml/github-copilot/more-agents-fewer-blind-spots-inside-github-copilot-code-review/)
- ⭐ Video — Scaling Enterprise AI: add connector-overlap and changed-model cases to evaluations of shared tools/skills; existing unit tests do not by themselves establish model routing quality. [Source](https://www.youtube.com/watch?v=CPFzXqnxIfk)
- ⭐ Video — Proactive Agent Engineering: add outcome-based checks for useful silence and missed actionable findings to scheduled-report evaluation; keep personal preferences separate from shared rules. [Source](https://www.youtube.com/watch?v=cjiIvQqN5eI)
- ✅ Video — Give Me 13 Minutes, I'll Make You Disgustingly Good at Motion Design: references, storyboard and staged visual checks fit existing planning; a reusable visual-work checklist may help specific visual tasks. No general Blender or GPU dependency is justified. [Source](https://www.youtube.com/watch?v=uoRNXp77Vwc)
- ✅ Video — Starting a company with Claude: challenge the premise, validate one feature and state what the first version leaves out. This agrees with exploration and scope rules. [Source](https://www.youtube.com/watch?v=K2IxihMHFZ8)
- ✅ Prompting guide: request an opening line and regular updates; effort is not a hard token ceiling; API max_tokens covers thinking plus response. Existing progress instructions agree. No direct API migration was identified in this review. [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- ✅ X internal benchmark and Project Vend support existing replay practice: identical inputs, measured costs, task outcomes and representative duration. Results do not establish a preferred tool for Aide. [Source](https://x.com/zachlloydtweets/status/2127520361696608681); [Source](https://aaif.io/blog/project-vend-ten-simulated-years-later)
- ℹ Projects availability and Copilot model retirement are period news; no currently configured retired model was identified. GovCloud, JetBrains and the Convex interview establish no change to Aide. [Source](https://claude.com/resources/articles/claude-projects-beta-on-team-and-enterprise); [Source](https://github.blog/changelog/2026-11-30-claude-opus-4-8-fast-deprecated-on-november-30-2026/); [Source](https://www.youtube.com/watch?v=_9QsorrjN9k)
- ℹ X claims about sabotage, subscription ratios, speculative models and bans are not treated as verified tool changes. Quoted/reposted objects containing only IDs provide no unseen original text. [Source](https://x.com/RealAstropulse/status/2127502557136523599)

Coverage: all 16 Sources addresses and all 14 YouTube channels fetched successfully; 10 videos listed, five selected and all five captions read. No chosen video lacks captions. All watched pages and followed model pages fetched; three changed (hooks, prompting and a count-only agents.md change). X: 304 collected posts, 11 retained as evidence/discovery, including one explicitly unverified claim; the exact interval is recorded in the run report. Unavailable news sources: none.

---

### 2026-11-30

Review period: 2026-11-29 to 2026-11-30. All configured sources and channels were fetched; one watched page changed acknowledgements only.

**Claude Code (review period):**

| Date              | Version      | News                                                                                                                                    | Source                                                                                                                                                                                      |
|-------------------|--------------|-----------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Nov 29–30         | —            | No new CLI release; blog/resources latest Nov 24 and dated Anthropic news latest Nov 20. The Nov 30 page header is not an article date. | [Source](https://github.com/anthropics/claude-code/releases); [Source](https://claude.com/blog/); [Source](https://claude.com/resources/articles); [Source](https://www.anthropic.com/news) |
| Nov 30 (observed) | watched page | Writing tools for agents changed author acknowledgements only; no advice changed.                                                       | [Source](https://www.anthropic.com/engineering/writing-tools-for-agents)                                                                                                                    |

**GitHub Copilot CLI (review period):**

| Date      | Version | News                                                                                               | Source                                                                                                                                                                    |
|-----------|---------|----------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Nov 29–30 | —       | No new release; changelog latest Nov 25. Blog listing fetched; no newly identified period article. | [Source](https://github.com/github/copilot-cli/releases); [Source](https://github.blog/changelog/label/copilot/); [Source](https://github.blog/ai-and-ml/github-copilot/) |

**OpenAI Codex CLI (review period):**

| Date      | Version | News                                                            | Source                                                                                                                                               |
|-----------|---------|-----------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| Nov 29–30 | —       | No new CLI release; changelog and developer blog latest Nov 24. | [Source](https://github.com/openai/codex/releases); [Source](https://learn.chatgpt.com/docs/changelog); [Source](https://developers.openai.com/blog) |

**OpenCode (review period):**

| Date             | Version | News                                                                                                                                                                                                         | Source                                                                                                                          |
|------------------|---------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------|
| Nov 29           | 2.4.3   | Markdown agent name frontmatter now sets agent ID; MCP skill version approvals; fixes for MCP OAuth/pooling, whole-line reads and opencode run using process.cwd() instead of PWD; Desktop Automations view. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.3); [Source](https://github.com/anomalyco/opencode/pull/67051) |
| Nov 30 (checked) | —       | Website changelog fetched; its undated highlights lag the GitHub release.                                                                                                                                    | [Source](https://opencode.ai/changelog)                                                                                         |

**Cross-tool sources (review period):**

| Date                 | Version | News                                                                                                                                                                                                     | Source                                                                                                                                                                                                                                                       |
|----------------------|---------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Nov 29 (X discovery) | —       | Agent risk assessment article: explain verification, impact, recovery and error detection before merging. Verified against the author's create-pr skill and Warp documentation.                          | [Source](https://x.com/BHolmesDev/status/2127067108588618169); [Source](https://www.warp.dev/merge-risk); [Source](https://github.com/bholmesdev/hubble.md/blob/main/.agents/skills/create-pr/SKILL.md)                                                      |
| Nov 29 (X discovery) | —       | EfficientSkill: compress a working skill while preserving measured accuracy, bound turns and move reusable code to utilities. Paper published Nov 15; encountered in this period, not a new release.     | [Source](https://x.com/sermakarevich/status/2127100350582648896); [Source](https://arxiv.org/abs/2611.19823)                                                                                                                                                 |
| Nov 29–30 (checked)  | —       | Cookbooks latest commit Nov 20; no period recipe changes. Fowler tag latest dated article Nov 11. Artificial Analysis describes agent/model comparisons but numeric charts are absent from fetched text. | [Source](https://github.com/anthropics/claude-cookbooks/commits/main/); [Source](https://github.com/anthropics/claude-cookbooks); [Source](https://martinfowler.com/tags/generative%20AI.html); [Source](https://artificialanalysis.ai/agents/coding-agents) |

**Relevance for aide:**

- ⭐ OpenCode 2.4.3: document the optional agent name override in the support matrix and reference, distinguishing agents from skills. Existing agent files with name can change ID. [Source](https://github.com/anomalyco/opencode/pull/67051)
- ⭐ Agent risk assessment: add explicit recovery steps and failure detection to change reviews; Aide already covers scope and tests, but these two concerns should be stated together before Merge. [Source](https://x.com/BHolmesDev/status/2127067108588618169); [Source](https://www.warp.dev/merge-risk)
- ⭐ EfficientSkill: evaluate shortened skills against the original on the same cases before accepting reductions. Relevant to core/skills and replay evaluations; benchmark results are not evidence that it will improve Aide. [Source](https://x.com/sermakarevich/status/2127100350582648896); [Source](https://arxiv.org/abs/2611.19823)
- ⭐ Video — Stop Agents From Leaking Your Secrets: deterministic hooks and secret scanning; a command-name block can be bypassed, and post-tool scanning does not erase a secret already in memory. Relevant to installed hooks and their adversarial tests. [Source](https://www.youtube.com/watch?v=HIVVDNNb_24)
- ⭐ Video — Don't Merge That: turn incidents into reusable review rules, evaluate against incident-causing and harmless changes, and match review effort to risk. Relevant to review instructions and replay cases. [Source](https://www.youtube.com/watch?v=qgA9xm4GuS4)
- ⭐ Video — Is Your Agent Any Good?: evaluate continuously, monitor changing connectors, and compare cheaper models on identical cases. Relevant to replay/model selection and scheduled-run monitoring. [Source](https://www.youtube.com/watch?v=y9dJET0EOvI)
- ✅ Video — Ontologies as Guardrails for Agents: validate both tool input shape and allowed domain actions. Aide already has a glossary and executable transition checks; use this as a review of those boundaries, not a reason to adopt a knowledge graph. [Source](https://www.youtube.com/watch?v=438fSpJ-FjE)
- ℹ Video — The True Cost of AI Coding: self-reported survey and personal experience about attention and parallel-agent overload; no specific software change established. [Source](https://www.youtube.com/watch?v=6zJIyE-Wy_8)
- ℹ X claims about model sabotage, quota ratios, reverse proxies and speculative models are not treated as verified changes. A fresh post about infrastructure effects points to a Feb 5 study, not period news; existing refusal handling already checks stop_reason. [Source](https://x.com/somi_ai/status/2127168706455502964); [Source](https://x.com/somi_ai/status/2127078065448837197); [Source](https://www.anthropic.com/research/infrastructure-noise)
- ℹ All 16 source addresses, 28 watched pages including discovered model pages, and 14 channels fetched successfully. One watched page changed acknowledgements only. No unavailable fetches or selected-caption gaps; Artificial Analysis numeric charts remain unavailable in fetched text. MyAI: 188 collected, 5 retained as source pointers, exact UTC interval 2026-11-29 04:30:52 to 2026-11-30 04:30:52.

### 2026-11-29

Review period: 2026-11-28 to 2026-11-29. All configured sources and channels were fetched; five watched pages changed.

**Claude Code (review period):**

| Date                | Version | News                                                                                                                                                   | Source                                                                                                                        |
|---------------------|---------|--------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| Nov 28–29           | —       | No new CLI release. Watched guidance clarifies that automatic worktree removal requires clean git status and no new commits; named sessions ask first. | [Source](https://code.claude.com/docs/en/best-practices)                                                                      |
| Nov 28–29 (checked) | —       | Blog/resources latest Nov 24; Anthropic newest dated news Nov 20. The Nov 29 header is not an article date.                                            | [Source](https://claude.com/blog/); [Source](https://claude.com/resources/articles); [Source](https://www.anthropic.com/news) |

**GitHub Copilot CLI (review period):**

| Date                | Version                 | News                                                                                             | Source                                                                                                          |
|---------------------|-------------------------|--------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------|
| Nov 28              | 1.0.118-2 (pre-release) | Prompt-history navigation fix after Ctrl+R; pre-release only, assessed when stable.              | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.118-2)                                         |
| Nov 28–29 (checked) | —                       | No new stable release or dated article; changelog and newest featured blog article dated Nov 25. | [Source](https://github.blog/changelog/label/copilot/); [Source](https://github.blog/ai-and-ml/github-copilot/) |

**OpenAI Codex CLI (review period):**

| Date                | Version | News                                                            | Source                                                                                                                                               |
|---------------------|---------|-----------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| Nov 28–29 (checked) | —       | No new CLI release. Changelog and developer blog latest Nov 24. | [Source](https://github.com/openai/codex/releases); [Source](https://learn.chatgpt.com/docs/changelog); [Source](https://developers.openai.com/blog) |

**OpenCode (review period):**

| Date                 | Version      | News                                                                                                                                                                                       | Source                                                                                            |
|----------------------|--------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| Nov 28–29 (observed) | watched docs | Skills and agent discovery now explicitly search ancestors to the filesystem root, not just the project root. Skill precedence follows the farthest ancestor toward the current directory. | [Source](https://opencode.ai/docs/skills); [Source](https://opencode.ai/docs/agents)              |
| Nov 28–29 (checked)  | —            | No new GitHub release. Website changelog has no new dated item established in this period.                                                                                                 | [Source](https://github.com/anomalyco/opencode/releases); [Source](https://opencode.ai/changelog) |

**Across tools (review period):**

| Date                | Version | News                                                                                                                                                                                       | Source                                                                                                                                                                                                                                                       |
|---------------------|---------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Nov 28–29 (checked) | —       | Cookbooks latest commit Nov 20; Fowler latest dated article Nov 12. Artificial Analysis still exposes harness comparisons, but numeric chart values are unavailable in fetched text.       | [Source](https://github.com/anthropics/claude-cookbooks/commits/main/); [Source](https://github.com/anthropics/claude-cookbooks); [Source](https://martinfowler.com/tags/generative%20AI.html); [Source](https://artificialanalysis.ai/agents/coding-agents) |
| Nov 28              | video   | Your LLM Judge Is Hallucinating Too: evaluate decisions against tool results with small evidence-based questions; run a second evaluator without affecting production decisions.           | [Source](https://www.youtube.com/watch?v=DQwcuXgAIA0)                                                                                                                                                                                                        |
| Nov 28              | video   | Everyone Is Porting Their Apps To Rust (Here’s How): record existing behavior and compare each rewritten part against it; the repository corroborates the method, not a universal speedup. | [Source](https://www.youtube.com/shorts/rvSaUQXTsrE); [Source](https://github.com/erkamyaman/rust-anything)                                                                                                                                                  |

**Relevance for aide:**

- ⭐ OpenCode skills and agent discovery: document ancestor search through the filesystem root and skill precedence in docs/AI_SUPPORT_MATRIX.md and the OpenCode notes in .claude/skills/ai-tools-reference/SKILL.md. Check against the installed CLI before treating the documentation correction as a new runtime change. Do not extend this claim to AGENTS.md discovery. [Skills](https://opencode.ai/docs/skills); [Agents](https://opencode.ai/docs/agents).
- ✅ Claude Code worktree guidance: record the clean-status/no-new-commits condition and named-session confirmation in the reference. Unattended -p --worktree cleanup remains the caller’s responsibility; no runner change is established. [Source](https://code.claude.com/docs/en/best-practices).
- ⭐ Your LLM Judge Is Hallucinating Too: strengthen review instructions with small questions answered from tool results and the actual diff, and measure disagreements before changing acceptance decisions. Relevant to core/scripts/lib/steps/ and reviewer prompts; no automatic adoption of Jev or its thresholds. [Video](https://www.youtube.com/watch?v=DQwcuXgAIA0).
- ✅ Everyone Is Porting Their Apps To Rust (Here’s How): add differential/characterization testing as an option for behavior-preserving rewrites in core/skills/tdd-coach/SKILL.md and core/rules/testing.md. It complements requirement-based tests; it does not justify a Rust rewrite or promise a 19x gain for Aide. [Video](https://www.youtube.com/shorts/rvSaUQXTsrE); [Repository](https://github.com/erkamyaman/rust-anything).
- ✅ Fresh X advice on enforcing critical rules in code, property tests, focused follow-up questions, evidence-based refactors, slow commands and independent evaluation is consistent with existing rules; no further change established. Original post links and individual assessments are in the run report.
- ℹ Other captioned videos: Workday’s Autocomplete for Actions describes experimental HR/finance decision models (not production); Convex’s short stresses engineering judgment about complexity; Code with Beto’s five-tool short describes a mobile app toolchain. Low relevance, no change required. [Workday](https://www.youtube.com/watch?v=5hhlNHRVxB4); [Convex](https://www.youtube.com/shorts/OLD_pzYT8w0); [Code with Beto](https://www.youtube.com/shorts/uFVQy_xIBYA).
- ℹ Five watched pages changed: best-practices and both OpenCode pages contain substantive clarifications; hooks-guide only changes an HTTP example, and agents.md only changes a repository count. The other 23 pages, including nine linked model guides, were unchanged.
- ℹ All 16 Sources addresses, 19 watched table pages plus nine linked guides, and 14 YouTube channels were fetched successfully. Seven videos listed, five selected and all five captioned; no unavailable source, failed channel or selected video without captions. Two unrelated mobile-app shorts were not selected.
- ℹ MyAI complete=true: 206 posts collected and read; six retained as relevant advice. Exact X interval: 2026-11-28T04:30:40+00:00 to 2026-11-29T04:30:40+00:00, not the entire review period. Quoted-post bodies and article data were not supplied; linked rumors, truncated reposts and unsupported release/performance claims were not treated as verified news.
- ℹ No new dated vendor article on coding-agent working methods was found in the period. Watched-document clarifications and captioned videos are assessed above.

### 2026-11-28

Review period: 2026-11-27 to 2026-11-28. All 16 source addresses, 19 watched table pages, nine linked model guides and 14 YouTube channels attempted.
Fresh MyAI and all YouTube channels were unavailable. Web fallback recovered blocked news pages; watched-page comparisons remain incomplete.

**Claude Code (review period):**

| Date      | Version | News                                                                                                                                                     | Source                                                       |
|-----------|---------|----------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 27–28 | —       | No new CLI release. Blog/resources latest Nov 24; Anthropic news latest dated article Nov 20. The Nov 28 page header is not an article publication date. | [Source](https://github.com/anthropics/claude-code/releases) |

**GitHub Copilot CLI (review period):**

| Date                | Version                              | News                                                                                                                                                                                                                | Source                                                                |
|---------------------|--------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------|
| Nov 27              | 1.0.117                              | Stable: custom sandbox CA certificates, explicit custom-agent tool exposure, scoped MCP approvals, approved extension launches in headless mode, worktree sandbox fixes and successful headless-save exit handling. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.117) |
| Nov 27–28           | 1.0.117-5; 1.0.118-0…2 (pre-release) | Pre-release builds only; changes are assessed when released as stable.                                                                                                                                              | [Source](https://github.com/github/copilot-cli/releases)              |
| Nov 27–28 (checked) | —                                    | Changelog and newest blog article dated Nov 25; no new dated article.                                                                                                                                               | [Source](https://github.blog/ai-and-ml/github-copilot/)               |

**OpenAI Codex CLI (review period):**

| Date                | Version                       | News                                                           | Source                                             |
|---------------------|-------------------------------|----------------------------------------------------------------|----------------------------------------------------|
| Nov 27              | 0.174.0-alpha.9 (pre-release) | Generic pre-release notes; no stable behavior inferred.        | [Source](https://github.com/openai/codex/releases) |
| Nov 27–28 (checked) | —                             | Changelog and developer blog latest Nov 24; no new dated item. | [Source](https://developers.openai.com/blog)       |

**OpenCode (review period):**

| Date                | Version | News                                                                                                    | Source                                                   |
|---------------------|---------|---------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| Nov 27–28 (checked) | —       | No new GitHub release since Nov 27. Website changelog has no new dated item established in this period. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (review period):**

| Date                | Version       | News                                                                                                                                                                      | Source                                                                                                             |
|---------------------|---------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| Nov 27–28 (checked) | —             | Cookbooks latest commit Nov 20; Fowler latest dated article Nov 12. Artificial Analysis harness comparisons remain present; chart values are unavailable in fetched text. | [Source](https://artificialanalysis.ai/agents/coding-agents)                                                       |
| Nov 28 (checked)    | watched pages | 13 pages unchanged. Direct fetches of six pages and nine linked model guides returned HTTP 403; web fallback read them, but cannot establish snapshot changes.            | [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) |

**Relevance for aide:**

- ⭐ Copilot 1.0.117 adds sandbox.userPolicy.network.extraCaCertificates in user or managed settings. Document the setting in the reference and matrix; do not install corporate certificates by default. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.117).
- ⭐ Copilot 1.0.117 adds explicit tool exposure for custom agents and enforces their tool lists even without a prompt. Update the custom-agent reference after checking the supported syntax; do not infer it from the release note. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.117).
- ⚠️ Copilot 1.0.117 limits MCP approvals to the server even when its name matches a built-in permission type. Document this boundary in the reference and verify any permission probes against the stable CLI. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.117).
- ⚠️ Copilot 1.0.117 keeps existing repository settings read-only in writable worktrees while restoring commits, branch creation and stashing. Update sandbox/worktree guidance and verify the runner’s actual settings before changing flags. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.117).
- ⚠️ Copilot 1.0.117 clarifies that -p starts extensions only with prior launch approval. Document this condition in headless guidance and verify it against the runner’s invocation; autopilot prompts do not make unattended approval possible. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.117).
- ✅ Copilot 1.0.117 returns exit code 0 when a temporary session-save failure recovers at final save, and reports an unavailable pinned model provider instead of silently switching. Useful for runner result handling; no local change established. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.117).
- ℹ No new dated vendor article on working with coding agents was found in the review period. Cookbooks and Fowler have no new dated item; no new guidance is inferred from undated pages. [Source](https://developers.openai.com/blog).
- ℹ Coverage gap: MyAI complete=false; fresh X API collection failed with Tunnel connection failed: 403 host is not on the allow list. Zero collected and zero retained; no posts assessed.
- ℹ Coverage gap: all 14 YouTube feeds returned HTTP 403 and every yt-dlp fallback failed with Tunnel connection failed: 403 host is not on the allow list. Zero videos listed, selected or captioned; this is unavailable coverage, not no news.
- ℹ All 16 source addresses were attempted. Six direct requests returned curl (22), HTTP 403; all six were read through the web tool (WebFetch fallback). All 19 watched table pages and nine linked model guides were attempted; 13 table pages were unchanged. Direct fetch/comparison failed with HTTP 403 for the six watched addresses below and all nine linked guides; web fallback reading cannot establish their snapshot changes.
- ℹ Watched-page direct fetch/comparison failed: HTTP 403; read through web fallback, changes unverified. [Source](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices).
- ℹ Watched-page direct fetch/comparison failed: HTTP 403; read through web fallback, changes unverified. [Source](https://code.claude.com/docs/en/best-practices).
- ℹ Watched-page direct fetch/comparison failed: HTTP 403; read through web fallback, changes unverified. [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).
- ℹ Watched-page direct fetch/comparison failed: HTTP 403; read through web fallback, changes unverified. [Source](https://code.claude.com/docs/en/hooks-guide).
- ℹ Watched-page direct fetch/comparison failed: HTTP 403; read through web fallback, changes unverified. [Source](https://agentskills.io/specification).
- ℹ Watched-page direct fetch/comparison failed: HTTP 403; read through web fallback, changes unverified. [Source](https://agents.md).


### 2026-11-27

Review period: 2026-11-26 to 2026-11-27. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Fresh MyAI failed with HTTP 503; no X posts assessed. Five selected videos had captions, all read and assessed.

**Claude Code (review period):**

| Date      | Version | News                                                                                                                                                                               | Source                                                       |
|-----------|---------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 26–27 | —       | No new release since the last review. Blog/resources latest Nov 24; Anthropic news latest dated article Nov 20. The page header date is not a publication date.                    | [Source](https://github.com/anthropics/claude-code/releases) |
| Nov 26    | video   | Chase AI release roundup: Code Mode is experimental; MCP skills are beta, Tasks/Elicitation GA, uploads forthcoming. Elicitation does not guarantee dangerous actions are stopped. | [Source](https://www.youtube.com/watch?v=3IYk1E0kQLI)        |

**GitHub Copilot CLI (review period):**

| Date                | Version                   | News                                                                                                                                                                      | Source                                                   |
|---------------------|---------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| Nov 26–27           | 1.0.117-2…5 (pre-release) | Pre-releases: MCP approval scoping and worktree fixes, extension launch approvals, custom sandbox CA certificates. No stable release; no action assessment before stable. | [Source](https://github.com/github/copilot-cli/releases) |
| Nov 26–27 (checked) | —                         | Changelog latest Nov 25; newest blog article publication metadata Nov 25, already reviewed. No new dated article.                                                         | [Source](https://github.blog/ai-and-ml/github-copilot/)  |

**OpenAI Codex CLI (review period):**

| Date                | Version           | News                                                                        | Source                                             |
|---------------------|-------------------|-----------------------------------------------------------------------------|----------------------------------------------------|
| Nov 26              | 0.174.0-alpha.7…8 | Pre-release builds with generic release notes; no stable behavior inferred. | [Source](https://github.com/openai/codex/releases) |
| Nov 26–27 (checked) | —                 | Changelog and developer blog latest Nov 24; no new dated item.              | [Source](https://developers.openai.com/blog)       |

**OpenCode (review period):**

| Date   | Version | News                                                                                                                                         | Source                                                              |
|--------|---------|----------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------|
| Nov 26 | 2.4.2   | Already assessed Nov 26: site-scoped web-fetch approvals, automation failures/timeouts and plan/plugin instructions. No duplicate follow-up. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.2) |

**Across tools (review period):**

| Date                | Version      | News                                                                                                                                                                                                                                   | Source                                                       |
|---------------------|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 26–27 (checked) | —            | Cookbooks latest commit Nov 20; Fowler latest dated article Nov 12. Artificial Analysis harness comparison is present, but chart values remain unavailable in fetched text; no ranking inferred.                                       | [Source](https://artificialanalysis.ai/agents/coding-agents) |
| Nov 27 (changed)    | watched page | agents.md repository counter changed 4835 → 4842 only; no changed advice.                                                                                                                                                              | [Source](https://agents.md)                                  |
| Nov 26              | video        | Execution Is Free. How Ambitious Are You? — Jason Liu, OpenAI: own shipped work and describe quality concretely; token volume is not ambition. Consistent with human review and acceptance criteria.                                   | [Source](https://www.youtube.com/watch?v=bFcob2p6u3A)        |
| Nov 26              | video        | Stop Building Software Factories — Justin McCarthy, Diffusion: explore uncertain needs; maintain existing promises with measured feedback loops. Claimed one-week setup and future performance improvements are personal expectations. | [Source](https://www.youtube.com/watch?v=1S4hx3wgvBE)        |
| Nov 26              | video        | Are We Ready? Security in a Headless World: identify the owner, constrain actions, observe and revoke access. Panel opinions are not product guarantees; legal speculation is not adopted.                                             | [Source](https://www.youtube.com/watch?v=gEiM4HBtPAU)        |
| Nov 26              | video        | Agent Governance Lives in the OS — Alexander Sklar and Roberth Karman, Microsoft: policy comes from outside the agent and must cover the agent process as well as spawned tools. MXC capabilities depend on backend and host.          | [Source](https://www.youtube.com/watch?v=QcRXgSNsgb4)        |

**Relevance for aide:**

- ✅ Jason Liu’s talk reinforces spec acceptance criteria and human review: make quality concrete and keep responsibility for shipped results with maintainers. [Source](https://www.youtube.com/watch?v=bFcob2p6u3A).
- ⭐ Diffusion’s talk touches exploration, analysis and recurring maintenance: keep uncertain product discovery in exploration; describe existing promises as measurable checks and use outcome/cost feedback before expanding automatic maintenance. Aide has exploration and TDD, but not this complete feedback contract. [Source](https://www.youtube.com/watch?v=1S4hx3wgvBE).
- ⭐ The headless-security panel touches runner permissions, cancellation and scheduled reports: establish whether stopping a run also revokes external authority, and record the owner and effective authority. Do not assume killing a process cancels remote MCP tasks. [Source](https://www.youtube.com/watch?v=gEiM4HBtPAU). [Source](https://code.claude.com/docs/en/security).
- ⭐ Microsoft’s talk touches the runner sandbox and support matrix: evaluate a host-controlled boundary around the agent process and descendants, not only shell tools. Aide already documents shell-only confinement and bypass modes; MXC is an option to assess, not a mandatory dependency or a proven integration. [Source](https://www.youtube.com/watch?v=QcRXgSNsgb4). [Source](https://learn.microsoft.com/en-us/windows/apps/develop/mxc/).
- ⚠️ Chase AI’s roundup is useful as a source of questions, not a universal MCP or CLI guarantee. Clarify capability rollout and headless elicitation in the matrix/reference; keep Code Mode opt-in. Official docs distinguish Skills beta, Tasks/Elicitation GA and forthcoming uploads, and Code Mode permissions still matter. Existing /ship notes already cover the board’s separate Merge behavior. [Source](https://www.youtube.com/watch?v=3IYk1E0kQLI). [Source](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more). [Source](https://code.claude.com/docs/en/code-mode).
- ℹ agents.md changed a repository counter only; all other 27 watched pages were unchanged. No changed best-practice advice. [Source](https://agents.md).
- ℹ Coverage gap: fresh MyAI returned HTTP Error 503: Service Unavailable; complete=false, zero collected and zero retained. No X posts assessed; no older digest substituted.
- ℹ All 16 source addresses and all 14 YouTube channels were read. Bart Slodyczka feed returned curl (56), HTTP 503; yt-dlp fallback succeeded with zero videos. All five selected videos yielded captions. Artificial Analysis chart values remain unavailable in plain fetched text.


### 2026-11-26

Review period: 2026-11-25 to 2026-11-26. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Three watched pages changed; only the hooks guide changed advice. 18 videos listed; five selected and all captions read.
Fresh MyAI failed with HTTP 503; no X posts assessed. The scheduled report contains full coverage and session follow-ups.

**Claude Code (review period):**

| Date                | Version      | News                                                                                                                                                                           | Source                                                                    |
|---------------------|--------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| Nov 25              | 2.1.332      | Already assessed Nov 25: MCP skills beta, PreSkillShellCommand and headless fixes. No duplicate release follow-up.                                                             | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.332) |
| Nov 26 (changed)    | watched page | Hooks guide now documents PreSkillShellCommand matchers Bash/PowerShell and support for the if filter.                                                                         | [Source](https://code.claude.com/docs/en/hooks-guide)                     |
| Nov 25–26 (checked) | —            | Blog/resources latest Nov 24; no new dated tool article. Anthropic news header date is not an article publication date. Building effective agents changed a related link only. | [Source](https://claude.com/resources/articles)                           |

**GitHub Copilot CLI (review period):**

| Date      | Version                  | News                                                                                                                                                                                                         | Source                                                                                                                |
|-----------|--------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| Nov 25    | 1.0.116                  | Stable: env applies to spawned processes; JSONC workspace MCP config; occurredAt subagent timestamps; usage grouped by agent name; plan approval no longer offers fleet; sandbox and MCP startup fixes.      | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.116)                                                 |
| Nov 25–26 | 1.0.116-2…5; 1.0.117-0…2 | Pre-releases only; no action assessment before stable.                                                                                                                                                       | [Source](https://github.com/github/copilot-cli/releases)                                                              |
| Nov 25    | article                  | Evidence-first modernization: preserve working behavior, choose least disruptive treatment, time-box feasibility, state regression protection and uncertainty, and keep architectural decisions with owners. | [Source](https://github.blog/ai-and-ml/github-copilot/how-to-choose-the-next-safe-step-in-application-modernization/) |
| Nov 25    | billing notice           | Unset paid-member code review billing defaults to organization Dec 30; explicit saved choice stays. Not a CLI runtime change.                                                                                | [Source](https://github.blog/changelog/2026-11-25-copilot-code-review-billing-will-default-to-the-organization/)      |

**OpenAI Codex CLI (review period):**

| Date                | Version           | News                                                                   | Source                                             |
|---------------------|-------------------|------------------------------------------------------------------------|----------------------------------------------------|
| Nov 25              | 0.174.0-alpha.5…6 | Pre-release builds with generic notes; no stable behavior inferred.    | [Source](https://github.com/openai/codex/releases) |
| Nov 25–26 (checked) | —                 | Desktop changelog and developer blog latest Nov 24; no new dated item. | [Source](https://developers.openai.com/blog)       |

**OpenCode (review period):**

| Date   | Version | News                                                                                                                                                                                                                          | Source                                                              |
|--------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------|
| Nov 26 | 2.4.2   | Web-fetch Always allow now site-scoped; old grants persist. Automations continue after failures and kill timed-out shell calls. Plan rules move to system prompt; plugin instructions update without rebuilding prompt cache. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.2) |

**Across tools (review period):**

| Date                | Version      | News                                                                                                                                                                                                                                                        | Source                                                       |
|---------------------|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 25–26 (checked) | —            | Cookbooks latest commit Nov 20; Fowler latest dated article Nov 12. Artificial Analysis comparison exists, but chart values remain unavailable in fetched text. No ranking inferred.                                                                        | [Source](https://artificialanalysis.ai/agents/coding-agents) |
| Nov 26 (changed)    | watched page | agents.md repository counters changed only; no changed advice.                                                                                                                                                                                              | [Source](https://agents.md)                                  |
| Nov 25              | video        | 1,000 Claude Agents Formalized Fermat's Last Theorem — Lance Martin, Anthropic: Formal verification, simple Git/database coordination and curated memory. Thousand-agent performance is a speaker report, not a general CLI guarantee.                      | [Source](https://www.youtube.com/watch?v=wrfbI5eyLAI)        |
| Nov 25              | video        | How 21 People Built a $100M+ Agent Company — Quinn Slack, Amp: Small monitored changes, shadow comparisons and agents proving results. Company revenue/efficiency claims are anecdotes.                                                                     | [Source](https://www.youtube.com/watch?v=Xyb1Bn_L2U4)        |
| Nov 25              | video        | I Built a Claude System That Makes Context Loss Impossible: Cited decision retrieval and short curated memory are useful. Context-loss impossibility, universal transcript deletion after 30 days and imminent local autodream are not verified guarantees. | [Source](https://www.youtube.com/watch?v=t6azkOJwx5M)        |
| Nov 25              | video        | Beyond Software Factories: How We'll Run Coding Agents in 2027: Prefer responsibilities by domain, a shared work queue and measured replay of simpler agent setups. Claimed cost savings are author-specific; multi-user results are simulated.             | [Source](https://www.youtube.com/watch?v=CmmrdJwji-Y)        |
| Nov 25              | video        | Paste this into Claude, Never Hit a Token Limit Again: Per-completed-task cost and host-controlled budgets are useful. Third-party mod estimates, savings and a promise to avoid token limits are not vendor guarantees.                                    | [Source](https://www.youtube.com/watch?v=pULHlDNvmd4)        |

**Relevance for aide:**

- ⭐ Hooks guide adds operational details beyond yesterday's release finding: PreSkillShellCommand matches the executing shell tool and supports if. Update matrix/reference hook tables; check older-version compatibility before installer use. [Source](https://code.claude.com/docs/en/hooks-guide). [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.332).
- ⭐ Copilot 1.0.116 makes the env setting apply to all spawned processes and accepts JSONC workspace MCP files. Update matrix/reference configuration and telemetry notes; check runner environment propagation and grouped subagent usage. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.116).
- ⭐ GitHub modernization guidance touches analysis, refactoring and testing skills: add bounded feasibility and explicit evidence strength when a legacy baseline cannot run. Existing TDD alone does not describe this decision fork. [Source](https://github.blog/ai-and-ml/github-copilot/how-to-choose-the-next-safe-step-in-application-modernization/).
- ⚠️ OpenCode 2.4.2 changes persistent web-fetch grants, automation failure/timeout behavior and plan/plugin instruction placement. Update matrix/reference; check plan restrictions still come from explicit permission config and keep scheduled actions disabled in managed runs. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.2).
- ℹ Copilot code-review billing notice is relevant only if the organization uses that hosted service. No change to the CLI installer or runner follows from the notice. [Source](https://github.blog/changelog/2026-11-25-copilot-code-review-billing-will-default-to-the-organization/).
- ✅ 1,000 Claude Agents Formalized Fermat's Last Theorem — Lance Martin, Anthropic: Formal verification, simple Git/database coordination and curated memory. Thousand-agent performance is a speaker report, not a general CLI guarantee. [Source](https://www.youtube.com/watch?v=wrfbI5eyLAI). [Source](https://platform.claude.com/docs/en/managed-agents/dreams).
- ⭐ How 21 People Built a $100M+ Agent Company — Quinn Slack, Amp: Small monitored changes, shadow comparisons and agents proving results. Company revenue/efficiency claims are anecdotes. [Source](https://www.youtube.com/watch?v=Xyb1Bn_L2U4). [Source](https://github.blog/ai-and-ml/github-copilot/how-to-choose-the-next-safe-step-in-application-modernization/).
- ⚠️ I Built a Claude System That Makes Context Loss Impossible: Cited decision retrieval and short curated memory are useful. Context-loss impossibility, universal transcript deletion after 30 days and imminent local autodream are not verified guarantees. [Source](https://www.youtube.com/watch?v=t6azkOJwx5M). [Source](https://code.claude.com/docs/en/memory).
- ⭐ Beyond Software Factories: How We'll Run Coding Agents in 2027: Prefer responsibilities by domain, a shared work queue and measured replay of simpler agent setups. Claimed cost savings are author-specific; multi-user results are simulated. [Source](https://www.youtube.com/watch?v=CmmrdJwji-Y). [Source](https://alignment.anthropic.com/2026/worse-together/).
- ⚠️ Paste this into Claude, Never Hit a Token Limit Again: Per-completed-task cost and host-controlled budgets are useful. Third-party mod estimates, savings and a promise to avoid token limits are not vendor guarantees. [Source](https://www.youtube.com/watch?v=pULHlDNvmd4). [Source](https://code.claude.com/docs/en/costs).
- ℹ Coverage gap: fresh MyAI fetch returned HTTP Error 503: Service Unavailable; complete=false; zero collected, zero retained. No posts assessed and no older digest substituted.
- ℹ Two guessed Dreams documentation paths returned HTTP success but only a documentation shell; their bodies were unassessable. Correct /managed-agents/dreams page was then fetched and read. No official source or channel failed. [Source](https://platform.claude.com/docs/en/managed-agents/dreams).

### 2026-11-25

Review period: 2026-11-24 to 2026-11-25. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Three watched pages changed; agents.md counters and one shortened sentence carry no changed advice.
22 videos listed; five selected, all five caption files read. No channel or caption fetch failed.
Fresh MyAI failed with HTTP 503; no posts assessed. Full coverage and session follow-ups are in the scheduled report.

**Claude Code (review period):**

| Date                | Version      | News                                                                                                                                                                                                                          | Source                                                                                                             |
|---------------------|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| Nov 25              | 2.1.332      | Skills over MCP beta; PreSkillShellCommand hook; headless foreground-fork completion, worktree instruction duplication, hook/MCP freezes and resume fixes. Cloud model aliases/defaults and relayed-message semantics change. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.332)                                          |
| Nov 24              | article      | Skills over MCP public beta; Tasks and Elicitation generally available with plan rollout limits; File Uploads coming soon. Host and server must support the extensions.                                                       | [Source](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more)                                     |
| Nov 25 (changed)    | watched page | Subagent worktree immediate-cleanup guarantee removed; automatic cleanup described as possible. Other change only shortens wording about instruction reliability.                                                             | [Source](https://code.claude.com/docs/en/best-practices)                                                           |
| Nov 25 (changed)    | watched page | Context-awareness claim narrowed to Sonnet 4.5 and Haiku 4.5; Sonnet 4.5 deprecated on Anthropic-operated platforms. Documentation correction, not proof of a runtime regression.                                             | [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) |
| Nov 24–25 (checked) | —            | Artifacts desktop-app announcement is low CLI relevance; article detail fetch at guessed slug returned 404. Anthropic news listing has no in-period item: featured Fable/Mythos item is Nov 9, despite the page header date.  | [Source](https://claude.com/resources/articles)                                                                    |

**GitHub Copilot CLI (review period):**

| Date                | Version                   | News                                                                                                                                                                                                                                                                                                                    | Source                                                                |
|---------------------|---------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------|
| Nov 24              | 1.0.115                   | Stable release: trusted repository settings in -p; empty --available-tools grants no tools; empty response exits 1; --continue -p resumes in current repo; .claude/CLAUDE.md discovery; managed hooks still run under disableAllHooks; AUTO_APPROVAL flag removed; MCP timeout ceiling and usage grouped by agent name. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115) |
| Nov 24–25           | 1.0.116-0…3 (pre-release) | MCP startup/auth summaries, env setting, model/context controls and fixes. Pre-release only; no action assessment until stable.                                                                                                                                                                                         | [Source](https://github.com/github/copilot-cli/releases)              |
| Nov 24–25 (checked) | —                         | Copilot changelog latest Nov 18; blog publication metadata checked, latest Nov 12; no in-period post.                                                                                                                                                                                                                   | [Source](https://github.blog/ai-and-ml/github-copilot/)               |

**OpenAI Codex CLI (review period):**

| Date      | Version                            | News                                                                                                                                                                                                                 | Source                                                                        |
|-----------|------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------|
| Nov 24    | 0.172.0                            | Already assessed Nov 24: lazy optional stdio MCP startup, per-tool approval reviewer, saved exec-resume permissions/roots/cwd; code_mode_host_grpc deprecated. No duplicate follow-up.                               | [Source](https://github.com/openai/codex/releases/tag/rust-v0.172.0)          |
| Nov 24–25 | 0.174.0-alpha.1…5; 0.173.0-alpha.5 | Pre-release builds with generic release text. No behavior inferred or follow-up.                                                                                                                                     | [Source](https://github.com/openai/codex/releases)                            |
| Nov 24    | article                            | Production monitoring: read-only evidence first, cite hypotheses, propose bounded reversible fixes, require a named human approver, verify recovery and rehearse past incidents before turning runbooks into skills. | [Source](https://developers.openai.com/blog/production-monitoring-with-codex) |

**OpenCode (review period):**

| Date      | Version | News                                                                                                              | Source                                                   |
|-----------|---------|-------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| Nov 24–25 | —       | No GitHub release since Nov 24; website still describes 2.4.1/2.4.0 and earlier features already assessed Nov 24. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (review period):**

| Date                | Version      | News                                                                                                                                                                                                                                                                          | Source                                                                 |
|---------------------|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------|
| Nov 24–25 (checked) | —            | Cookbooks latest commit Nov 20; no in-period recipe. Fowler latest listed article Nov 12. Artificial Analysis harness comparison remains visible, chart numbers unavailable; no new ranking inferred.                                                                         | [Source](https://github.com/anthropics/claude-cookbooks/commits/main/) |
| Nov 25 (changed)    | watched page | agents.md changed repository counters only; no advice changed.                                                                                                                                                                                                                | [Source](https://agents.md)                                            |
| Nov 24–25           | video        | How to Ship Millions of Lines of Agent-Written Code — Jarred Sumner, Anthropic: Preserve pre-existing test oracles, compare independent implementations, fuzz and remeasure; claimed Bun performance and agent counts are speaker reports, not a shipped CLI release.         | [Source](https://www.youtube.com/watch?v=TvsF67C2F54)                  |
| Nov 24–25           | video        | Software Factories: Escape from Trash Mountain — Steve Yegge, Gas Town: Prune accumulated contradictory instructions and track cost, stalled work and human review capacity. Account, throughput and model-welfare claims are anecdotes.                                      | [Source](https://www.youtube.com/watch?v=SRhXgeNluIk)                  |
| Nov 24–25           | video        | The BIGGEST MCP Upgrade In 2 Years Just Dropped: Useful MCP demo, but MCP 2.0 is informal, Skills is beta and File Uploads is upcoming. Elicitation support does not guarantee every destructive action is confirmed.                                                         | [Source](https://www.youtube.com/watch?v=jVTyW6gosOE)                  |
| Nov 24–25           | video        | Lessons from building agents on the Claude Platform: Managed Agents separates orchestration from replaceable sandboxes; checkpoint state, budget delegated work and consolidate memory. Managed Agents/Flows beta and dreaming research preview are not local CLI guarantees. | [Source](https://www.youtube.com/watch?v=8Aoq6mJeAXI)                  |
| Nov 24–25           | video        | How Contexts Fail (and How to Fix Them) - Drew Breunig, cmpnd.ai: Load relevant context/tools, isolate work, preserve handoff state and test fresh-context recovery from fixation. The suggested 200K threshold is speaker advice, not a universal model limit.               | [Source](https://www.youtube.com/watch?v=btuLWMpzwtI)                  |

**Relevance for aide:**

- ⭐ Claude Code adds MCP-served skills and a hook for inline skill shell commands. Update docs/AI_SUPPORT_MATRIX.md and .claude/skills/ai-tools-reference/SKILL.md for server:skill discovery, beta availability and PreSkillShellCommand. Check installer compatibility before adding that hook: 2.1.331 and older show a startup dialog. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.332).
- ⚠️ Claude Code changes cloud model selection and relayed headless input behavior. Update the reference cloud-model aliases and Foundry default, VERTEX_REGION_CLAUDE_5_5_SONNET and auto-mode conditions. Inspect runner/SDK relayed input and mark synthetic messages where applicable; verify foreground fork completion handling. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.332).
- ⭐ Skills over MCP keeps server workflows beside tools; Tasks and Elicitation have explicit availability limits. Document MCP skill origin/approval, Tasks support and plan rollout in the matrix/reference. Keep File Uploads marked upcoming; do not infer universal client support or automatic safety from the extension. [Source](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more). [Source](https://modelcontextprotocol.io/extensions/skills/overview). [Source](https://modelcontextprotocol.io/extensions/tasks/overview).
- ⚠️ Watched worktree guidance removes an immediate cleanup guarantee. Check the runner cleanup paths and reference wording: own headless worktree cleanup explicitly; do not rely on subagent exit or cleanupPeriodDays as a guarantee. [Source](https://code.claude.com/docs/en/best-practices).
- ⚠️ Watched prompting guidance corrects the model context-awareness list. Check shared prompting/context instructions and the reference for assumptions that recent Sonnet models know their remaining token budget. Use host context signals; record the documented model limitation without claiming a runtime change. [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).
- ⭐ Copilot stable 1.0.115 changes instruction discovery, permissions and telemetry details. Update matrix/reference for .claude/CLAUDE.md discovery, managed-hook exemption from disableAllHooks, removed AUTO_APPROVAL flag, MCP timeout ceiling (10 times timeout), and usage per configured agent name with invocationCount. Check installer settings against these rules. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115).
- ⚠️ Copilot stable headless behavior changes require runner checks. Add focused runner adapter regression cases for --available-tools empty, completely empty model response exiting 1, repository-scoped --continue -p, trusted repository settings and stderr MCP warnings. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115).
- ⭐ OpenAI recommends rehearsed incident investigations with evidence and bounded human-approved remediation. Extend incident investigation guidance in core skills and runner documentation with read-only service access, evidence links, rollback, named approval and recovery criteria. Rehearse past incidents before packaging a reusable skill; current development checks alone do not define this incident workflow. [Source](https://developers.openai.com/blog/production-monitoring-with-codex).
- ⭐ How to Ship Millions of Lines of Agent-Written Code — Jarred Sumner, Anthropic: Preserve pre-existing test oracles, compare independent implementations, fuzz and remeasure; claimed Bun performance and agent counts are speaker reports, not a shipped CLI release. Strengthen core testing/refactor guidance with preservation of independent existing tests and differential/fuzz verification for rewrites. Existing red/green checks catch regressions but do not define an independent oracle; evaluate on a representative change. [Source](https://www.youtube.com/watch?v=TvsF67C2F54).
- ✅ Software Factories: Escape from Trash Mountain — Steve Yegge, Gas Town: Prune accumulated contradictory instructions and track cost, stalled work and human review capacity. Account, throughput and model-welfare claims are anecdotes. Review shared instruction maintenance and dashboard cost/stall reporting against the talk. Keep the existing rule that living docs describe current behavior; add a focused rehearsal for contradictory accumulated instructions rather than adopt the speaker’s account setup. [Source](https://www.youtube.com/watch?v=SRhXgeNluIk).
- ⚠️ The BIGGEST MCP Upgrade In 2 Years Just Dropped: Useful MCP demo, but MCP 2.0 is informal, Skills is beta and File Uploads is upcoming. Elicitation support does not guarantee every destructive action is confirmed. Update MCP matrix/reference using the vendor/spec status, and review overlapping local MCP skills before removing anything. Keep host approval and headless failure handling explicit; do not adopt the video’s 2.1.331 minimum as verified when 2.1.332 notes introduce the feature. [Source](https://www.youtube.com/watch?v=jVTyW6gosOE). [Source](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more).
- ✅ Lessons from building agents on the Claude Platform: Managed Agents separates orchestration from replaceable sandboxes; checkpoint state, budget delegated work and consolidate memory. Managed Agents/Flows beta and dreaming research preview are not local CLI guarantees. Use the runner restart/recovery tests to check durable progress independent of process/sandbox lifetime; assess cost-aware delegation and evidence-linked memory maintenance in workflow guidance. Compare with existing recovery behavior before introducing a platform dependency. [Source](https://www.youtube.com/watch?v=8Aoq6mJeAXI).
- ⭐ How Contexts Fail (and How to Fix Them) - Drew Breunig, cmpnd.ai: Load relevant context/tools, isolate work, preserve handoff state and test fresh-context recovery from fixation. The suggested 200K threshold is speaker advice, not a universal model limit. Extend context/handoff guidance and skill evaluation cases with irrelevant tools, conflicting memory and stalled reasoning; compare continuation, compaction and a fresh session from persisted state. Existing concise-doc rules alone do not exercise these failure cases. [Source](https://www.youtube.com/watch?v=btuLWMpzwtI).
- ℹ Coverage gap: X/MyAI unavailable: HTTP Error 503: Service Unavailable; complete=false; zero collected and zero retained. No posts assessed and no older digest substituted.
- ℹ Coverage gap: Additional artifacts article detail URL returned curl (56), HTTP 404; listing was read. Low CLI relevance based on listing only; article body not assessed.

### 2026-11-24

Review period: 2026-11-23 to 2026-11-24. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Fresh MyAI failed: HTTP Error 503: Service Unavailable; complete=false, zero posts collected or retained.
15 videos listed; five selected, all five caption files read. No channel or caption fetch failed.
Two watched pages changed; the hooks clarification is relevant, the prompting example changes a model identifier only.

**Claude Code (review period):**

| Date             | Version       | News                                                                                                                                                                                                                                                  | Source                                                                                     |
|------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|
| Nov 23           | v2.1.331      | Code Mode reaches additional cloud providers; optionalDependencies in plugin manifests; MCP hangs, headless push status, Stop transcript availability and compaction fixes. Managed marketplace auto-update default announced for on or after Nov 30. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.331)                  |
| Nov 23           | article       | Enterprise security guide: bound agent authority outside the model, scope credentials and network access, review skills and plugins as dependencies.                                                                                                  | [Source](https://claude.com/resources/articles/enterprise-guide-to-securing-coding-agents) |
| Nov 23           | beta          | Claude Ship combines Code Review, PR Steward and policy-based Approvals; /ship rolls out. Team/Enterprise on GitHub, token billing and data-handling eligibility limits.                                                                              | [Source](https://claude.com/resources/articles/introducing-claude-ship)                    |
| Nov 24 (changed) | watched pages | Hooks guide clarifies PermissionRequest in headless runs without a permission host; not a newly announced hook feature. Prompting example changes older model identifier only.                                                                        | [Source](https://code.claude.com/docs/en/hooks-guide)                                      |

**GitHub Copilot CLI (review period):**

| Date                | Version                  | News                                                                                                                                       | Source                                                                  |
|---------------------|--------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| Nov 23              | v1.0.115-8 (pre-release) | Usage grouped by subagent name, assisted permission retries and reused approvals, sandboxed Git/worktree fixes. Assessed only when stable. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-8) |
| Nov 23–24 (checked) | —                        | No in-period changelog article (latest Nov 18); displayed blog publication metadata checked, newest Nov 12.                                | [Source](https://github.blog/ai-and-ml/github-copilot/)                 |

**OpenAI Codex CLI (review period):**

| Date      | Version                                                | News                                                                                                                                                                                                           | Source                                                                                                   |
|-----------|--------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|
| Nov 24    | 0.172.0                                                | Optional stdio MCP servers with cached tools start lazily by default; per-app-tool approval reviewer; exec resume restores saved sandbox permissions, cwd and workspace roots; code_mode_host_grpc deprecated. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.172.0)                                     |
| Nov 23–24 | 0.174.0-alpha.1; 0.172.0-alpha.2.1; 0.171.0-alpha.13.2 | Pre-releases with generic release text; no detailed behavior inferred.                                                                                                                                         | [Source](https://github.com/openai/codex/releases)                                                       |
| Nov 23    | article                                                | Security reviews need system-specific threat models, explicit scope and thresholds, inspectable findings and integration into development.                                                                     | [Source](https://developers.openai.com/blog/building-security-review-into-your-sdlc-with-codex-security) |

**OpenCode (review period):**

| Date   | Version | News                                                                                                                                                                                                                                                | Source                                                              |
|--------|---------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------|
| Nov 23 | v2.4.0  | Automations and desktop browser; Copilot token variable changes; MCP newest protocol probing; tracked plugins auto-update; SDK model/provider endpoints may be partial during async plugin loading. Image tool and Code Mode session paths renamed. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.0) |
| Nov 23 | v2.4.1  | Config-only provider models appear without login; macOS 12 message persistence, keep.tokens and cache-cost fixes. Experimental model speeds and plugin automation APIs.                                                                             | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.1) |

**Across tools (review period):**

| Date                | Version   | News                                                                                                                                                                                                                                           | Source                                                                 |
|---------------------|-----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------|
| Nov 23              | video     | Dex Horthy: plan according to rework risk, preserve code understanding, use executable quality checks and give agents ways to test; benchmark numbers are speaker claims, not an Aide model ranking.                                           | [Source](https://www.youtube.com/watch?v=-NFMsM2y0Vk)                  |
| Nov 23              | video     | Ray Amjad: separate setup, driver and checker; test verification against seeded bugs and clean changes; add diff-triggered incident checks. His large unit-test deletion is not adopted.                                                       | [Source](https://www.youtube.com/watch?v=DNwMbJf5SAI)                  |
| Nov 23              | video     | Code with Beto: inspect the plan, provide concrete framework/example context, and test on the real device. Demo revenue and model quality claims do not establish general results.                                                             | [Source](https://www.youtube.com/watch?v=PxSxgxW9Lvo)                  |
| Nov 23              | video     | OpenAI Linux research: reproduce findings, challenge candidate patches, check fresh upstream state and retain human review. 948 counts distinct patches/LPEs in vendor research, not all candidate findings or accepted upstream fixes.        | [Source](https://www.youtube.com/watch?v=MpsO8Ds8uyo)                  |
| Nov 23              | video     | Claude monthly recap covers previously announced models, desktop and consumer features; no new CLI configuration established.                                                                                                                  | [Source](https://www.youtube.com/watch?v=EuOg5f_Egns)                  |
| Nov 24 (checked)    | benchmark | Artificial Analysis now exposes harness-comparison sections for GPT-6 Luna and GLM-5.3-Flash instead of Coming soon. Numeric chart values unavailable in fetched text; no ranking inferred.                                                    | [Source](https://artificialanalysis.ai/agents/coding-agents)           |
| Nov 23–24 (checked) | —         | Fowler latest listed date Nov 12; Cookbooks latest commit Nov 20. No in-period recipe. Anthropic featured model announcement is Nov 9, not the listing page date. Enterprise ZDR beta and KPMG interview have low relevance to installed CLIs. | [Source](https://github.com/anthropics/claude-cookbooks/commits/main/) |

**Relevance for aide:**

- ⭐ Security guide: review the runner credential, egress and extension boundaries against explicit controls; prose instructions alone do not enforce isolation. [Source](https://claude.com/resources/articles/enterprise-guide-to-securing-coding-agents).
- ⭐ Codex security article: add explicit threat-model context, security-review triggers and scope/exclusion reporting to the analysis and review instructions. [Source](https://developers.openai.com/blog/building-security-review-into-your-sdlc-with-codex-security).
- ⭐ Claude Ship: document /ship, policy-based approval, availability and billing in the support matrix and reference; assess overlap with Merge without changing its required checks. [Source](https://claude.com/resources/articles/introducing-claude-ship).
- ⭐ Claude 2.1.331: document optional plugin dependencies, trace token semantics and response-compression escape hatch; record the announced managed-marketplace update default. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.331).
- ⚠️ Hooks clarification: verify and document PermissionRequest behavior for -p with no permission host, outside dontAsk; do not infer a runtime change from wording alone. [Source](https://code.claude.com/docs/en/hooks-guide).
- ⭐ Codex 0.172.0: update the reference for lazy MCP startup, per-tool approval reviewers and deprecated code_mode_host_grpc; verify saved permissions on runner resume. [Source](https://github.com/openai/codex/releases/tag/rust-v0.172.0).
- ⚠️ OpenCode 2.4.0: document COPILOT_GITHUB_TOKEN replacing GITHUB_TOKEN, MCP protocol fallback, tracked-plugin updates and asynchronous SDK readiness; check integrations before relying on old names. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.0).
- ⭐ OpenCode 2.4.1 contradicts the matrix claim that every provider needs login: config-only providers such as Ollama can supply models without /connect. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.1).
- ⭐ Horthy video: strengthen mechanical quality checks for agent-created complexity and tie planning effort to cost of later changes; existing size limits cover only part of this. [Source](https://www.youtube.com/watch?v=-NFMsM2y0Vk).
- ⭐ Amjad video: evaluate the verification instructions using seeded faults and clean controls, and retain incident-based checks only for matching changes. Keep unit tests and required Merge checks. [Source](https://www.youtube.com/watch?v=DNwMbJf5SAI).
- ✅ Beto video: concrete examples, plan review and testing in the target environment agree with existing analysis and verification practice; no paid MCP installation follows. [Source](https://www.youtube.com/watch?v=PxSxgxW9Lvo).
- ✅ OpenAI video: dynamic reproduction, adversarial patch review, current-code checks and human review bear on security-related review work; the linked Nov 4 research supports the method, not a new CLI release. [Source](https://www.youtube.com/watch?v=MpsO8Ds8uyo).
- ✅ Artificial Analysis harness comparison is now present. Use it as external context for replay; numeric scores and dates of the comparison were not established. [Source](https://artificialanalysis.ai/agents/coding-agents).
- ℹ Claude recap repeats earlier announcements; no new CLI action. [Source](https://www.youtube.com/watch?v=EuOg5f_Egns).
- ℹ MyAI unavailable: HTTP Error 503: Service Unavailable; complete=false, zero posts collected or retained. No posts read. [Source](https://api.fxtwitter.com/2/search).

---

### 2026-11-23

Review period: 2026-11-22 to 2026-11-23. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Fresh X failed with HTTP Error 503: Service Unavailable; complete=false, zero posts collected or retained.
Six videos listed; three selected and all three caption files read. No channel or caption fetch failed.
One watched page changed: a repository counter only, with no changed recommendation.

**Claude Code (review period):**

| Date      | Version | News                                                                                                                                                                        | Source                                   |
|-----------|---------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------|
| Nov 22–23 | —       | No release since Nov 22. Blog and articles latest Nov 17; news listing latest Nov 20. The Nov 23 page date is not the publication date of its featured model announcements. | [Source](https://www.anthropic.com/news) |

**GitHub Copilot CLI (review period):**

| Date                | Version                  | News                                                                                                    | Source                                                                  |
|---------------------|--------------------------|---------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| Nov 22              | v1.0.115-7 (pre-release) | Fixes --ui-server attachment to resumed sessions and npm startup cancellation leaving the CLI running.  | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-7) |
| Nov 22–23 (checked) | —                        | No in-period changelog article. Publication metadata of displayed blog articles checked: newest Nov 12. | [Source](https://github.blog/ai-and-ml/github-copilot/)                 |

**OpenAI Codex CLI (review period):**

| Date      | Version | News                                                                                             | Source                                             |
|-----------|---------|--------------------------------------------------------------------------------------------------|----------------------------------------------------|
| Nov 22–23 | —       | No release since Nov 22. Learn changelog and developer blog latest Nov 20; no in-period article. | [Source](https://learn.chatgpt.com/docs/changelog) |

**OpenCode (review period):**

| Date      | Version | News                                                                                                           | Source                                  |
|-----------|---------|----------------------------------------------------------------------------------------------------------------|-----------------------------------------|
| Nov 22–23 | —       | No release since Nov 22. Public changelog still leads with the previously reviewed GPT-6.2 prompt-caching fix. | [Source](https://opencode.ai/changelog) |

**Across tools (review period):**

| Date                | Version      | News                                                                                                                                                                                                                                              | Source                                                       |
|---------------------|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 22              | video        | Armin Ronacher: prioritize maintainability and human understanding; give a concise explanation before verification; durable agents should suspend and resume. Personal session statistics are not a general benchmark.                            | [Source](https://www.youtube.com/watch?v=JNexz3Tbiu8)        |
| Nov 22              | video        | Aditi Mewada: coordinate competing actions with deterministic conflict checks, base versions and leases; escalate equal-priority conflicts. Personal presentation, not an Apple policy. Survey percentages not independently verified or adopted. | [Source](https://www.youtube.com/watch?v=xDnheQC5GIg)        |
| Nov 22              | video        | Dmitry Petrov: reuse results with dependencies and schema, then check freshness and request semantics. S3 demo timings and private benchmark error rates are not verified general claims.                                                         | [Source](https://www.youtube.com/watch?v=0o93aKBvuYQ)        |
| Nov 23 (changed)    | watched page | agents.md changes only an Airflow repository counter, 4827 to 4828. No changed recommendation.                                                                                                                                                    | [Source](https://agents.md)                                  |
| Nov 22–23 (checked) | —            | Artificial Analysis harness comparison remains Coming soon; chart values unavailable in fetched HTML. Fowler latest listed article Nov 12; Cookbooks latest commit Nov 20, no in-period recipe change.                                            | [Source](https://artificialanalysis.ai/agents/coding-agents) |

**Relevance for aide:**

- ⭐ Ronacher: add an explanation of the chosen solution, trade-offs and remaining checks before VERIFY in core/scripts/lib/steps/aide-implement/SKILL.md. It currently reports GREEN briefly and gives its full summary after VERIFY. Keep existing test requirements. [Source](https://www.youtube.com/watch?v=JNexz3Tbiu8).
- ✅ Mewada: deterministic coordination and fresh state bear on the runner and dashboard checkout locks and Merge. Existing shared locks and merge catch-up already implement the central principle; no new locking defect established. [Source](https://www.youtube.com/watch?v=xDnheQC5GIg).
- ✅ Petrov: provenance and freshness checks bear on reused analysis and replay results. Existing instructions to inspect real code and fetch fresh git state agree with the principle; no S3 integration or model ranking follows from this talk. [Source](https://www.youtube.com/watch?v=0o93aKBvuYQ).
- ℹ X MyAI unavailable: HTTP Error 503: Service Unavailable; complete=false. No posts read; zero collected and retained. [Source](https://api.fxtwitter.com/2/search).

---

### 2026-11-22

Review period: 2026-11-21 to 2026-11-22. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Fresh X failed: HTTP Error 503: Service Unavailable; complete=false, zero posts collected or retained.
Six videos listed; four selected and all four caption files read (local AI talk searched by topic). No channel or caption fetch failed.
Four watched pages changed; all differences are wording, feedback footers or repository counters.

**Claude Code (review period):**

| Date             | Version       | News                                                                                                                                                                                                | Source                                                       |
|------------------|---------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 21–22        | —             | No release since Nov 21; blog/articles latest Nov 17, news latest Nov 20. Featured model announcements are older articles, not new releases.                                                        | [Source](https://github.com/anthropics/claude-code/releases) |
| Nov 22 (changed) | watched pages | Best-practices and hooks-guide drop feedback footers; prompting guidance changes examples to list. No changed recommendation.                                                                       | [Source](https://code.claude.com/docs/en/best-practices)     |
| Nov 21           | video         | Ben AI: define outcomes and feedback, reduce review burden, keep decisions visible and periodically remove obsolete setup. Research supports associations, not proof that these tips cause success. | [Source](https://www.youtube.com/watch?v=81Jg17dQz1A)        |

**GitHub Copilot CLI (review period):**

| Date             | Version                  | News                                                                                                                           | Source                                                                  |
|------------------|--------------------------|--------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| Nov 21           | v1.0.115-6 (pre-release) | Fixes Unix shell cancellation leaving children in the process group, required-plugin retry and unsigned-in /delegate feedback. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-6) |
| Nov 21           | v1.0.115-5 (pre-release) | Reduces disk use and speeds resume for long local sessions; fixes queued Fusion routing acknowledgement.                       | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-5) |
| Nov 21           | v1.0.115-4 (pre-release) | Previously reviewed: ACP forms, plugin-start race and Windows child-process cleanup.                                           | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-4) |
| Nov 22 (checked) | —                        | No in-period changelog article. Displayed blog article publication metadata checked; newest dated Nov 12.                      | [Source](https://github.blog/ai-and-ml/github-copilot/)                 |

**OpenAI Codex CLI (review period):**

| Date             | Version         | News                                                                                                           | Source                                                                       |
|------------------|-----------------|----------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------|
| Nov 21           | 0.173.0-alpha.4 | Previously reviewed alpha tag has generic release text only; no detailed change can be inferred.               | [Source](https://github.com/openai/codex/releases/tag/rust-v0.173.0-alpha.4) |
| Nov 22 (checked) | —               | Learn changelog latest CLI release Nov 20 (0.171.0); developer blog latest Nov 20. No in-period article found. | [Source](https://learn.chatgpt.com/docs/changelog)                           |

**OpenCode (review period):**

| Date      | Version | News                                                                                                           | Source                                                   |
|-----------|---------|----------------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| Nov 21–22 | —       | No release since Nov 21; public changelog still leads with the previously reviewed GPT-6.2 prompt-caching fix. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (review period):**

| Date             | Version                | News                                                                                                                                                                                          | Source                                                                 |
|------------------|------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------|
| Nov 21           | video (topic excerpts) | Local AI talk: compare complete tool setups, provide current search and use real task traces for evaluation. Hardware and savings claims were not independently validated.                    | [Source](https://www.youtube.com/watch?v=GKSQYbELDzw)                  |
| Nov 21           | video                  | Code with Beto: humans still need to understand important code they must maintain. Historical timeline and third-party statistics are not adopted as verified facts.                          | [Source](https://www.youtube.com/shorts/zstnTLvsRt8)                   |
| Nov 21           | video                  | Chase AI comparison re-read: consider quality, cost and elapsed time together; different tools and unexplained long runs prevent a general model ranking. Already covered Nov 21.             | [Source](https://www.youtube.com/watch?v=ycF6TVRgawE)                  |
| Nov 22 (changed) | watched page           | agents.md changes repository counters only; 24 of 28 watched pages unchanged.                                                                                                                 | [Source](https://agents.md)                                            |
| Nov 22 (checked) | —                      | Cookbooks latest commit Nov 20: no in-period recipe change. Fowler latest dated Nov 12. Artificial Analysis harness comparison still coming soon; chart values not available in fetched text. | [Source](https://github.com/anthropics/claude-cookbooks/commits/main/) |

**Relevance for aide:**

- ⭐ Ben AI video: extend repository maintenance guidance with a read-only review of obsolete or duplicated rules and skills, followed by measured trials before removing anything. Current maintenance guidance covers adding and updating; it has no periodic setup audit. This concerns .claude/skills/aide-repo-maintenance/SKILL.md and the rule/skill sources, not a new CLI capability. [Source](https://www.youtube.com/watch?v=81Jg17dQz1A)
- ⚠️ Copilot 1.0.115-6 changes cancellation of shell descendants on Unix. Verify when the fix reaches the installed stable CLI, then document its scope in ai-tools-reference; do not remove runner process-group cleanup on the strength of a pre-release note. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-6)
- ✅ Local AI video: search/tool availability and task traces matter when evaluating agents. Relevant to scripts/replay_specs and docs/REPLAY.md, which already measure actual archived tasks, time, tokens and cost. Only the search/evaluation excerpts were read; no model or hardware ranking is endorsed. [Source](https://www.youtube.com/watch?v=GKSQYbELDzw)
- ✅ Code with Beto video: human understanding of important code remains necessary. Relevant to the existing diff review and delivery guidance; no claim that passing automated tests removes human accountability. [Source](https://www.youtube.com/shorts/zstnTLvsRt8)
- ✅ Chase AI video: retain quality, cost and runtime in comparisons and distinguish model from tool setup. Relevant to replay; already assessed in the previous review, and no default-model change is justified. [Source](https://www.youtube.com/watch?v=ycF6TVRgawE)
- ℹ Watched-page differences are wording, feedback footers and repository counters only. All four diffs were read in full; no instruction, setting or limit changed. [Source](https://code.claude.com/docs/en/best-practices) [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) [Source](https://code.claude.com/docs/en/hooks-guide) [Source](https://agents.md)
- ℹ Primary-source check for Ben AI: the expertise study uses transcript-based classifiers and reports 15% verified success for novice sessions versus 28–33% for intermediate and above; it does not observe real-world outcomes directly. The employment study supports the review/idle-time and decision-visibility observations. These are older studies linked by a new video, not new releases. [Source](https://www.anthropic.com/research/claude-code-expertise) [Source](https://www.anthropic.com/research/employment-at-anthropic)
- ⚠️ Coverage gap: fresh MyAI X collection failed with HTTP Error 503: Service Unavailable; complete=false. Zero posts collected or retained, so X was not assessed. All 16 source addresses, 28 watched pages and 14 channels succeeded; all four selected caption fetches succeeded. [Source](https://api.fxtwitter.com/2/search)

---

### 2026-11-21

Review period: 2026-11-20 to 2026-11-21. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Fresh X failed: HTTP Error 404: Not Found; complete=false, zero posts collected or retained.
Twenty videos listed; five selected, four caption files read (MCP livestream searched by topic); one premiere unavailable.
Five watched pages changed; substantive Haiku refusal guidance assessed below. No source-address or channel fetch failed.

**Claude Code (review period):**

| Date             | Version       | News                                                                                                                                                                                                               | Source                                                                                                        |
|------------------|---------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| Nov 20           | v2.1.330      | Fixes concurrent worktree/settings/task updates, SessionStart environment with -p --continue, and silent success on a full output disk.                                                                            | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.330)                                     |
| Nov 20           | v2.1.330      | Changes skill-model inheritance, recurring tasks to 30 days, connector name denials and critical-path rm approval. Adds plugin install JSON result fields.                                                         | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.330)                                     |
| Nov 21 (changed) | watched page  | Haiku 5.5 adds reasoning_extraction refusal guidance: remove requests to reproduce internal reasoning; retrying the same request usually fails.                                                                    | [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5) |
| Nov 21 (changed) | watched pages | Best-practices text drops a permission-precedence explanation. Permission-modes still states deny rules apply in every mode. Hook-guide deletions are wording only; skills docs still describe session-long hooks. | [Source](https://code.claude.com/docs/en/best-practices)                                                      |

**GitHub Copilot CLI (review period):**

| Date             | Version                        | News                                                                                                                                                                                 | Source                                                                  |
|------------------|--------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| Nov 20           | v1.0.115-2 (pre-release)       | Reads .claude/CLAUDE.md; fixes empty --available-tools, trusted repository settings in -p, empty-response exit status and --continue -p session selection.                           | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-2) |
| Nov 20–21        | v1.0.115-2 to -4 (pre-release) | Adds sandbox Mach lookups and model management; preserves resumed credit limits; managed hooks remain enabled under disableAllHooks. -4 adds ACP forms and fixes plugin-start races. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-4) |
| Nov 21 (checked) | —                              | No in-period blog/changelog article found; the latest displayed blog item is dated Oct 12 in article metadata.                                                                       | [Source](https://github.blog/ai-and-ml/github-copilot/)                 |

**OpenAI Codex CLI (review period):**

| Date      | Version               | News                                                                                                                                                                                            | Source                                                                                          |
|-----------|-----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| Nov 20    | v0.171.0              | Stable release already reviewed Nov 20: remote exec, default TUI workspace and updated model catalogs. No newer stable release found.                                                           | [Source](https://github.com/openai/codex/releases/tag/rust-v0.171.0)                            |
| Nov 20–21 | 0.173.0-alpha.2 to .4 | New alpha tags carry generic release text without detailed notes.                                                                                                                               | [Source](https://github.com/openai/codex/releases)                                              |
| Nov 20    | article               | Ultrafast UI workflow: small tasks, live preview and low reasoning; defer unnecessary checks during visual exploration, then verify the finished change.                                        | [Source](https://developers.openai.com/blog/how-i-stay-in-the-flow-with-ultrafast)              |
| Nov 20    | article               | Personal-agent workflow: absolute deadlines, fresh time reminders, independent input collection and delivery even without an answer. Agents API examples are not a CLI capability announcement. | [Source](https://developers.openai.com/blog/time-awareness-and-async-input-for-personal-agents) |

**OpenCode (review period):**

| Date      | Version | News                                                                                                 | Source                                                   |
|-----------|---------|------------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| Nov 20–21 | —       | No release in period. Changelog still leads with the previously reviewed GPT-6.2 prompt-caching fix. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (review period):**

| Date             | Version                   | News                                                                                                                                                                                | Source                                                                  |
|------------------|---------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| Nov 20           | video                     | Warp: record runs, evaluate recurring failure patterns and compare models/skills on real tasks. Performance improvements are speaker claims.                                        | [Source](https://www.youtube.com/watch?v=0LeT996Hz3E)                   |
| Nov 20           | video                     | Ramp: shared configuration and visible verification support trust and review. Reported adoption is not independently reproduced.                                                    | [Source](https://www.youtube.com/watch?v=MDI81OaZAD4)                   |
| Nov 21           | video                     | Chase AI: five creator comparisons consider output, cost and time; different harnesses and anomalous runs limit any model ranking.                                                  | [Source](https://www.youtube.com/watch?v=ycF6TVRgawE)                   |
| Nov 20           | video (selected segments) | MCP Nairobi livestream: Inspector testing, narrow tool access, least privilege and dependency review. Security statistics and incident anecdotes were not independently reproduced. | [Source](https://www.youtube.com/watch?v=BOlf10RUB4s)                   |
| Nov 20           | Cookbooks commit          | CI workflow maintenance only; no new or substantially changed recipe.                                                                                                               | [Source](https://github.com/anthropics/claude-cookbooks/commit/8ad5de6) |
| Nov 21 (checked) | —                         | Artificial Analysis still says Harness Comparison: Coming soon; numerical chart values unavailable. Fowler latest dated article Nov 12.                                             | [Source](https://artificialanalysis.ai/agents/coding-agents)            |
| Nov 21 (changed) | watched page              | agents.md repository counters only; 23 of 28 watched pages unchanged.                                                                                                               | [Source](https://agents.md)                                             |

**Relevance for aide:**

- ⭐ Claude Code 2.1.330 changes documented configuration behavior. Refresh the reference for skill-model scope, 30-day recurring tasks, connector-name denial scope and plugin install result fields; review runner-facing fixes without assuming a runner patch is needed. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.330)
- ⚠️ Copilot 1.0.115-2 contradicts the reference claim that CLI does not read .claude/CLAUDE.md. Verify on an installed stable release before replacing that claim; assess headless settings, tool restrictions and exit-status fixes as pre-release behavior. [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-2)
- ⚠️ Haiku 5.5 now documents reasoning_extraction refusals and partial-output refusals. No explicit internal-reasoning request was found in the searched Markdown skills/rules; add a model-specific caution to the reference rather than inventing a prompt defect. [Source](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5)
- ⭐ OpenAI’s Ultrafast article advises a separate visual exploration loop with later verification. Compare this with the immediate-test rule in core/rules/testing.md and the low-complexity workflow; retain tests for behavior changes and verify before delivery. [Source](https://developers.openai.com/blog/how-i-stay-in-the-flow-with-ultrafast)
- ⭐ OpenAI’s deadline article bears on the unattended runner and scheduled reports: distinguish an absolute delivery deadline from a process timeout, preserve completed output and finish without user input. Its API flags do not establish CLI support. [Source](https://developers.openai.com/blog/time-awareness-and-async-input-for-personal-agents)
- ✅ Video: Engineer Your Coding Agents Like Any Other System. Run recording, failure evaluation and benchmarks on local tasks bear on replay and run history. Aide already has replay; evaluate whether redundant-test scoring adds useful evidence. [Source](https://www.youtube.com/watch?v=0LeT996Hz3E)
- ✅ Video: How to build an agent that builds the culture. Shared setup and visible verification bear on installers and the dashboard’s review evidence. Review whether browser evidence is easy to find beside a run; adoption figures remain the speaker’s. [Source](https://www.youtube.com/watch?v=MDI81OaZAD4)
- ✅ Video: Gemini 4 Neon Is Disgustingly Good (And CHEAP). Useful evaluation example for replay: compare quality, time and cost, control the harness, and flag outliers. No vendor-wide ranking or model switch follows from five creator tests; benchmark numbers remain unverified. [Source](https://www.youtube.com/watch?v=ycF6TVRgawE)
- ✅ Video: 20 Nov - MCP Dev Summit Nairobi 2026 Livestream. Searched relevant transcript segments cover Inspector, tool scope, dependency review and least privilege. These bear on the MCP reference and installer permissions; official MCP guidance independently supports minimal local-server privileges. This is not an assessment of every talk. [Source](https://www.youtube.com/watch?v=BOlf10RUB4s) [Source](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- ℹ Best-practices deletion does not prove permission checks were removed: the dedicated permission-modes page still confirms deny rules apply in every mode. General prompting and hook-guide changes are wording-only; skills docs still describe session-long hooks. agents.md changed counters only. [Source](https://code.claude.com/docs/en/permission-modes) [Source](https://code.claude.com/docs/en/skills)
- ℹ Cookbooks changed CI workflows only, not recipes. No new in-period vendor methodology article beyond the two OpenAI posts found. OpenCode has no new release; Artificial Analysis chart data remains unavailable and harness comparison remains Coming soon. [Source](https://github.com/anthropics/claude-cookbooks/commit/8ad5de6) [Source](https://artificialanalysis.ai/agents/coding-agents)
- ⚠️ Coverage gap: fresh MyAI fetch failed with HTTP Error 404: Not Found; complete=false, zero posts collected, assessed or retained. No older digest substituted. [Source](https://x.com/i/lists/1992629307080929379)
- ⚠️ Unassessed video: What Runs Where? Local AI in Production — Ahmad Osman, Osmantic. Caption fetch answered ERROR: [youtube] GKSQYbELDzw: Premieres in 12 hours. No claim assessed from the title or description. [Source](https://www.youtube.com/watch?v=GKSQYbELDzw)

### 2026-11-20

Review period: 2026-11-19 to 2026-11-20. All 16 source addresses, 28 watched pages and 14 YouTube channels fetched.
Fresh X failed: HTTP Error 404: Not Found; complete=false, zero posts collected or retained.
Seventeen videos listed; five selected, all five caption files read; no channel or selected-caption fetch failed.
Two watched pages changed: Claude best practices adds mcp_tool enforcement; agents.md changes counters only.

**Claude Code (review period):**

| Date             | Version      | News                                                                                                                                                                                             | Source                                                                    |
|------------------|--------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| Nov 19           | v2.1.329     | Code Mode hook errors no longer refuse calls by default; use onFailure: block for required checks. Stop/SubagentStop background_tasks identify Monitor scripts as monitor.                       | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.329) |
| Nov 19           | v2.1.329     | Fixes headless plugin-MCP removal, skill discovery with --add-dir, hook-load warnings, cancellation and configuration persistence. Saved built-in schedules may need recreation in new sessions. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.329) |
| Nov 20 (changed) | watched page | Best-practices enforcement advice adds mcp_tool to command/http hooks. --bare wording changes without a new rule.                                                                                | [Source](https://code.claude.com/docs/en/best-practices)                  |
| Nov 19           | video        | Chase AI compares Code Mode on three tasks: fewer tokens, not always faster. Creator measurements; interactive terminal only, not a headless-run recommendation.                                 | [Source](https://www.youtube.com/watch?v=IyuUR51Mu4I)                     |
| Nov 19           | video        | Simon Scrapes revisits script-side filtering, durable checklists, enforced rules and examples. JSON feature-status advice is corroborated by the older Anthropic engineering article.            | [Source](https://www.youtube.com/watch?v=6VjeXzvpoJo)                     |

**GitHub Copilot CLI (review period):**

| Date             | Version                  | News                                                                                                                                                                   | Source                                                                  |
|------------------|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|
| Nov 19           | v1.0.115-1 (pre-release) | MCP sign-in tolerates an omitted refresh-token scope when required scopes are granted; direct workflows wait for project extensions. 1.0.115-0 has generic notes only. | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-1) |
| Nov 20 (checked) | —                        | No in-period Copilot changelog or blog article found; blog article metadata dates the featured skills guide to Nov 12.                                                 | [Source](https://github.blog/ai-and-ml/github-copilot/)                 |

**OpenAI Codex CLI (review period):**

| Date      | Version      | News                                                                                                                                                                | Source                                                               |
|-----------|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------|
| Nov 20    | v0.171.0     | Adds exec --remote, TUI remote-control commands and optional MCP statuslines; TUI workspace now enabled by default; Sol/Astra model catalogs select Sol by default. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.171.0) |
| Nov 20    | v0.171.0     | Fixes permission profiles across directory changes, late events cancelling newer approvals, aggregate diffs under steering and enterprise MCP authentication.       | [Source](https://github.com/openai/codex/releases/tag/rust-v0.171.0) |
| Nov 19–20 | pre-releases | 0.171.0-alpha.13.1, 0.172.0-alpha.2 and 0.173.0-alpha.1 contain no detailed release notes.                                                                          | [Source](https://github.com/openai/codex/releases)                   |
| Nov 19    | —            | Developer blog adds regional-voice prompting; low relevance to repository skills and runner.                                                                        | [Source](https://developers.openai.com/blog)                         |

**OpenCode (review period):**

| Date      | Version | News                                                                                              | Source                                                   |
|-----------|---------|---------------------------------------------------------------------------------------------------|----------------------------------------------------------|
| Nov 19–20 | —       | No new release since Nov 19; changelog still leads with the already reviewed GPT-6.2 caching fix. | [Source](https://github.com/anomalyco/opencode/releases) |

**Across tools (review period):**

| Date             | Version      | News                                                                                                                                                                                      | Source                                                       |
|------------------|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 19           | video        | Readable domain rules and explicit choices keep developers in control; speculative future claims do not justify dropping verification.                                                    | [Source](https://www.youtube.com/watch?v=xRJMiaUoD_8)        |
| Nov 19           | video        | Lovable describes persisted event history separate from prompts, resumable workers, sandbox checkpoints and inner/outer verification loops. Scale and speed figures are speaker claims.   | [Source](https://www.youtube.com/watch?v=pZWPq_ZAmM4)        |
| Nov 19           | video        | Thomson Reuters describes deterministic upgrade planning, isolated fixes, regression checks and tracking a fix through review to merge. Reported counts are not independently reproduced. | [Source](https://www.youtube.com/watch?v=OOXETYR3MWU)        |
| Nov 20 (checked) | —            | Cookbooks latest visible commit Nov 4; Martin Fowler latest dated article Nov 12. Artificial Analysis still says Harness Comparison: Coming soon; numerical chart values unavailable.     | [Source](https://artificialanalysis.ai/agents/coding-agents) |
| Nov 20 (changed) | watched page | agents.md changes repository counters only; 26 other watched pages unchanged.                                                                                                             | [Source](https://agents.md)                                  |

**Relevance for aide:**

- ⚠️ Claude Code 2.1.329 changes Code Mode PreToolUse failure handling and Monitor task labels. Check the hook reference against the new release; the Code Mode page still describes older failure and telemetry restrictions. Keep headless Code Mode disabled; official docs still exclude -p and the Agent SDK. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.329) [Source](https://code.claude.com/docs/en/code-mode)
- ✅ The watched best-practices page now includes mcp_tool for deterministic enforcement. The local hook reference already documents this and onFailure: block. --bare changes wording only; agents.md changes counters only. [Source](https://code.claude.com/docs/en/best-practices)
- ⭐ Codex 0.171.0 adds exec --remote and makes the TUI workspace default. Update the headless/configuration reference and the matrix beyond version rows; the matrix still names GPT-6.1 Sol as the default. [Source](https://github.com/openai/codex/releases/tag/rust-v0.171.0)
- ✅ Codex permission-profile, approval and diff fixes and Copilot pre-release MCP/workflow fixes are useful. No evidence here requires changing installer commands or adopting a pre-release. OpenCode has no new release. [Source](https://github.com/openai/codex/releases/tag/rust-v0.171.0) [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.115-1)
- ✅ Video: The Sweet Side of the Bitter Lesson. Readable domain rules and explicit human choices bear on spec descriptions and acceptance criteria. This is a design case study, not evidence that review can be removed. [Source](https://www.youtube.com/watch?v=xRJMiaUoD_8)
- ✅ Video: What it takes to set intelligence free. Separate durable task history from model-specific prompt summaries and verify runtime/browser behavior. Useful input for runner recovery and replay; performance claims remain the speaker’s. [Source](https://www.youtube.com/watch?v=pZWPq_ZAmM4)
- ✅ Video: This Experimental Feature Is Claude Code's BIGGEST Upgrade of 2026. Evaluate token, context, latency and correctness together in interactive replay. Official docs confirm experimental, terminal-only availability and exclude -p; three creator tests do not establish general savings. [Source](https://www.youtube.com/watch?v=IyuUR51Mu4I) [Source](https://code.claude.com/docs/en/code-mode)
- ✅ Video: Everyone Ignore These Claude Concepts, But They Change Everything. Script-side data filtering, examples and completion evidence agree with existing practice. Test the older vendor advice about protected JSON feature status before changing Markdown spec tracking. [Source](https://www.youtube.com/watch?v=6VjeXzvpoJo) [Source](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) [Source](https://www.anthropic.com/engineering/code-execution-with-mcp)
- ✅ Video: We Built AI Agents To Fix Security Findings in Production. Deterministic planning, isolated changes, verification and reviewable summaries support Aide’s existing approach. Measuring fixes through merge is useful input for landing/replay evaluation; no automatic tool installation follows. [Source](https://www.youtube.com/watch?v=OOXETYR3MWU)
- ℹ No new in-period coding-agent methodology article found on the vendor blogs or Martin Fowler. Cookbooks show no in-period commit. Artificial Analysis numeric charts remain unavailable in fetched text; no model ranking inferred. [Source](https://artificialanalysis.ai/agents/coding-agents)
- ⚠️ Coverage gap: fresh MyAI collection failed with HTTP Error 404: Not Found; complete=false and zero posts saved. No posts assessed or retained, and no older digest substituted. All 16 Sources addresses, all 28 watched pages and all 14 YouTube channels fetched; 17 videos listed, five selected and all five caption files read. The remaining 12 videos were not selected under the five-video limit. [Source](https://x.com/i/lists/1992629307080929379)

### 2026-11-19

Review period: 2026-11-18 to 2026-11-19. All 14 source addresses, 28 watched pages and all 14 YouTube channels fetched.
Fresh X: 689 posts collected, 13 retained; exact interval 2026-11-18 04:30:52 UTC to 2026-11-19 04:30:52 UTC.
Eleven videos listed; five selected and all five caption files read. No fixed source or channel failed.
agents.md changed repository counters only. Two supplementary OpenAI articles required the web tool after HTTP 403;
an attempted PromptArmor research address returned HTTP 404. X full articles and numerical chart data remain unavailable.

**Claude Code (review period):**

| Date   | Version  | News                                                                                                                                                                                                      | Source                                                                    |
|--------|----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| Nov 19 | v2.1.328 | MCP hooks gain onFailure blocking; Code Mode changes output hooks; deferred resume and subagent waits gain host controls. Managed-plugin startup may take longer. Built-in code review narrows its remit. | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.328) |
| Nov 19 | v2.1.328 | Fixes automatic-compaction prompt refresh, hooks exceeding their timeout, zsh commands beginning with =, and resumed sessions losing skill/hook context.                                                  | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.328) |

**GitHub Copilot CLI (review period):**

| Date   | Version       | News                                                                                                                                         | Source                                                                                               |
|--------|---------------|----------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------|
| Nov 18 | v1.0.114      | Stable release has only generic Fixes and changes notes; no detailed behavior inferred.                                                      | [Source](https://github.com/github/copilot-cli/releases/tag/v1.0.114)                                |
| Nov 18 | —             | Team plugin defaults are generally available to Business/Enterprise direct team members, including CLI; policy wins and members may opt out. | [Source](https://github.blog/changelog/2026-11-18-customize-github-copilot-for-your-team)            |
| Nov 18 | —             | Eight additional verified MCP connectors in preview; CLI connects through /mcp and its Connectors tab. Admin policies still apply.           | [Source](https://github.blog/changelog/2026-11-18-connect-supabase-box-calendly-and-more-to-copilot) |
| Nov 18 | Gemini 4 Neon | Gradual rollout includes Copilot CLI on eligible plans. No change to installed-tool support or default model follows from the announcement.  | [Source](https://github.blog/changelog/2026-11-18-gemini-4-neon-in-github-copilot)                   |

**OpenAI Codex CLI (review period):**

| Date   | Version  | News                                                                                                                                                                                                  | Source                                                                    |
|--------|----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| Nov 18 | v0.170.0 | Stable version already reviewed yesterday: MCP OAuth, sandbox and reconnect fixes; experimental same-name MCP environments and refreshed OTLP headers. New 0.172.0-alpha.1     has no release detail. | [Source](https://github.com/openai/codex/releases/tag/rust-v0.170.0)      |
| Nov 18 | —        | Research acceleration report finds uneven task success and continuing human oversight. Read through web fallback after HTTP 403.                                                                      | [Source](https://openai.com/index/research-acceleration-jagged-frontier/) |
| Nov 18 | —        | Training-to-deployment safety article describes isolation, action review, monitoring and tested stop controls. Read through web fallback after HTTP 403.                                              | [Source](https://openai.com/index/managing-frontier-ai-risk/)             |

**OpenCode (review period):**

| Date   | Version | News                                                                                                                                                                                    | Source                                                              |
|--------|---------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------|
| Nov 18 | v2.3.1  | Already reviewed: CLAUDE.md fallback restored; timed-out commands continue in background; timeout: 0 uses 120 seconds; background compaction defaults on; schedules become automations. | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.1) |
| Nov 18 | v2.3.2  | Already reviewed: leading developer-message prefix fixes repeated uncached GPT-6.2 input billing. No installer change required.                                                         | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.2) |

**Across tools (review period):**

| Date             | Version      | News                                                                                                                                                                                                      | Source                                                       |
|------------------|--------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------|
| Nov 19           | watched page | agents.md changed repository counters only; all other 27 watched pages unchanged.                                                                                                                         | [Source](https://agents.md)                                  |
| Nov 18–19        | —            | Fresh X surfaced model-review anecdotes, verification tools and research. Full X articles remain unassessed because content blocks are empty.                                                             | [Source](https://x.com/i/lists/1992629307080929379)          |
| Nov 18           | —            | Five videos assessed from captions; isolated test environments, independent grading and real interaction checks are useful evaluation inputs.                                                             | [Source](https://www.youtube.com/watch?v=U92J5mCDLMc)        |
| Nov 19 (checked) | —            | No new in-period article on Claude blog/resources, OpenAI developer blog, GitHub Copilot blog or Martin Fowler tag. Artificial Analysis harness comparison remains Coming soon; chart values unavailable. | [Source](https://artificialanalysis.ai/agents/coding-agents) |

**Relevance for aide:**

- ⭐ Claude Code 2.1.328 adds MCP-hook failure blocking and changes which hooks see Code Mode output or refused calls. The hook reference lacks these distinctions; document them and check any dependent output filters. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.328)
- ⚠️ Claude Code adds a switch to suppress deferred tools on resume, changes subagent waiting under CLAUDE_CODE_FORK_SUBAGENT=0, and may delay short headless exits while managed plugins load. Verify runner completion and cancellation before changing its settings. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.328)
- ⭐ Copilot team-default plugins and CLI connectors add configuration paths and precedence missing from the reference. Document availability, policy precedence and opt-out; do not install them automatically. [Source](https://github.blog/changelog/2026-11-18-customize-github-copilot-for-your-team)
- ⚠️ OpenCode timeout and compaction changes remain an unresolved compatibility check from yesterday. Confirm that unattended runs wait for actual command results and document the new settings. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.1)
- ✅ Codex 0.170.0 and OpenCode 2.3.2 are useful vendor fixes already covered yesterday. Copilot Neon availability does not justify changing defaults. [Source](https://github.blog/changelog/2026-11-18-gemini-4-neon-in-github-copilot)
- ✅ OpenAI research acceleration and lifecycle-safety articles support task-specific evaluation, human oversight and externally enforced controls. These agree with existing review and replay practice; neither establishes a new CLI configuration requirement. [Source](https://openai.com/index/research-acceleration-jagged-frontier/)
- ✅ Video: 40x More Merged PRs With 2.7x the Engineers. Cognition describes locally runnable services, mocked dependencies, fresh VMs and evidence returned with fixes. Useful input for isolated runner/test environments; throughput is the speaker’s own claim. [Source](https://www.youtube.com/watch?v=U92J5mCDLMc)
- ✅ Video: Post-Training Gemini 4 for Real Engineering Work. Independent graders, hidden checks, quality/scope rubrics and checking claimed results against executed actions bear on replay evaluation. Training results are not measurements of Aide. [Source](https://www.youtube.com/watch?v=fTHByDwTxGM)
- ✅ Video: The UPGRADE To Reverse Engineer Anything Is Here (and Free). Compare-render-refine loops are useful evaluation ideas. The project README confirms comparison tooling but calls the project early alpha and some behavior checks partial; it is not evidence to install a plugin. [Source](https://www.youtube.com/watch?v=Eiy1ojXzhxQ)
- ✅ Video: I Tested Astra 6.2 vs Fable 5.2 (The Astra Hate Is Real). Re-read captions confirm yesterday’s finding: references improved one creative task. Compare explicit completion criteria with open requests in replay; do not rank models from five subjective tasks. [Source](https://www.youtube.com/watch?v=9hrWmqvg_tA)
- ✅ Video: Live stream: AI Builders Night with Convex, Daytona, Photon & CopilotKit. Captions are now available. Daytona demonstrates an environment where an agent can build and exercise the real app; useful for behavioral browser verification and recorded evidence. CopilotKit is a separate product from GitHub Copilot. [Source](https://www.youtube.com/watch?v=ptF6eBv33BA)
- ℹ Fresh X: Gemini Neon launch corroborated by Copilot’s announcement. Conflicting personal model rankings, Bug Hunt scores not exposed in fetched HTML, and articles with empty full-text payloads do not warrant changes. PromptArmor’s quoted announcement exists, but the attempted research URL returned HTTP 404; no attack-success percentages adopted. [Source](https://x.com/omarsar0/status/2123124976979210464)
- ℹ Fresh X: the modular self-improvement paper is dated Nov 17; SIM Nov 13 and the prompting guide were already surfaced earlier. They are background rediscoveries, not new publications in this review period. [Source](https://arxiv.org/abs/2611.22299)
- ℹ All 14 fixed source addresses and all 14 channels fetched successfully. All 28 watched pages fetched; agents.md changed counters only. Artificial Analysis charts and Bug Hunt score rows were unavailable in fetched text. [Source](https://agents.md)

### 2026-11-18

Follow-up review on 2026-11-18 (period: 2026-11-18 to 2026-11-18): all 14 source addresses,
28 watched pages including followed links, and all 14 YouTube channels fetched again. OpenCode's instructions
page changed substantively. Fresh X collection: 580 posts, nine retained, covering exactly 2026-11-17 13:52:33 UTC
to 2026-11-18 13:52:33 UTC. Four YouTube videos listed; two selected, one caption file read. Convex's
[AI Builders Night](https://www.youtube.com/watch?v=ptF6eBv33BA) has no English captions and remains unassessed.
The launch page returned HTTP 403 to curl, then was read through the web tool. Artificial Analysis charts
and Bug Hunt Bench scores were unavailable in fetched HTML; X article payloads contained previews only.

Review period: 2026-11-17 to 2026-11-18. All 14 source addresses, all watched pages and all 14 YouTube channels were fetched.
Three watched pages changed; only Codex model-selection guidance changed substantively. X: 520 posts collected,
seven retained; its exact 24-hour interval is 2026-11-17 06:18:45 UTC to 2026-11-18 06:18:45 UTC.
YouTube: 21 videos listed, five selected, all five captions read. No source fetch failed.

**Claude Code (review period):**

| Date     | Version    | News                                                                                                                                                                                                                                                        | Source                                                                      |
|----------|------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------|
| Nov 17   | v2.1.327   | MCP JSON can come from stdin; /status lists broken configuration. Fixes headless resume, proxy startup, stalled model settings and hooks. Permission/path checks and unattended worktree removal changed; relative --add-dir behavior needs verification.   | [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.327)   |
| Nov 17   | —          | Linked billing beta lets third-party platforms charge a linked Claude Platform organization without receiving its API key; no integration change needed here.                                                                                               | [Source](https://claude.com/blog/linked-billing-on-claude-platform)         |
| Nov 17   | —          | Code Mode announcement: still experimental and interactive-only, unavailable to -p and the Agent SDK.                                                                                                                                                       | [Source](https://code.claude.com/docs/en/code-mode)                         |
| Nov 17   | —          | Chase AI compares five plugins against plain Claude Code; advises measuring quality, time and cost before keeping extra instructions. Small creator-run experiments, not proof that Aide should remove its rules.                                           | [Source](https://www.youtube.com/watch?v=rLdgRGJDPx0)                       |
| Nov 17   | —          | Simon Willison demonstrates long-running work with repeated simulation; reports 1,000 play-tested battles over 12 hours. A case study, not a general performance claim.                                                                                     | [Source](https://www.youtube.com/watch?v=9RKrSF9d2SE)                       |

**GitHub Copilot CLI (review period):**

| Date        | Version              | News                                                                                                                                                                          | Source                                                                                                              |
|-------------|----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|
| Nov 17–18   | v1.0.113; v1.0.114   | 1.0.113 adds managed features.browserUse; 1.0.114 and 1.0.114-0 have no detailed notes.                                                                                       | [Source](https://github.com/github/copilot-cli/releases)                                                            |
| Nov 17      | 1.0.113+             | Microsoft Entra sign-in preview on Windows/macOS; EMU OIDC and eligible Microsoft 365 Copilot inference are distinct paths.                                                   | [Source](https://github.blog/changelog/2026-11-17-github-copilot-cli-adds-microsoft-entra-sign-in-as-a-preview/)    |
| Nov 17      | —                    | Browser use preview through the Chrome extension and /plugin; Evals preview plugin provides repeatable checks for skills, agents and MCP.                                     | [Source](https://github.blog/changelog/2026-11-17-let-github-copilot-interact-with-your-browser/)                   |
| Nov 17      | —                    | GPT-6.2 Astra/Sol and MAI Code 2/Flash available in eligible Copilot plans. MAI-Code-1.1-Flash retires Dec 18; no matching configured model found in the checked reference.   | [Source](https://github.blog/changelog/2026-11-17-mai-code-2-and-mai-code-2-flash-in-github-copilot/)               |
| Nov 17      | —                    | Code review adds Adaptive effort, cross-repository context and secret detection. Other Ignite announcements concern app, IDE, enterprise reporting and benchmarks.            | [Source](https://github.blog/changelog/2026-11-17-copilot-code-review-adaptive-effort-secret-detection-and-more/)   |

**OpenAI Codex CLI (review period):**

| Date           | Version               | News                                                                                                                                                                                                                                                   | Source                                                                 |
|----------------|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------|
| Nov 17–18      | v0.169.1; v0.170.0    | Stable 0.170.0 adds realtime voice WebRTC, refreshed OTLP HTTP authentication and experimental same-named MCP servers across environments; fixes OAuth races, reconnects and sandbox restrictions. Alpha.13 is the newest fetched 0.171 pre-release.   | [Source](https://github.com/openai/codex/releases/tag/rust-v0.170.0)   |
| Nov 17         | GPT-6.2 Astra / Sol   | New models in Work/Codex; watched guidance now recommends Sol for most tasks and Astra across packages, using the client default effort. Official launch reports omissions of blockers in two tests and mitigating Codex instructions.                 | [Source](https://openai.com/index/introducing-gpt-6-2-astra-sol/)      |
| Nov 17         | —                     | New Ways of Working with Codex: repository context, connected tools, review, model effort and measured use of subagents. Reassess old scaffolding after model changes.                                                                                 | [Source](https://www.youtube.com/watch?v=IPh9YsWvDQk)                  |
| Nov 17         | —                     | Revolut code-review service: plan work, assign agents distinct tasks and review their output; the engineer remains responsible.                                                                                                                        | [Source](https://www.youtube.com/watch?v=R_sl8zEp9ng)                  |
| Nov 17         | —                     | GPT-6.2 launch video is a promotional office sketch, with no additional coding-agent procedure in its captions.                                                                                                                                        | [Source](https://www.youtube.com/watch?v=C1zYX5jwqq4)                  |
| Nov 18 (found) | GPT-6.2               | Prompting guide: explicitly authorize independent subagent work, match effort to investigation depth, keep AGENTS.md focused on non-obvious requirements, and check interactive results. Publication date not shown.                                   | [Source](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra)     |
| Nov 18         | —                     | Chase AI compares five creative tasks at high effort. Astra often stops earlier; references improve its video-editing result. Small, subjective creator test, not a general model ranking.                                                             | [Source](https://www.youtube.com/watch?v=9hrWmqvg_tA)                  |

**OpenCode (review period):**

| Date             | Version   | News                                                                                                                                                                                                                                                      | Source                                                                 |
|------------------|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------|
| Nov 18           | v2.3.1    | Restores CLAUDE.md fallback; timed-out shell commands continue in background, timeout: 0 uses 120 seconds; background compaction defaults on with compaction.background: false opt-out. Adds GPT-6.2 for ChatGPT sign-in; schedules become automations.   | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.1)    |
| Nov 18           | v2.3.2    | Fixes GPT-6.2 prompt caching by sending the system prompt as a leading developer message on Responses routes; less redundant webfetch structured output.                                                                                                  | [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.2)    |
| Nov 17           | v1.19.6   | OpenCode 1 offers an optional upgrade to 2.0; plugins for version 1 need an update. Image-history and oversized-request fixes.                                                                                                                            | [Source](https://github.com/anomalyco/opencode/releases/tag/v1.19.6)   |
| Nov 18 (changed) | —         | Instructions page now documents global and nearest-first project discovery, nested-file discovery, live updates of ambient instructions, and restart requirements for changed nested instructions.                                                        | [Source](https://opencode.ai/docs/rules)                               |

**Across tools (review period):**

| Date           | Version   | News                                                                                                                                                                                                                        | Source                                                                                                |
|----------------|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| Nov 17         | —         | AAIF article on moving a skill between agents: describe needed evidence rather than host-specific tool names, then verify discovery, access and output using the same task.                                                 | [Source](https://aaif.io/blog/how-to-move-a-skill-from-one-coding-agent-to-another)                   |
| Nov 18         | —         | Watched pages: Codex model-selection advice changed; Claude best-practices wording about $defaults softened without changing its advice; agents.md changed repository counters only.                                        | [Source](https://developers.openai.com/codex/learn/best-practices)                                    |
| Nov 17–18      | —         | Artificial Analysis still says Harness Comparison: Coming soon; numerical charts unavailable in fetched HTML. Martin Fowler, OpenAI developer blog and GitHub Copilot blog contain no newly dated article in this period.   | [Source](https://artificialanalysis.ai/agents/coding-agents)                                          |
| Nov 18 (found) | —         | Fresh X surfaces SWE-CoWork requirement follow-through and the Nov 13 Self-Improvement Memory paper. Useful evaluation context; no new tool release or immediate rule change established.                                   | [SWE-CoWork](https://tokenwave-ai.github.io/swe-cowork-page/) [SIM](https://arxiv.org/abs/2611.18856) |

**Relevance for aide:**

- ⭐ Follow-up: OpenCode's changed instructions page adds discovery, ordering and refresh rules beyond the restored CLAUDE.md fallback. Update the OpenCode instruction section in docs/AI_SUPPORT_MATRIX.md and add the details to the configuration reference; distinguish ambient updates from nested files that require a new session. [Source](https://opencode.ai/docs/rules)
- ⭐ Follow-up: OpenAI's GPT-6.2 prompting guide says recurring independent work needs explicit subagent permission in the relevant skill or AGENTS.md. Compare that advice with shared analysis/research skills and add task-specific effort guidance to the reference; assess changes through existing evaluations. The page was surfaced by today's X collection and has no visible publication date. [Guide](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra) [X](https://x.com/Voxyz_ai/status/2123038513352622087)
- ✅ Video: I Tested Astra 6.2 vs Fable 5.2 (The Astra Hate Is Real). Captions describe five high-effort creative tasks and better Astra results when given references. Relevant to replay cases comparing open requests with explicit completion criteria; equal effort labels do not establish equal work or quality. Do not change defaults from this small test. [Video](https://www.youtube.com/watch?v=9hrWmqvg_tA)
- ✅ Fresh X: SWE-CoWork links obtained requirements to implementation and checks; SIM records rationales and observed evaluation outcomes across model changes. These support Aide's existing requirements coverage, verification and replay practice. SIM was published Nov 13, outside this follow-up period; it is newly surfaced background, not a new release. [SWE-CoWork](https://tokenwave-ai.github.io/swe-cowork-page/) [SIM](https://arxiv.org/abs/2611.18856) [X](https://x.com/akshay_pachaar/status/2123030996899774607)
- ℹ Follow-up coverage: all source and channel fetches succeeded; Convex's Live stream: AI Builders Night with Convex, Daytona, Photon & CopilotKit remains unassessed because no English captions were available. Artificial Analysis and Bug Hunt Bench expose no score data in fetched HTML, and X articles supplied empty content blocks. No rankings inferred. [Video](https://www.youtube.com/watch?v=ptF6eBv33BA) [Bug Hunt Bench](https://bughunt.productcompass.pm/)
- ⭐ OpenCode 2.3.1 restores project/global CLAUDE.md fallback. Correct the OpenCode instruction-file rows in docs/AI_SUPPORT_MATRIX.md; add the behavior and disable variables to the configuration reference. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.1)
- ⚠️ OpenCode 2.3.1 changes shell timeout and compaction defaults. Verify that core/scripts/lib/run-spec/setup/invocation.sh and turn completion still wait for actual command results; document the defaults and opt-out. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.1)
- ⚠️ Claude Code 2.1.327 changes path, --add-dir, deny-rule and unattended ExitWorktree checks. Verify the runner with code/specs worktrees before relying on the new permission behavior; release fixes to headless resume and hooks are useful. [Source](https://github.com/anthropics/claude-code/releases/tag/v2.1.327)
- ⭐ Codex watched best practices now recommend GPT-6.2 Sol for most work and Astra for changes across packages. Add the guidance to the reference and compare the new models with the existing review/plan evaluations before changing defaults. [Source](https://developers.openai.com/codex/learn/best-practices) [Source](https://openai.com/index/introducing-gpt-6-2-astra-sol/)
- ⚠️ The GPT-6.2 launch confirms blocker omissions in two tests, mitigated by new Codex instructions. Add a missing-file/unavailable-tool case to the runner evaluation so successful reports cannot conceal an incomplete check. X raised this claim; the official launch confirms it. [Source](https://openai.com/index/introducing-gpt-6-2-astra-sol/) [Source](https://x.com/somi_ai/status/2122812399355130038)
- ⭐ Copilot Evals supplies a preview plugin for repeated skill/agent/MCP checks. Document the optional mechanism in the support matrix/reference; it requires approval per eval run and should not be silently added to unattended jobs. [Source](https://github.blog/changelog/2026-11-17-github-copilot-evals-is-now-in-public-preview/)
- ⭐ Copilot browser-use preview and Entra sign-in add mechanisms missing from the current reference. Document Chrome-extension/plugin setup and features.browserUse; document the Windows/macOS Entra preview and its license/inference requirements. [Source](https://github.blog/changelog/2026-11-17-let-github-copilot-interact-with-your-browser/) [Source](https://github.blog/changelog/2026-11-17-github-copilot-cli-adds-microsoft-entra-sign-in-as-a-preview/)
- ⭐ AAIF skill-portability article touches docs/SKILL_GUIDE.md and shared skills: add separate checks for automatic discovery, access to known evidence and output correctness across hosts; format checks alone do not establish behavior. [Source](https://aaif.io/blog/how-to-move-a-skill-from-one-coding-agent-to-another) [Source](https://x.com/AgenticAIFdn/status/2122744558765138141)
- ⭐ Video: New Ways of Working with Codex. The speakers recommend trying a new model without accumulated scaffolding, restoring only what helps, and lowering effort where it works. Compare these alternatives in docs/REPLAY.md evaluations rather than carrying every old instruction forward. [Source](https://www.youtube.com/watch?v=IPh9YsWvDQk)
- ✅ Video: STOP Using These Claude Code Plugins (You're Nerfing Yourself). Its small comparisons support measuring instructions/skills against plain Claude Code with fixed tasks, hidden checks, blind grading, time and cost. Useful for the existing replay work; no plugin should be removed on this evidence alone. [Source](https://www.youtube.com/watch?v=rLdgRGJDPx0)
- ✅ Video: 2026 in LLMs — Simon Willison, Datasette. Repeated simulations provide an independent feedback loop for long tasks. Relevant to test design and replay cases; the reported game result does not establish general coding quality. [Source](https://www.youtube.com/watch?v=9RKrSF9d2SE) [Source](https://x.com/somi_ai/status/2122857187991253345)
- ✅ Video: How one engineer built a code review service with Codex. Planning, distinct agent tasks and human responsibility agree with Aide's analysis and review practice. [Source](https://www.youtube.com/watch?v=R_sl8zEp9ng)
- ✅ OpenCode 2.3.2 fixes repeated uncached GPT-6.2 prompt billing; Codex 0.170.0 fixes sandbox and MCP races. Useful vendor fixes; no installer modification required. [Source](https://github.com/anomalyco/opencode/releases/tag/v2.3.2) [Source](https://github.com/openai/codex/releases/tag/rust-v0.170.0)
- ℹ Linked billing, Copilot model releases and review updates, desktop release channels and the GPT-6.2 promotional video do not require a current installer or rule change. Code Mode remains unavailable to headless Claude runs. [Source](https://claude.com/blog/linked-billing-on-claude-platform) [Source](https://code.claude.com/docs/en/code-mode) [Source](https://www.youtube.com/watch?v=C1zYX5jwqq4)
- ℹ All sources and all 14 YouTube channels fetched successfully. Twenty-one videos listed, five selected and all five captions read. Other videos were screened by title/description only. Artificial Analysis numerical charts were unavailable in fetched HTML; no ranking inferred. X article payloads such as Theo's model review contained previews but empty content blocks; their full articles remain unassessed. [Source](https://artificialanalysis.ai/agents/coding-agents) [Source](https://x.com/theo/status/2122760447103484410)
- ℹ Other fresh X posts were replies, product announcements, research links and conflicting personal model/review opinions. They do not establish a change to Aide. Zach Lloyd's call for task-specific evaluations agrees with the existing replay approach. [Source](https://x.com/zachlloydtweets/status/2122706371905049006)

### 2026-11-17

Nov 17. All sources were fetched again. The X list was read fresh (647 posts for Nov 16 to Nov 17; the 41 long enough
to carry Claude Code, Codex, MCP or skill content were read). Of the watched pages only the hooks guide changed. Of the
YouTube channels, 4 videos had their captions read and the rest were judged from titles.

**Claude Code (v2.1.326):**

| Date   | Version  | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Source                                                                                |
|--------|----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|
| Nov 16 | v2.1.326 | Code Mode can be turned on while agent teams are enabled; startup warning for an `--allowedTools`, `--disallowedTools` or `--tools` entry that is not a complete rule; `cp` is no longer refused when only the source is covered by an `Edit` deny rule; managed PreToolUse hooks that refuse a direct tool call now leave an OpenTelemetry `tool_decision` event; a crashed Node or Python hook shows its whole error; `OTEL_RESOURCE_INCLUDE_HOST`; many fixes in sign-in, `/rewind`, MCP and Remote Control | [Releases](https://github.com/anthropics/claude-code/releases)                        |
| Nov 16 | —        | Claude Code team article "How the Claude Code team thinks about verification": end-to-end, property and differential tests and a separate grader let agents verify their own work; flaky or slow tests teach the agent to rerun instead of fix                                                                                                                                                                                                                                                                 | [Article](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification) |
| Nov 17 | —        | Anthropic news still leads with "Introducing Claude Fable 5.2 and Claude Mythos 5.2" (already reviewed); nothing new beyond it                                                                                                                                                                                                                                                                                                                                                                                 | [News](https://www.anthropic.com/news)                                                |

**GitHub Copilot CLI (v1.0.112 stable; v1.0.113-1 the newest pre-release):**

| Date   | Version    | News                                                                                                                                                  | Source                                                     |
|--------|------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 16 | v1.0.113-0 | Pre-release with fixes and changes, no notes                                                                                                          | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 17 | v1.0.113-1 | Pre-release: administrators can disable built-in Browser Use with the managed setting `features.browserUse`                                           | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 16 | —          | Changelog: "Control where GitHub Copilot customizations come from", "VS Code retires the Local harness in February 2027", models deprecated on Nov 16 | [Changelog](https://github.blog/changelog/label/copilot/)  |

**OpenAI Codex CLI (v0.169.0 stable; v0.171.0-alpha.11 the newest pre-release):**

| Date      | Version                      | News                                                             | Source                                               |
|-----------|------------------------------|------------------------------------------------------------------|------------------------------------------------------|
| Nov 15-17 | v0.171.0-alpha.6 to alpha.11 | Pre-releases without notes (v0.169.0 is still the newest stable) | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.3.0):**

| Date   | Version               | News                                                                               | Source                                                     |
|--------|-----------------------|------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 16 | process-daemon v0.6.0 | `@opencode/pty` 0.6.0 (protocol 9) published; no new OpenCode release since v2.3.0 | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ✅ Claude Code team article "How the Claude Code team thinks about verification" (Nov 16): "Verification loops are the
  building block that lets you delegate more work to Claude." It recommends end-to-end tests first, property tests
  (round-trip, invariants, idempotency) as edge cases the agent did not choose, differential tests for migrations, and
  a separate grader checking against a rubric; flaky tests make the agent rerun instead of fix, slow ones make it test
  less. Aide already has test-first work, a red-green check before landing and `/code-review`; it has no
  property-test guidance. [Article](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification)
- ✅ Claude Code v2.1.326: Code Mode now works with agent teams, and a startup warning names an incomplete
  `--allowedTools`, `--disallowedTools` or `--tools` entry. The runner passes tool rules to Claude Code; no change
  needed. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Video "Code Mode Is Claude Code's BIGGEST Harness Change Yet" (Ray Amjad): Code Mode lets the model chain tool and
  MCP calls in a script, so intermediate results stay out of the context window. It touches no skill or installer.
  [Video](https://www.youtube.com/watch?v=DRNbxPk9Ab8)
- ✅ Video "Anthropic Just Explained How to Build Always-On Agents" (Bart Slodyczka): covers the Nov 13 article already
  reviewed (event inbox, timers, memory, permissions, outbox); Aide's scheduled runs work the same way.
  [Video](https://www.youtube.com/watch?v=NcTwMHjlYiw)
- ✅ Video "Anthropic's Simple Cheat Sheet for Picking Claude Models + Effort" (Ben AI): the model decides how much
  Claude knows and effort how hard it tries; raising effort does not add knowledge; Haiku for simple, repetitive work
  that is easy to check. Aide picks a model per step (`docs/REPLAY.md`); nothing to change.
  [Video](https://www.youtube.com/watch?v=_ioUbQftxBc)
- ℹ Claude Code hooks guide (watched, changed): the `StopFailure` error types no longer list `overloaded`.
  [Hooks guide](https://code.claude.com/docs/en/hooks-guide)
- ℹ Video "MCP Security, Two Years In" (Den Delimarsky, Anthropic): protocol spec, SDKs and best practices as the
  three security pillars; next spec release in March. [Video](https://www.youtube.com/watch?v=b0v2zCLOdcM)
- ℹ Copilot CLI pre-releases v1.0.113-0 and -1 (`features.browserUse` managed setting), Copilot changelog, Codex
  pre-releases, OpenCode `@opencode/pty` 0.6.0, the OpenAI developer blog, Artificial Analysis and Martin Fowler's
  list: nothing that touches an installer or skill. X list (Nov 16 to 17): tool tips and opinion posts only; the
  verification article above came from it. Unverified claims, no action.

### 2026-11-14

Nov 14. All sources were fetched again. The X list was read fresh (535 posts for Nov 13 to Nov 14, 295 of them long
enough to carry content and read). Of the watched pages the hooks guide changed in what it advises; the others
changed only in blank lines and invisible characters.

**Claude Code (v2.1.325):**

| Date   | Version  | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Source                                                                     |
|--------|----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------|
| Nov 13 | v2.1.325 | Security fix in decoding zstd-compressed responses. A sandboxed `git checkout`, `git stash` or autostash pull that cannot update protected files such as those in `.claude` now gives Claude a note. `/security-review` and skills' inline git commands no longer fail in worktrees of bare repositories and `--separate-git-dir` checkouts. Subagents with their own model keep it when the model setting is `opusplan` or `haiku`. An unrecognized `teammateMode` value is listed as a skipped entry by `claude -p`, the startup warning and `claude doctor`. `--worktree` runs a plugin's `WorktreeCreate` hook on the first run in a new home directory. Many fixes in sign-in, `/stats`, `/insights` and terminal display | [Releases](https://github.com/anthropics/claude-code/releases)             |
| Nov 13 | —        | Claude article "Building always-on agents": five primitives (event inbox, timers, memory, permissions with a credential proxy, outbox) for agents that wake on events; advises lean per-run context, caching, and saving to memory before a session is compacted or replaced                                                                                                                                                                                                                                                                                                                                                                                                                                                   | [Article](https://claude.com/resources/articles/building-always-on-agents) |
| Nov 14 | —        | Anthropic news still leads with "Introducing Claude Fable 5.2 and Claude Mythos 5.2" (already reviewed); nothing new beyond it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | [News](https://www.anthropic.com/news)                                     |

**GitHub Copilot CLI (v1.0.112 stable):**

| Date   | Version  | News                                                                                                                                                                                                                                                                                                                                                                                       | Source                                                     |
|--------|----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 13 | v1.0.111 | Stable: the pre-release changes of v1.0.111-0 (regular expressions in enterprise-managed shell permission rules; `--host-allow-session-creation`)                                                                                                                                                                                                                                          | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 13 | v1.0.112 | Stable: subagents respect the session-wide `--max-ai-credits` limit; team plugins install from a branch, tag or repository subfolder; `copilot help sandbox` says macOS sandbox host rules block direct TCP connections to local ports; terminal escape sequences from task prompts, MCP prompts and tool rows are no longer passed to the terminal; many fixes in narrow-terminal display | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 13 | —        | Changelog: "GitHub Enterprise Server support in the GitHub Copilot app", "Gemini 4 Hydrogen in GitHub Copilot", upcoming deprecation of selected models in December                                                                                                                                                                                                                        | [Changelog](https://github.blog/changelog/label/copilot/)  |

**OpenAI Codex CLI (v0.169.0 stable; v0.171.0-alpha.5 the newest pre-release):**

| Date   | Version          | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Source                                               |
|--------|------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------|
| Nov 13 | v0.169.0         | Stable: `codex exec` keeps project configuration and MCP servers disabled in untrusted directories, even with `--sandbox workspace-write`; `--trust` on `codex exec` or `codex review` saves project trust. "Yes, clear context and implement" hands the full approved plan to the fresh session. Multiple side-chat tabs in the terminal workspace; custom model providers added or edited from the terminal; `Ctrl+S` in the report editor saves a diagnostic ZIP | [Releases](https://github.com/openai/codex/releases) |
| Nov 14 | v0.171.0-alpha.5 | Pre-release without notes                                                                                                                                                                                                                                                                                                                                                                                                                                           | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.3.0):**

| Date   | Version | News                                                                                                                                                                                                                                                                                                                                                  | Source                                                     |
|--------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 13 | v2.3.0  | Subagents always run in the background and report to the parent when idle; the TUI summarizes tool calls and thoughts into one collapsible row by default (`session.verbosity`); experimental `mcp_events` and `shell_timeout_background` flags; providers can present a client certificate (`settings.tls`); GitHub Copilot Auto in the model picker | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⚠️ Codex v0.169.0: `codex exec` now keeps project configuration and MCP servers disabled in an untrusted
  directory, even with `--sandbox workspace-write`, and `--trust` saves project trust. The runner starts steps with
  `codex exec` (`core/scripts/lib/run-spec/setup/invocation.sh`) and passes no trust flag. If a step's checkout
  counts as untrusted, Codex steps lose the project's configuration and MCP servers. To verify in a session.
  [Releases](https://github.com/openai/codex/releases)
- ✅ Codex v0.169.0: "Yes, clear context and implement" now hands the full approved plan to the fresh session. Aide
  runs steps headless and hands plans over through spec files, so nothing changes.
  [Releases](https://github.com/openai/codex/releases)
- ✅ OpenCode v2.3.0: subagents always run in the background and report when idle (the agents page already said so
  on Nov 13). Aide's OpenCode installer installs no agents. [Releases](https://github.com/anomalyco/opencode/releases)
- ✅ Claude Code v2.1.325: a note to Claude when a sandboxed `git checkout`, `git stash` or autostash pull cannot
  update protected files such as `.claude`, and `/security-review` works in `--separate-git-dir` worktrees. Both
  touch how steps run in Aide's worktrees; no change needed. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Claude article "Building always-on agents": inbox, timers, memory, permissions and outbox for agents that wake
  on events, with a credential proxy and quick acknowledgement. Aide's scheduled runs and queue work the same way,
  and the article says nothing on specs, review or subagents. [Article](https://claude.com/resources/articles/building-always-on-agents)
- ℹ Claude Code hooks guide (watched, changed): the example for protecting `.env` and `.git` now says Claude can still
  change the files with shell commands and recommends `Edit` deny rules under `permissions.deny` and sandboxing; a
  failed HTTP hook blocks only when `onFailure: "block"` is set. The skill-authoring best-practices page, Claude Code
  best-practices page, Agent Skills specification and the model prompting pages changed only in blank lines and
  invisible characters. [Hooks guide](https://code.claude.com/docs/en/hooks-guide)
- ℹ X list: a Claude Code Stop hook that exits 2 sends Claude back to retry with the hook's stderr, while exit 1
  is non-blocking, and the retry stops after 8 rounds without a tool call
  [Post](https://x.com/lydiahallie/status/2121313048820617645); a thread on three levers for cutting review time
  on many agent PRs, starting with rounds of adversarial review
  [Post](https://x.com/BHolmesDev/status/2121256836703895578). Unverified, no action.
- ℹ Copilot CLI v1.0.111 and v1.0.112, Copilot changelog, OpenAI developer blog and GitHub blog: fixes and
  features that touch no installer or skill.

### 2026-11-13

Nov 13. All sources were fetched again. The X list was read fresh (518 posts for Nov 12 to Nov 13, all retained for
reading). Of the watched pages one changed in what it advises: the OpenCode agents page. Other changed pages only
reworded text or fixed examples.

**Claude Code (v2.1.323):**

| Date   | Version  | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Source                                                         |
|--------|----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Nov 12 | v2.1.323 | Code Mode (experimental, opt-in): Claude writes JavaScript to call its tools. `engines["claude-code"]` in `plugin.json`: plugins outside their stated version range are not installed, updated or loaded. `claude plugin validate` type-checks a plugin's TypeScript hooks module. Start-up warning for Bash allow rules with `*` in a variable's value, such as `Bash(PORT=* npm run dev)`. `CLAUDE_CODE_DISABLE_AGENT_PROGRESS_SUMMARIES=1` turns off subagent progress summaries. A progress heartbeat every 30 seconds while hooks run long in `claude -p`. | [Releases](https://github.com/anthropics/claude-code/releases) |

**GitHub Copilot CLI (v1.0.110 stable; v1.0.111-0 the newest pre-release):**

| Date   | Version    | News                                                                                                                                                                                                                                         | Source                                                     |
|--------|------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 12 | v1.0.110   | Stable: experimental masked dialog for git, ssh and sudo password prompts from agent commands; `/compact` respects the session AI credit limit; the `/` picker no longer runs a skill for a word its description hides in an escape sequence | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 13 | v1.0.111-0 | Pre-release: regular expressions in enterprise-managed Shell, Bash and PowerShell permission rules; `--host-allow-session-creation` lets remote clients create sessions on a CLI host for one launch                                         | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (v0.168.0 stable; v0.171.0-alpha.1 the newest pre-release):**

| Date   | Version  | News                                                                                                                                                                                                                                                 | Source                                               |
|--------|----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------|
| Nov 13 | v0.168.0 | Model provider picker under Sessions; `features.tui_workspace` side conversation; `tui.notification_method = "osc777"`; Codex warns when `features.multi_agent` is explicitly configured and points to `agents.enabled` for disabling subagent tools | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.7):**

| Date   | Version | News                                                                                                                                                                                                          | Source                                     |
|--------|---------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------|
| Nov 12 | —       | No release of the main tool since Nov 12. Changelog: GitHub Copilot Auto in the model picker; breaking change for code importing `@opencode/ai` (`ImageResponse.image` is removed, read `response.images[0]`) | [Changelog](https://opencode.ai/changelog) |

**Relevance for aide:**

- ✅ OpenCode agents page (watched, changed): subagents "always run in the background: the parent receives a report
  when a child goes idle, and again after each later round of work". The page said before that they ran in the
  foreground or the background. Aide's installer for OpenCode installs no agents, so nothing breaks.
  [Page](https://opencode.ai/docs/agents)
- ✅ Codex v0.168.0: `features.multi_agent` is now warned about and replaced by `agents.enabled` for turning subagent
  tools off. Aide's installers and docs do not set either key. [Releases](https://github.com/openai/codex/releases)
- ✅ Claude Code v2.1.323: `engines["claude-code"]` in `plugin.json`. Aide installs skills and rules, not a plugin,
  so no action. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ GitHub, "Build once, run on any agent: A practical guide to agent skills": skills in reviewable files that work
  across hosts, with tools, context and permissions staying host-specific. This is how Aide shares one set of skills
  across four tools. [Article](https://github.blog/ai-and-ml/github-copilot/)
- ℹ Claude Code hooks guide and best-practices page (watched, changed): the prettier hook example now reads the path
  into a variable and quotes it (`--ignore-unknown "$f"`) instead of piping to `xargs`; the Fable 5.1, Fable 5.2,
  Haiku 5.5 and Opus 5.5 prompting pages changed in wording and clarifications about thinking blocks and the prompt
  cache. No change to what they advise.
  [Hooks guide](https://code.claude.com/docs/en/hooks-guide)
- ℹ Anthropic: self-hosted Claude Managed Agents; OpenAI developer blog: "Securing persistent agents like OpenClaw
  at OpenAI". Neither touches Aide's skills or installers.
  [Claude blog](https://claude.com/blog/), [OpenAI blog](https://developers.openai.com/blog)
- ℹ X list: an agent reviews its own code as a subagent before a person looks, so the reviewer sees the scope and
  which parts need the closest look [Post](https://x.com/BHolmesDev/status/2120894454798409836); one report that
  agents that spawn subagents on their first turn made the task cost about 8x more
  [Post](https://x.com/AdamHoltererer/status/2120986882301473041). Unverified opinions, no action.
- ℹ Copilot CLI v1.0.110 and v1.0.111-0, Codex's other notes and OpenCode's changelog: fixes and features that touch
  no installer or skill. [Copilot](https://github.com/github/copilot-cli/releases)

### 2026-11-12

Nov 12. All sources were fetched again. The X list was read fresh (520 posts collected for Nov 11 to Nov 12, all
retained for reading; most repeat the Fable 5.2 findings logged on Nov 11). Of the watched pages one changed in
advice: the general prompting best-practices page.

**Claude Code (v2.1.322):**

| Date   | Version | News                                                                                                    | Source                                                         |
|--------|---------|---------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Nov 12 | —       | No Claude Code release after v2.1.322 (the fetch answered "No release since 2026-11-11")                | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 12 | —       | Anthropic news still leads with "Introducing Claude Fable 5.2 and Claude Mythos 5.2" (already reviewed) | [News](https://www.anthropic.com/news)                         |

**GitHub Copilot CLI (v1.0.109 stable; v1.0.110-3 the newest pre-release):**

| Date   | Version    | News                                                                                                                                                                                                       | Source                                                     |
|--------|------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 11 | v1.0.110-2 | Pre-release: `/compact` respects the session AI credit limit; `/session prune` skips sessions open in other processes; an invalid settings.json no longer erases other plugin and marketplace settings     | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 12 | v1.0.110-3 | Pre-release: the `/` command picker no longer runs a skill for a word its description hides in an escape sequence; `/mcp add` and `/mcp edit` keep the existing MCP configuration when the file is invalid | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (v0.167.2 stable; v0.170.0-alpha.2 pre-release):**

| Date   | Version  | News                                                                                                                                                 | Source                                               |
|--------|----------|------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------|
| Nov 11 | v0.167.2 | Stable: tool updates sent incrementally by default on Google Cloud Vertex AI; opt out with `incremental_tools_legacy_gcp = false` under `[features]` | [Releases](https://github.com/openai/codex/releases) |
| Nov 12 | —        | v0.170.0-alpha.1 and alpha.2 are pre-releases                                                                                                        | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.7):**

| Date   | Version | News                                                                                        | Source                                                     |
|--------|---------|---------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 11 | —       | Only a process-daemon package release (opencode-pty 0.5.2); no new release of the main tool | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ✅ Claude prompting best-practices page (watched, changed): a new block for system prompts of agents that handle
  payments, account numbers or other people's records. It says to never send a payment itself, to say a check was
  done only if a tool result in the session showed it, to keep the documented figures as the main version, and not to
  send a message in a person's name without approval. It adds that the block guides and does not enforce, so a person
  should approve each call to a tool that can move money. Aide handles no payments; the "claim a check only if a tool
  result showed it" line matches how the step skills report test results.
  [Page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- ℹ X list: a `/merge-risk` skill run as a last step before a PR (strips unaligned changes, splits high-impact
  changes) [Post](https://x.com/BHolmesDev/status/2120637765436297507); the Fable 5.2 posts from Nov 11 are repeated
  and already reviewed.
- ℹ Copilot CLI v1.0.110-2 and -3 (pre-releases), Codex v0.167.2 and OpenCode's daemon package: fixes and a Vertex AI
  opt-out; nothing that touches Aide's installers or skills.
  [Copilot](https://github.com/github/copilot-cli/releases), [Codex](https://github.com/openai/codex/releases)

### 2026-11-11

Nov 11. All sources were fetched again at 20:15. Since the earlier fetch the only new releases are Codex
pre-releases (v0.169.0-alpha.10 and alpha.11, v0.167.0-alpha.4.2); no Claude Code, Copilot CLI or OpenCode release
came. The OpenAI developer blog's newest posts are Nov 10 (voice agents) and Nov 9 (a game example), and Artificial
Analysis shows no figures for the harnesses. Of the watched pages, `agents.md` changed in star counts only. The X
list digest of Nov 11 was read (posts from 20:02 on Nov 10 to 17:00 on Nov 11); a second collection that morning
failed with `IncompleteRead`, and the digest of Nov 10 was unreadable (Chrome not connected).

**Claude Code (v2.1.322):**

| Date   | Version | News                                                                                                                                                                               | Source                                                         |
|--------|---------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Nov 10 | —       | Claude Code v2.1.322 is the newest release; nothing newer than the previous review's rows                                                                                          | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 11 | —       | Anthropic news: "Introducing Claude Fable 5.2 and Claude Mythos 5.2" (now dated Nov 11), also the Claude blog's Nov 10 posts on Whiteboards, Sheets and apps opening inside Claude | [News](https://www.anthropic.com/news)                         |

**GitHub Copilot CLI (v1.0.109 stable; v1.0.110-1 the newest pre-release):**

| Date   | Version    | News                                                                                                                                                                                                                                                          | Source                                                     |
|--------|------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 10 | v1.0.109   | Stable: Claude Fable 5.2 in the model picker; CIDR ranges in sandbox host rules; in ACP mode a preToolUse hook's `ask` now asks the client                                                                                                                    | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 10 | v1.0.110-0 | Pre-release: experimental masked dialog for git, ssh and sudo password prompts from agent commands (`/experimental on`); `copilot -p` honors a trusted repository's `includeCoAuthoredBy` setting; hook changes saved in `/settings` apply to the next prompt | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 10 | v1.0.110-1 | Pre-release: a session reopened with `--resume` is marked in use at once, so `copilot -p --resume` and a second window no longer write into it; plugin settings kept when settings.json is invalid                                                            | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 10 | —          | Changelog: "Gemini 4 Carbon in GitHub Copilot"                                                                                                                                                                                                                | [Changelog](https://github.blog/changelog/label/copilot/)  |

**OpenAI Codex CLI (v0.167.1 stable; v0.169.0-alpha.11 pre-release):**

| Date   | Version  | News                                                                                                         | Source                                               |
|--------|----------|--------------------------------------------------------------------------------------------------------------|------------------------------------------------------|
| Nov 10 | v0.167.1 | Stable patch release with no notes besides the changelog link; v0.169.0-alpha.9 to alpha.11 are pre-releases | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.7):**

| Date | Version | News                                                 | Source                                                     |
|------|---------|------------------------------------------------------|------------------------------------------------------------|
| —    | —       | No release after v2.2.7 of Nov 10 (already reviewed) | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⭐ Prompting Claude Fable 5.2 (watched, changed; the page was rewritten and expanded): a sentence saying the model
  owns the codebase made it consolidate duplicated code in about 75 percent of runs against under 10 percent without
  it, but output tokens rose 70 to 80 percent with changes nobody asked for. The page also says a scope rule such as
  "No drive-by refactors, renames or cleanups" does not cancel that sentence (the model still consolidated in more than
  half of runs). Aide's rule `llm-discipline.md` ("Surgical changes") and the step skills' prompts push the other
  way: leave adjacent code alone. [Page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- ⭐ X list, @Voxyz_ai (Nov 11, 15:00): Anthropic's one-sentence test in AGENTS.md or CLAUDE.md ("This codebase is
  yours…") made Fable 5.2 merge duplicate code about half the time against under 1 in 10, at about 1.5x output tokens,
  with changes left out of its summary. It pulls against the surgical-changes rule in `llm-discipline.md`; the same
  finding is in the Fable 5.2 prompting page above. [Post](https://x.com/Voxyz_ai/status/2120532001098813530)
- ⚠️ X list, @Voxyz_ai (Nov 11, 13:00): the Fable 5.2 guide warns that rules written for earlier models (delegate to
  subagents, think less, hard-coded "never", vague approval rules) now backfire; one "never retry" note cut retries
  from nearly every time to about 4 in 10. Aide's rules and skills carry such lines and should be gone through.
  [Post](https://x.com/Voxyz_ai/status/2120501801313267818)
- ✅ X list: Fable 5.2 found more real issues on high effort (12) than xhigh (10) in two PR reviews, only two PRs
  [Post](https://x.com/Voxyz_ai/status/2120562255632781662); Anthropic's guide for choosing between Fable 5.2 and
  Opus 5.5 orders the steps as add a check, raise effort, then switch model
  [Post](https://x.com/alex_prompter/status/2120547371411251252); ChatGPT Business plans can now sign in to OpenCode
  [Post](https://x.com/BHolmesDev/status/2120277070723076215); Meta's AutoRefine checks LLM code judges against test
  and merge outcomes [Post](https://x.com/omarsar0/status/2120253922933956644).
- ℹ X list: a short AGENTS.md cut tokens 36 percent across 18 runs; review before a PR is opened; shared team skills;
  Expo's Exact controls the clock for UI tests; open the test file first in an agent's PR; a "home repo" of skills
  across repos; a "software factory" as workflows in code.
- ✅ Same page: a token budget shown to the model in the prompt raises cost at high and xhigh with no gain; "answer
  directly without deliberating" no longer lowers thinking on Fable 5.2 (lower the effort instead); a "never"
  instruction is read as absolute, so write "ask before deleting files"; standing "delegate" lines in skills and agent
  files should be reviewed, since subagents can be a large part of a session's cost; effort `high` is the API default
  and gives most of the gain. Touches the runner's effort settings and the step skills.
  [Page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- ✅ Copilot CLI v1.0.110-1: a resumed session is marked in use at once, so `copilot -p --resume` and a second window
  no longer write into the same session. Relevant if the runner resumes a Copilot session.
  [Releases](https://github.com/github/copilot-cli/releases)
- ✅ GitHub, "Beyond code generation: A developer's guide to agentic engineering": plan, write, review and investigate
  with Copilot, and what still needs human judgment. Listed on the blog; not read in full, touches the phases of a spec.
  [Page](https://github.blog/ai-and-ml/github-copilot/)
- ℹ Copilot CLI v1.0.109 (stable): Claude Fable 5.2 in the model picker, CIDR sandbox host rules. v1.0.110-0:
  `includeCoAuthoredBy` is honored by `copilot -p`; an experimental masked dialog answers password prompts.
  "Gemini 4 Carbon" is in Copilot. [Releases](https://github.com/github/copilot-cli/releases)
- ℹ Codex v0.167.1 patch without notes; no OpenCode release. The prompting pages for Fable 5.1, Haiku 5.5, Opus 5.5,
  Sonnet 5.5 and the general best-practices page changed in wording and links to migration guides only.
  [Codex](https://github.com/openai/codex/releases)

### 2026-11-10

Nov 10. All sources were fetched. Nothing new in the Codex changelog (newest entry Nov 6) or the OpenAI developer blog
(newest post Nov 9, a game-building example). Artificial Analysis shows no figures for the harnesses. Of the watched
pages, `agents.md` changed in a star count only, and `opencode.ai/docs/rules` in page navigation and copy buttons only.
The X list digest of Nov 10 could not be read: the machine's Chrome was not connected (the only connected browser
showed "aide -board — not reachable"). The digest of Nov 9 was read in the previous review.

**Claude Code (v2.1.322):**

| Date   | Version  | News                                                                                                                                                                                                                                                                                                                                                        | Source                                                         |
|--------|----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Nov 10 | v2.1.322 | Added fast mode on Vertex in the global, us and eu regions, falling back to standard speed if Vertex refuses it                                                                                                                                                                                                                                             | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 9  | v2.1.321 | Added Claude Fable 5.2 (`claude-fable-5-2`), now the default Fable model: 1M context, $8/$40 per Mtok, $0.20/Mtok cache reads                                                                                                                                                                                                                               | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 9  | v2.1.321 | Added `--settings <file>` to `claude remote-control`, applied to every session it starts                                                                                                                                                                                                                                                                    | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 9  | v2.1.321 | Security fixes: MCP OAuth requests no longer send refresh tokens to another host on a redirect; a read-only Bash command no longer runs outside the sandbox without a prompt; Bash permission checks no longer judge a file write from the wrong folder; deny rules and protected-file prompts now apply to the file a `cp` or `mv` into a directory writes | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 9  | v2.1.321 | Fixed hooks: a PreToolUse hook's `ask` is no longer lost when another hook's `defer` finishes first; a large hook output no longer points Claude to another hook's output file                                                                                                                                                                              | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 9  | v2.1.321 | Fixed project skills, commands and agents staying missing after their folder was removed and came back mid-session (for example with `git stash`), and disappearing from the menu after entering a worktree                                                                                                                                                 | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 9  | v2.1.321 | Fixed the git status given to Claude at session start reading as clean when `git status` failed, and showing the first file as staged when it was not                                                                                                                                                                                                       | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 9  | v2.1.321 | Fixed `claude -p` telling Claude that background commands get 30 minutes when they are stopped after 10; fixed fast mode losing replies when fast serving is rate-limited (it now tries standard speed on the same model first)                                                                                                                             | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 10 | —        | Anthropic news: "Introducing Claude Fable 5.2 and Claude Mythos 5.2", "Our most capable models for daunting technical work"                                                                                                                                                                                                                                 | [News](https://www.anthropic.com/news)                         |

**GitHub Copilot CLI (v1.0.108 stable; v1.0.109-1 the newest pre-release):**

| Date   | Version    | News                                                                                                                                                                                                                                                                                                                                                               | Source                                                     |
|--------|------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 10 | v1.0.109-1 | Added Claude Fable 5.2 to the model picker; IPv4/IPv6 CIDR support for sandbox host allow and deny rules; sandbox path settings accept environment variables; in ACP mode a preToolUse hook that answers ask now asks the client instead of denying                                                                                                                | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 9  | v1.0.109-0 | Read-only shell scripts ask less often, while scripts that change git refs or read files through hidden paths are always reviewed; text typed after `/init` now reaches the model as guidance                                                                                                                                                                      | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 9  | v1.0.108   | `disabledSkills`, `skills.disable` and `skills.enable` now match a skill name in any letter case; a path in a prompt such as `/docs/setup.md` no longer loads a skill named `docs`; `copilot help config` now names the `.claude/rules` files and `.claude/settings.json` the CLI reads; a `.github/mcp.json` is ignored when the same directory has a `.mcp.json` | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 9  | —          | Changelog: "Claude Fable 5.2 in GitHub Copilot"                                                                                                                                                                                                                                                                                                                    | [Changelog](https://github.blog/changelog/label/copilot/)  |

**OpenAI Codex CLI (v0.167.0 stable; v0.169.0-alpha.7 pre-release):**

| Date | Version | News                                                                                                                                                 | Source                                               |
|------|---------|------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------|
| —    | —       | No release since Nov 9 other than pre-releases (v0.169.0-alpha.6 and alpha.7, v0.167.0-alpha.4.1); the changelog's newest entry is v0.167.0 of Nov 6 | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.7):**

| Date   | Version | News                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Source                                                     |
|--------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 10 | v2.2.7  | GitHub Copilot **Auto** in the model picker; remote MCP servers that rotate refresh tokens no longer sign you out; `read` takes a negative `offset` and suggests close file names; shell results end with `Exit code: N`; Markdown agents whose description starts with a bracketed tag now load, and agent discovery skips `node_modules`. Breaking: `ImageResponse.image` removed from `@opencode/ai`; fewer SDK endpoints wait for plugins to load | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⭐ Claude Fable 5.2 (`claude-fable-5-2`) is out and is the default Fable model in Claude Code from v2.1.321; Copilot
  CLI lists it in its model picker from v1.0.109-1. `docs/AI_SUPPORT_MATRIX.md` names Fable 5.1 as the default Fable
  in its models table and in the Copilot row, and the dashboard tests and `docs/ROADMAP.md` (context window table)
  still name Fable 5.1. Check what the dashboard's settings page and model discovery do with the new id.
  [Claude Code](https://github.com/anthropics/claude-code/releases),
  [Anthropic](https://www.anthropic.com/news),
  [Copilot](https://github.blog/changelog/label/copilot/)
- ⭐ Prompting Claude Fable 5.2 (new watched page): the model sometimes ends a long turn before the work is done, more
  at low and medium effort, and the page gives a "Finishing work" system prompt text for it; it also says to keep
  approval rules and instructions written for Fable 5.1 or Opus 5.5 under review, to state who owns the code, to set
  expectations for subagents, and that Fable 5.2 enforces the thinking-block prefix check on every account, so
  prompt changes belong in new conversations or the newest turn. Touches the step skills' prompts and the runner's
  resume of a session. [Page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)
- ⚠️ Claude Code v2.1.321 fixes several permission and sandbox bypasses (a read-only Bash command outside the sandbox
  without a prompt, a wrongly judged write folder, deny rules not applied to `cp` and `mv` into a directory) and a
  PreToolUse `ask` lost to another hook's `defer`. The runner runs unattended with hooks and a sandbox; verify the
  installed version is at least v2.1.321. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Claude Code v2.1.321: project skills, commands and agents that vanished when their folder was removed and came
  back (`git stash`) or after entering a worktree now return. Aide's steps run in worktrees. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Claude Code v2.1.321: `claude -p` no longer says background commands get 30 minutes when they stop after 10; the
  git status given at session start reads as unavailable when `git status` fails. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ `code.claude.com/docs/en/best-practices` (watched, changed): Claude Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5
  default to medium effort; Fable is selected with `/model fable`, now pointing at 5.2.
  [Page](https://code.claude.com/docs/en/best-practices)
- ✅ Claude prompting best practices and the Fable 5.1 page (watched, changed): Fable 5.2 and Mythos 5.2 added to the
  model list; the 5.1 page now says a request that sends back an invalid thinking block gets a 400 error on every
  account on 5.2. [Page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- ✅ Copilot CLI v1.0.108: skill names in `disabledSkills`, `skills.disable` and `skills.enable` match in any letter
  case, and `copilot help config` names the `.claude/rules` instruction files and `.claude/settings.json` the CLI
  reads, which fits how Aide's Claude rules are shared with Copilot. [Releases](https://github.com/github/copilot-cli/releases)
- ✅ Copilot CLI v1.0.109-1: in ACP mode a preToolUse hook that answers ask now asks the client instead of denying;
  sandbox host rules accept CIDR ranges. [Releases](https://github.com/github/copilot-cli/releases)
- ✅ Anthropic, Nov 9, "Safely scaling multi-agent teams with Claude Fable 5.2": 1,000 agents with a shared database
  and layered safety controls; not read in full, touches the loops and subagent use in `docs/AGENTS_AND_LOOPS.md`.
  [Page](https://claude.com/resources/articles)
- ✅ Hooks guide (watched, changed): a mod can approve a call a PreToolUse hook blocked only on a machine without managed
  settings and without a `managed-mcp.json`; wording of the condition changed, the rule did not.
  [Page](https://code.claude.com/docs/en/hooks-guide)
- ℹ OpenCode v2.2.7: Copilot Auto in the model picker, MCP login stability, `read` with a negative offset, Markdown agents
  with a bracketed description tag load. The `@opencode/ai` `ImageResponse.image` removal does not touch Aide.
  [Releases](https://github.com/anomalyco/opencode/releases)
- ℹ Claude Code v2.1.322 fast mode on Vertex; GitHub blog and Anthropic posts on Xcode, JetBrains Air and drug
  development have no bearing on Aide.
- ℹ X list: the digest of Nov 10 could not be read (Chrome not connected), so the day has a gap.

### 2026-11-09

Nov 8 – Nov 9. All sources were fetched. Nothing new on the OpenAI developer blog (newest post Oct 14); Artificial
Analysis shows no figures for the harnesses. Of the watched pages, `agents.md`, `opencode.ai/docs/skills` and `opencode.ai/docs/agents` changed in star
counts and page navigation only. The X list digest of Nov 9 was read.

**Claude Code (v2.1.319):**

| Date | Version | News                                                                                                                             | Source                                 |
|------|---------|----------------------------------------------------------------------------------------------------------------------------------|----------------------------------------|
| —    | —       | No release since Nov 8 (latest v2.1.319). Anthropic news still lists Opus 5.5, Sonnet 5.5 and Haiku 5.5; nothing new beyond them | [News](https://www.anthropic.com/news) |

**GitHub Copilot CLI (v1.0.107 stable; v1.0.108-1 the newest pre-release):**

| Date | Version | News                                                                                              | Source                                                     |
|------|---------|---------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| —    | —       | Nothing newer than v1.0.108-1 (Nov 7, pre-release); the Copilot changelog's newest entry is Nov 6 | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (v0.167.0 stable; v0.169.0-alpha.3 pre-release):**

| Date | Version | News                                                                   | Source                                               |
|------|---------|------------------------------------------------------------------------|------------------------------------------------------|
| —    | —       | No release since Nov 8 (stable v0.167.0, pre-release v0.169.0-alpha.3) | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.6):**

| Date | Version | News                                                                                                                                                                                                                                                                                                                                | Source                                     |
|------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------|
| —    | —       | No release since Nov 8 (latest v2.2.6). The changelog page, which has no dates, lists shared MCP connections (pooling one connection per MCP server across projects), `opencode run -w` / `--worktree=<name>` to start a scripted run in a new git worktree, and `opencode run --archived` to keep CI sessions out of session lists | [Changelog](https://opencode.ai/changelog) |

**Relevance for aide:**

- ✅ GitHub blog, undated, featured on the Copilot page: "Beyond code generation: A developer's guide to agentic
  engineering" on planning, writing, reviewing and investigating production issues with Copilot. Touches the
  analyze, implement and review steps; not read in full. [Page](https://github.blog/ai-and-ml/github-copilot/)
- ✅ X list, @theo, Nov 9: runs Codex (Sol) to review the same change that Opus reviews in parallel. A second-model
  review pass is a pattern Aide does not have; the digest proposes checking `docs/AGENTS_AND_LOOPS.md` and a ROADMAP
  idea with a cost note. [Post](https://x.com/theo/status/2119633418187333636)
- ✅ X list, @PawelHuryn, Nov 9: skills that let one harness (Codex, Grok or Claude) drive another as a headless
  subagent, with session resume and an isolation mode. Same ground as Aide's multi-tool steps; compare with
  `core/scripts/aide-run-spec`. [Post](https://x.com/PawelHuryn/status/2119557516426158169)
- ✅ X list, @PawelHuryn, Nov 9: most subagent problems are delegation failures; give the delegate the why, since it
  starts with nothing but what it is handed. Check that the steps' subagent briefs state the goal and what is ruled
  out. [Post](https://x.com/PawelHuryn/status/2119335455271321910)
- ✅ X list, @Voxyz_ai, Nov 9: says Anthropic published an engineering post on how Claude slims down and corrects its
  own memory; only reported second-hand, the post itself was not found.
  [Post](https://x.com/Voxyz_ai/status/2119414635485130801)
- ✅ X list, @Voxyz_ai and @atmoio, Nov 9: "grep before reading a whole file" for AGENTS.md, and one instruction to
  build cleanly and modularly instead of an AGENTS file. Aide's `.claude/CLAUDE.md` and the `llm-discipline` rule
  already say both. [Post](https://x.com/Voxyz_ai/status/2119535433969500172)
- ✅ X list, @sermakarevich, Nov 9: cheat sheets on agent engineering, including skill evals; compare with
  `docs/REPLAY.md`. [Post](https://x.com/sermakarevich/status/2119407942696878411)
- ℹ X list: @maria_rcks quotes an OpenAI Developers teaser that says only "Tomorrow."; @theo on writing a guide for
  MCP and on agents being bad at building tools; @somi_ai on agents writing a formal spec per subsystem; @poteto on
  state machines as verification skills; @omarsar0 on not relying on someone else's harness and on queues and memory
  for fewer touchpoints with agents.

### 2026-11-08

Nov 7 – Nov 8. Not read: the OpenAI developer blog (newest post Oct 14), Artificial Analysis (no figures for the
harnesses). Of the watched pages, `agents.md` changed in star counts only; `code.claude.com/docs/en/hooks-guide`
changed in what it advises (see relevance). The X list digest of Nov 8 was read; its posts from Nov 7 were already
in the previous review.

**Claude Code (v2.1.319):**

| Date | Version | News                                                                                                                                            | Source                                 |
|------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------|
| —    | —       | No release since Nov 7 (latest v2.1.319). Anthropic news dates Opus 5.5, Sonnet 5.5 and Haiku 5.5 as Nov 8 (the Nov 7 review had them as Nov 7) | [News](https://www.anthropic.com/news) |

**GitHub Copilot CLI (v1.0.107 stable; v1.0.108-1 the newest pre-release):**

| Date | Version | News                                                                                              | Source                                                     |
|------|---------|---------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| —    | —       | Nothing newer than v1.0.108-1 (Nov 7, pre-release); the Copilot changelog's newest entry is Nov 6 | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (v0.167.0 stable; v0.169.0-alpha.3 pre-release):**

| Date  | Version          | News                                             | Source                                               |
|-------|------------------|--------------------------------------------------|------------------------------------------------------|
| Nov 7 | v0.169.0-alpha.3 | Pre-release with no notes; stable stays v0.167.0 | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.6):**

| Date | Version | News                                   | Source                                                     |
|------|---------|----------------------------------------|------------------------------------------------------------|
| —    | —       | No release since Nov 7 (latest v2.2.6) | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⚠️ Claude Code hooks guide changed: a `PermissionRequest` hook that returns `"behavior": "allow"` for a tool that
  needs user interaction, such as `ExitPlanMode`, now also needs `updatedInput` (the tool's own input), or Claude Code
  ignores the allow and still shows the prompt. The examples now use `jq` to echo `.tool_input` back. Aide installs
  no `PermissionRequest` hook, so nothing breaks; use this form if one is added.
  [Page](https://code.claude.com/docs/en/hooks-guide)
- ⚠️ X list, @PawelHuryn, Nov 8: claims Claude Code does not always gitignore `.claude/settings.local.json` as
  Anthropic says. Aide keeps `AIDE_BOARD_HOST` in that file; Aide's own `.gitignore` already lists it, but the
  projects Aide installs into are not checked. [Post](https://x.com/PawelHuryn/status/2119190587609841809)
- ⚠️ X list, @shanemelaugh, Nov 8: claims Opus 5.5 reasoning changed sharply from Nov 3 with the model name unchanged;
  @somi_ai and @theo point out the chart counts how thinking text is worded, not pass rates. Unverified; compare
  Aide's step outcomes before and after Nov 3 before acting.
  [Post](https://x.com/shanemelaugh/status/2119192075505893695)
- ✅ X list, @AdamHoltererer, Nov 8: Max-effort Claude Code turns are stopped more and error more; xhigh works well.
  Bears on the effort a step sets. [Post](https://x.com/AdamHoltererer/status/2119067327106871694)
- ✅ X list, @Voxyz_ai, Nov 8: claims `claude --model sonnet --advisor opus` runs the main session on Sonnet 5.5 with
  Opus on call; not seen in the changelog, verify with `claude --help`.
  [Post](https://x.com/Voxyz_ai/status/2119082454120337491)
- ✅ X list, @_khrus, Nov 8: "deepen modules and simplify interfaces" as the best anti-slop prompt; compare with the
  `aide-untangle` skill. [Post](https://x.com/_khrus/status/2118971805885239777)
- ℹ X list: @AdamHoltererer measured GPT-6.1 Terra slower in Codex since Nov 1; @mattpocockuk notes the Thoughtworks
  Technology Radar now covers markdown files as a technique; MCPHallu benchmark: MCP agents rarely say a task is
  impossible (@dair_ai).

### 2026-11-07

Nov 6 – Nov 7. Not read: the Copilot releases page past the notes of v1.0.108-0 and v1.0.107 (read in the file only in part), the OpenAI developer blog (no post newer than Oct 14), Artificial Analysis (the page holds no figures for the harnesses). Of the watched pages, `agents.md` changed in star counts only and the prompting best-practices page in spacing only; the OpenCode skills and agents pages were rewritten (see relevance).

**Claude Code (v2.1.319):**

| Date  | Version  | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Source                                                         |
|-------|----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Nov 6 | v2.1.319 | `permissions.denyInsteadOfPrompting` denies a call that would wait on a permission prompt and the turn continues; `claude -p` now exits 1 in auto mode when actions were refused for lack of a safety check; auto mode without server access asks or denies (`CLAUDE_CODE_AUTO_MODE_SERVER=0` keeps the built-in classifier); MCP tasks move to the background (`CLAUDE_CODE_DISABLE_MCP_TASK_BACKGROUND`); `CLAUDE_CODE_DISABLE_FEATURE_FLAGS`; `/tasks` lists finished subagents; Bash deny/ask rules no longer miss quoted commands | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 7 | —        | Anthropic news dates Claude Opus 5.5, Sonnet 5.5 and Haiku 5.5 as Nov 7 (Opus 5.5: leads in agentic coding, 40% cheaper than Opus 5 on typical workloads)                                                                                                                                                                                                                                                                                                                                                                              | [News](https://www.anthropic.com/news)                         |

**GitHub Copilot CLI (v1.0.107 stable; v1.0.108-1 the newest pre-release):**

| Date  | Version        | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Source                                                     |
|-------|----------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 6 | v1.0.107       | Stable (Nov 6 notes in the releases file)                                                                                                                                                                                                                                                                                                                                                                                                                                                          | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 7 | v1.0.108-0, -1 | Pre-releases: Autopilot with Assisted Permissions no longer stops for permission prompts; managed plugin assignments with `defaultEnabled` activate plugins; `copilot help config` names the `.claude/rules` and `.claude/settings.json` files it reads; `disabledSkills` matches skill names in any letter case; a warning when a custom agent's skills are missing; MCP deny rules match the server's advertised tool name; a path such as `/docs/setup.md` no longer loads a skill named `docs` | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (v0.167.0 stable; v0.169.0-alpha.2 pre-release):**

| Date  | Version          | News                                             | Source                                               |
|-------|------------------|--------------------------------------------------|------------------------------------------------------|
| Nov 6 | v0.169.0-alpha.2 | Pre-release with no notes; stable stays v0.167.0 | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.6):**

| Date  | Version | News                                                                                                                                                                                                                                        | Source                                                     |
|-------|---------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 6 | v2.2.6  | Opt-in MCP connection sharing (`pool: true`); `opencode run -w` starts the session in a new git worktree; `opencode run --archived`; `opencode run` waits for background jobs and SIGTERM exits 143; webfetch rejects URLs with credentials | [Releases](https://github.com/anomalyco/opencode/releases) |
| —     | —       | Docs: the skills and agents pages are rewritten for OpenCode 2 (see relevance)                                                                                                                                                              | [Skills](https://opencode.ai/docs/skills)                  |

**Relevance for aide:**

- ⚠️ OpenCode docs, skills page rewritten for OpenCode 2: the path decides a skill's ID and the frontmatter `name` is
  only a display label; `.claude/skills` and `.agents/skills` are still scanned, a skill without a `description` is not
  advertised, and `disable-model-invocation: true` hides a skill from the model. Aide's skills keep `name` equal to
  the folder and carry a description, so nothing breaks; verify once on an OpenCode 2 install.
  [Page](https://opencode.ai/docs/skills)
- ✅ OpenCode docs, agents page rewritten: Markdown agents use `permissions` as a list and the old v1 frontmatter is
  deprecated. Aide installs no OpenCode agents, so it is not touched. [Page](https://opencode.ai/docs/agents)
- ⚠️ Claude Code v2.1.319: `claude -p` now exits 1 in auto mode when actions were refused because no safety check was
  available, and auto mode without server access asks or denies instead of using the built-in classifier. The runner
  starts headless steps, so check that a step run this way is read as failed and not as done.
  [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Claude Code v2.1.319: `permissions.denyInsteadOfPrompting` denies a call that would wait on a prompt and lets the
  turn continue; fits headless steps. Bash deny/ask rules no longer miss commands written with quoted words.
  [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Copilot CLI v1.0.108-0: `copilot help config` names the `.claude/rules` and `.claude/settings.json` files the CLI
  reads, and skill names in `disabledSkills` match in any letter case.
  [Releases](https://github.com/github/copilot-cli/releases)
- ✅ X list, @AdamHoltererer, Nov 7: in T3 Code telemetry Opus 5.5 fails twice as many turns on max reasoning as on
  high, and /fast is about 25% faster for 2.5x the usage. Bears on the effort a step sets.
  [Post](https://x.com/AdamHoltererer/status/2118871687848477030)
- ✅ X list, @somi_ai, Nov 7: a slide from Anthropic says "verify twice" prompts raised cost 48% with no gain in
  accuracy; filler such as "be thorough" is prompt debt. Touches the wording of skills and runner prompts.
  [Post](https://x.com/somi_ai/status/2118913468208402603)
- ✅ X list, @zachlloydtweets, Nov 7: `/merge-risk` grades the risk of a pull request; Aide grades a change in analyze
  but not at landing. [Post](https://x.com/zachlloydtweets/status/2118808092066672933)
- ℹ Anthropic news: Opus 5.5, Sonnet 5.5, Haiku 5.5 dated Nov 7; the Codex changelog and releases show nothing new
  beyond v0.167.0; the Copilot blog shows no new article on agents; X list: Claude Code cloud sessions save a repo's
  environment (@ClaudeDevs), agent memory as plain .md files (@PawelHuryn).

### 2026-11-06

Nov 5 – Nov 6. Not read: the Copilot releases page past what the fetch held (the notes of v1.0.106 were read in full
from the file, the pre-releases only in part), the OpenAI developer blog (no post newer than Oct 14), Artificial
Analysis (the page holds no figures for the harnesses). Of the watched pages, `agents.md` changed in star counts only,
`code.claude.com/docs/en/hooks-guide` gained the `auth_storage_failure` notification matcher (v2.1.288 or later), and
the prompting best-practices page and three Anthropic engineering articles changed in wording and chapter labels only.

**Claude Code (v2.1.318, no newer release):**

| Date  | Version | News                                                                                                                                             | Source                                                         |
|-------|---------|--------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| —     | —       | No Claude Code release after v2.1.318 of Nov 4                                                                                                   | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 6 | —       | Anthropic news lists Claude Opus 5.5, Sonnet 5.5 and Haiku 5.5 (Opus 5.5: leads in agentic coding, 40% cheaper than Opus 5 on typical workloads) | [News](https://www.anthropic.com/news)                         |
| Nov 2 | —       | Claude blog: message threads in the Messages API, so a long-running agent sends the conversation once and only what is new after that            | [Blog](https://claude.com/blog/)                               |

**GitHub Copilot CLI (v1.0.106 stable):**

| Date  | Version  | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Source                                                     |
|-------|----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 6 | v1.0.106 | Stable. Adds `/code` (open the session in VS Code), a Fusion tier setting, GPT-6.1 Terra as a selectable model, a Sandbox extensions setting and `COPILOT_SESSION_CWD`; a hook file under `.github/hooks` that cannot be read or has an invalid entry is now reported with file and reason instead of skipped silently; plugin rules with `alwaysApply: false` stay out of the prompt until enabled in `/instructions`; `copilot login --device-code` refuses a cleartext `http://` host | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 5 | —        | Changelog: usage metrics API adds code review details and telemetry/version gaps                                                                                                                                                                                                                                                                                                                                                                                                         | [Changelog](https://github.blog/changelog/label/copilot/)  |

**OpenAI Codex CLI (v0.167.0 stable):**

| Date  | Version                      | News                                                                                                                                                                                                                                                                                                                                                   | Source                                               |
|-------|------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------|
| Nov 6 | v0.167.0                     | Stable. `codex agents --no-daemon` opens the agent command center; terminal session picker switches between connected backends; `gcp_setup_wizard` for Vertex AI; app-server README covers `[permissions.network]` and `prompt-user` command rules that need fresh human approval; automatic compaction accounts for output kept from failed responses | [Releases](https://github.com/openai/codex/releases) |
| Nov 5 | v0.168.0-alpha.3 to -alpha.7 | Pre-releases with no notes                                                                                                                                                                                                                                                                                                                             | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.5, no newer opencode release):**

| Date  | Version               | News                                                                                                                                                       | Source                                                     |
|-------|-----------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 5 | process-daemon-v0.5.0 | `@opencode/pty` 0.5.0 (protocol 8) published; no new `opencode` release after v2.2.5 of Oct 30                                                             | [Releases](https://github.com/anomalyco/opencode/releases) |
| —     | —                     | Changelog: percentage `compaction.buffer` (e.g. `"20%"`), a call to a tool named `bash` runs as shell, MCP stdio messages over 10 MiB no longer disconnect | [Changelog](https://opencode.ai/changelog)                 |

**Relevance for aide:**

- ⭐ X list, @zachlloydtweets, Nov 6: Warp measured adversarial code review in its software factory: cost up 140%, quality
  up 7.5% on its task set, "probably not" worth it except for important changes. Aide runs a review and a verify pass
  on its own steps, so the claim touches `core/skills/aide-implement/SKILL.md` and the review settings.
  [Post](https://x.com/zachlloydtweets/status/2118519684387512450)
- ✅ Copilot CLI v1.0.106: a hook file under `.github/hooks` that is unreadable or invalid is now reported instead of
  skipped silently; plugin rules with `alwaysApply: false` stay out of the prompt until enabled. Stable is now v1.0.106.
  [Releases](https://github.com/github/copilot-cli/releases)
- ✅ Codex v0.167.0: the app-server README now documents `prompt-user` command rules that require fresh human approval
  and managed network constraints under `[permissions.network]`; stable moved from v0.166.0.
  [Releases](https://github.com/openai/codex/releases)
- ✅ X list, @Voxyz_ai, Nov 6: says the official docs list three settings that stretch usage limits, besides the
  cheaper background subagent status line. Not checked against the docs here.
  [Post](https://x.com/Voxyz_ai/status/2118387877939921361)
- ✅ X list, @mattpocockuk, Nov 6: the prompt "How do we make this change fully verifiable" makes the agent verify much
  harder. Touches the plan in `3-solution.md`. [Post](https://x.com/mattpocockuk/status/2118313863917564136)
- ✅ X list, @Voxyz_ai, Nov 6: review on another model loses the corrections made in the first harness; Aide's rules
  reach both tools through the generated `core/AGENTS.md`. [Post](https://x.com/Voxyz_ai/status/2118448272742486490)
- ✅ Claude blog Nov 2: message threads in the Messages API cut what a long-running agent resends each turn. Aide's
  steps are CLI sessions, so it touches nothing here yet. [Blog](https://claude.com/blog/)
- ℹ Anthropic news lists Opus 5.5, Sonnet 5.5 and Haiku 5.5 as launched; their prompting pages were already watched and
  unchanged. OpenCode: `compaction.buffer` as a percentage. X list: GPT-6 Cyber (@OpenAI), @fmind_dev on a lean
  AGENTS.md, @housecor on a software factory ladder, @poteto on formal methods, @omarsar0 on refusal classifiers.
- ℹ The Copilot blog shows nothing newer than Oct 28 on agents; Codex v0.168.0 pre-releases carry no notes.

### 2026-11-05

Nov 4 – Nov 5. Not read: the Copilot releases page past its first 39,000 characters (v1.0.105's notes among them), the
Codex changelog page past its first part, the OpenAI developer blog (no dates shown; the five newest posts show none
either, so none could be dated), the Anthropic news page (a "November 5, 2026" label with no post under it),
Artificial Analysis (the harness comparison there is still "Coming soon"), the notes of Claude Code v2.1.318 past what
the earlier review already holds. Of the watched pages, `agents.md` changed in star counts only.

**Claude Code (v2.1.318, no newer release):**

| Date  | Version | News                                                                                                                                                                            | Source                                                                                      |
|-------|---------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------|
| —     | —       | No release after v2.1.318 of Nov 4                                                                                                                                              | [Releases](https://github.com/anthropics/claude-code/releases)                              |
| Nov 4 | —       | Claude blog: new partner agents and products on Claude Marketplace (security, developer infrastructure, creative, productivity); enterprise customers can apply committed spend | [Article](https://claude.com/resources/articles/new-agents-and-products-claude-marketplace) |

**GitHub Copilot CLI (v1.0.105 stable; v1.0.106-9 the newest pre-release):**

| Date  | Version    | News                                                                                                                                                                                                                                                                                                                                                                                            | Source                                                                                                           |
|-------|------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| Nov 4 | v1.0.106-9 | A top-level `SKILL.md` in a skills directory gives a warning in `/skills` (subdirectories are resources, not separate skills); a skill call says when model invocation is disabled instead of "not found"; `copilot config` warns when a wrongly typed value makes `settings.json` ignored; ACP `session/cancel` stops only the active turn; long conversations recover from oversized requests | [Releases](https://github.com/github/copilot-cli/releases)                                                       |
| Nov 4 | —          | Changelog: Copilot is available in Xcode's coding assistant (public preview, Xcode 27.3 beta)                                                                                                                                                                                                                                                                                                   | [Changelog](https://github.blog/changelog/2026-11-04-github-copilot-is-now-available-in-xcodes-coding-assistant) |

**OpenAI Codex CLI (v0.166.0 stable; v0.168.0-alpha.3 pre-release):**

| Date  | Version                    | News                                                                                       | Source                                               |
|-------|----------------------------|--------------------------------------------------------------------------------------------|------------------------------------------------------|
| Nov 5 | v0.168.0-alpha.2, -alpha.3 | Pre-releases with no notes ("Release 0.168.0-alpha.3"); stable is still v0.166.0 of Oct 29 | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.5, no newer release):**

| Date | Version | News                              | Source                                                     |
|------|---------|-----------------------------------|------------------------------------------------------------|
| —    | —       | No release after v2.2.5 of Oct 30 | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⭐ X list, @ClaudeDevs, Nov 4: background subagents in Claude Code use less of the usage limit, because the status line
  (updated every 30 s) is written by Haiku 5.5 from short notes instead of re-reading the conversation; about 5x less
  limit in sessions with background subagents. Aide's headless steps start subagents, so the cost per run may fall.
  The version carrying it is not in the changelog yet; `docs/AGENTS_AND_LOOPS.md` and the dashboard's usage numbers
  may assume the old cost. [Post](https://x.com/ClaudeDevs/status/2118063143167693011)
- ⚠️ X list, @OpenAI, Nov 4: an autonomous pipeline validated and patched 948 Linux local privilege escalation bugs in
  one run with an upcoming cyber model. Agents on a host can be assumed to find kernel-level ways out of a sandbox over
  time. Check the sandbox assumptions in `dashboard/docs/the-runner.md` and keep the host OS patched.
  [Post](https://x.com/OpenAI/status/2118119451401048497)
- ✅ Watched page `code.claude.com/docs/en/best-practices`: for `claude -p` scripts, hooks passed with `--settings` do not
  run under `--bare`, so `--bare` is wrong for a run that needs them. Aide's runner does not call `--bare`.
  [Page](https://code.claude.com/docs/en/best-practices)
- ✅ Copilot CLI v1.0.106-9: a top-level `SKILL.md` in a skills directory now gives a warning, and a skill call with model
  invocation disabled says so. Both touch how Aide lays out `~/.agents/skills`. Pre-release; stable is still v1.0.105.
  [Releases](https://github.com/github/copilot-cli/releases)
- ✅ X list, @Voxyz_ai, Nov 4: when Claude Code says a page does not mention something, it may never have seen the page,
  because WebFetch summarised it; the fix is to read the page with curl. Matches what this review saw: fetch summaries
  that contradicted the verbatim page text. [Post](https://x.com/Voxyz_ai/status/2118085886936314116)
- ✅ X list, @Voxyz_ai, Nov 4: demand proof when the agent says "done" (commands run and their output); "an unrun check
  is not a pass". Aide's implement step already reports what was not run.
  [Post](https://x.com/Voxyz_ai/status/2117965095406063781)
- ✅ X list, @GitHubNext, Nov 4: write-up on the PDD Kit, verification of agent-written code beyond tests. Touches the
  verify phase of `/aide-implement`. [Post](https://x.com/GitHubNext/status/2118105391707967967)
- ✅ X list, @mattpocockuk, Nov 4: considers publishing skills to registries so they can be pinned to a version. Aide
  installs skills by copying from `core/`, with no pinning. [Post](https://x.com/mattpocockuk/status/2117948553381515721)
- ✅ X list, @shengzheyao, Nov 4: Antigravity's `agy` CLI has `--settings` and an ACP server (`agy acp`). A possible fifth
  tool; unknown whether it reads `~/.agents/skills` and `AGENTS.md`.
  [Post](https://x.com/shengzheyao/status/2117899282733044063)
- ✅ X list, @omarsar0, Nov 4: NVIDIA paper finds frequent context compaction costs frontier models little accuracy.
  Aide runs each step as a fresh session, so compaction is not a lever there.
  [Post](https://x.com/omarsar0/status/2117956281910829083)
- ℹ X list, Nov 4: Cat Wu, who led Claude Code product, is joining OpenAI (@theo); Conductor is joining Meta (@theo);
  Addy Osmani on "cognitive surrender" (@techNmak); a Codex desktop memory fix (@ajambrosino); a weekly roundup
  (@AgenticAIFdn).
- ℹ Copilot in Xcode (public preview), Claude Marketplace partner agents, Codex v0.168.0-alpha.2 and -alpha.3 with no
  notes; no OpenCode release after v2.2.5.
- ℹ Anthropic news shows nothing newer than Oct 28; the Copilot blog nothing newer than Oct 20.

### 2026-11-04

Nov 3 – Nov 4. Not read: the Codex changelog page past its first 100,000 characters, the OpenCode changelog page past
its first 100,000 characters, the OpenAI developer blog (no dates shown; its list holds no post that is new to the
log), Artificial Analysis (the harness comparison there is still "Coming soon"), the GitHub Copilot blog (newest post
shown is Oct 20), the Copilot changelog (titles only, newest Nov 3), the Codex release page's notes for v0.166.0 (cut
off). Of the watched pages, `agents.md` changed in star counts only, and the prompting pages for Haiku 5.5, Opus 4.8,
Sonnet 5 and Sonnet 5.5 changed in wording only.

**Claude Code (v2.1.318):**

| Date  | Version  | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Source                                                         |
|-------|----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Nov 4 | v2.1.318 | Unattended runs (`claude -p`, SDK) stop rewriting `~/.claude.json` when nothing changed; a non-interactive launch with a `~/.claude.json` that is not valid JSON now fails and says how to restore it, instead of replacing it with defaults; background subagents move a shell command to the background after 3 minutes on all providers; `claude -p` prints a stderr warning from 10 days before a stored claude.ai sign-in ends (`credential_expires_at` in the JSON result); failing custom slash commands no longer give empty `claude -p` output; `deniedMcpServers` URL entries also block matching Anthropic-provided servers; `Setup` hook variables written to `CLAUDE_ENV_FILE` reach the Bash tool in cloud sessions; mods get an `effort` option on `$.model.fork` | [Releases](https://github.com/anthropics/claude-code/releases) |
| Nov 3 | —        | Anthropic news and the Claude blog show nothing newer than Nov 2 (message threads) and Oct 28                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | [News](https://www.anthropic.com/news)                         |

**GitHub Copilot CLI (v1.0.105 stable; v1.0.106-8 the newest pre-release):**

| Date  | Version        | News                                                                                                                                                                                                                                                                                                                             | Source                                                     |
|-------|----------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 4 | v1.0.106-8     | Agent-file frontmatter warnings no longer go to stderr; fixes for `/fork`, UTF-8 BOM hook configs, LSP config warnings, `copilot plugin uninstall`                                                                                                                                                                               | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 3 | v1.0.106-6, -7 | `/settings` opens a unified settings dashboard; MCP content meant only for the user is no longer sent to the model; inline images in Kitty terminals; `/code` opens the session in VS Code; a Fusion tier setting in `copilot config`; about 45 fixes, among them `--agent` in ACP mode and `--yolo`/`--allow-all` when resuming | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 3 | —              | Changelog: Copilot is available in JetBrains Air; BYOK and enterprise custom models in the Copilot usage API                                                                                                                                                                                                                     | [Changelog](https://github.blog/changelog/label/copilot/)  |

**OpenAI Codex CLI (v0.166.0 stable; v0.168.0-alpha.1 pre-release):**

| Date  | Version          | News                                                          | Source                                               |
|-------|------------------|---------------------------------------------------------------|------------------------------------------------------|
| Nov 4 | v0.168.0-alpha.1 | Pre-release with no notes; stable is still v0.166.0 of Oct 29 | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.5, no newer release):**

| Date | Version | News                              | Source                                                     |
|------|---------|-----------------------------------|------------------------------------------------------------|
| —    | —       | No release after v2.2.5 of Oct 30 | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⭐ X list, @mattpocockuk, Nov 3: a paper (arxiv 2610.34938) on his /retro skill concludes that a harness changing itself
  needs a way to tell whether a change helps on later tasks, and to revise or remove changes that do not. Touches
  `docs/REPLAY.md`, which replays archived specs but has no way to retire a rule or skill that replay shows did not
  help. [Post](https://x.com/mattpocockuk/status/2117588845864575397)
- ⚠️ Claude Code v2.1.318: a non-interactive launch with a `~/.claude.json` that is not valid JSON now fails and says how
  to restore it, where before it replaced the file with defaults. A scheduled or spec step on a machine with a damaged
  file stops at start instead of running. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Claude Code v2.1.318: background subagents move a shell command to the background after 3 minutes, unattended runs
  no longer rewrite `~/.claude.json` when nothing changed, failing custom slash commands print output in `claude -p`,
  and `claude -p` warns on stderr 10 days before the claude.ai sign-in ends. All four touch the runner's headless steps.
  [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ X list, @Voxyz_ai, Nov 3: claims Claude Code's built-in Explore and Plan subagents run on the main model, so with
  Opus they spend Opus quota on file searching. Aide's headless steps use those subagents. Not confirmed in the docs;
  check before acting. [Post](https://x.com/Voxyz_ai/status/2117718457621926236)
- ✅ X list, @addyosmani, Nov 4: Claude Code had refused game projects it should have built, because a short rule about
  recreating existing games was added to the Opus 5.5 prompt; a fix is being made. A headless step could refuse
  legitimate work the same way. [Post](https://x.com/addyosmani/status/2117848568535106001)
- ✅ X list, @housecor, Nov 3: classifies pull requests by risk so low-risk ones get quick review and high-risk ones
  several human reviews. Aide gives analyze a LOW/MEDIUM/HIGH grade but has no grade of the finished diff.
  [Post](https://x.com/housecor/status/2117632142486151445)
- ✅ X list, @omarsar0, Nov 3: recommends a paper on maintaining and scaling agent skill libraries. Aide's skill set
  grows with every change; `docs/SKILL_GUIDE.md` has no check for stale skills.
  [Post](https://x.com/omarsar0/status/2117744698039095459)
- ✅ Watched page `code.claude.com/docs/en/best-practices`: the check that CLAUDE.md loaded is now `/context all` (before
  `/context`), and `/batch` now says each unit gets its own worktree once you approve the plan and opens a PR or
  reports what happened. [Page](https://code.claude.com/docs/en/best-practices)
- ✅ Copilot CLI v1.0.106-6 to -8: MCP content meant only for the user no longer reaches the model, and agent-file
  frontmatter warnings no longer print on stderr. Pre-releases; stable is still v1.0.105.
  [Releases](https://github.com/github/copilot-cli/releases)
- ℹ X list, Nov 3: @ClaudeDevs on Claude Code in October (mods, a desktop app for many sessions, usage insight),
  @bcherny on company plugins connecting by themselves for Team and Enterprise, @trq212 on smarter models needing less
  self-verification, @omarsar0 on applying a cost preference only at the end of a harness search, @JSchaeff3r on a
  model recalling Terminal Bench instructions, @mattpocockuk on long-lived single-domain agent threads, @swyx on
  Anthropic's "dark factory".
- ℹ Codex v0.168.0-alpha.1 is a pre-release with no notes; OpenCode has no release after v2.2.5; the Copilot changelog
  has JetBrains Air and a usage API entry on Nov 3.
- ℹ Anthropic news shows nothing newer than Oct 28; the Copilot blog nothing newer than Oct 20.

### 2026-11-03

Nov 2 – Nov 3. Not read: the Codex changelog page past its first 100,000 characters, the OpenCode changelog page past
its first 100,000 characters, the OpenAI developer blog (no dates shown), Artificial Analysis (the harness comparison
there is still "Coming soon"), the GitHub Copilot blog (newest post shown is Oct 20), the Copilot changelog (titles only,
newest Oct 28), the v2.1.317 release notes (cut off in the page at a self-hosted runner fix). Of the watched pages,
`agents.md` changed in star counts only, and the prompting pages for Haiku 5.5, Opus 4.8 and Sonnet 5 changed in platform
wording only.

**Claude Code (v2.1.317):**

| Date  | Version  | News                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Source                                                           |
|-------|----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------|
| Nov 3 | v2.1.317 | `/schedule` warns when a new cloud task gets connectors you did not ask for; a check asks before a web or shell tool call sends your account email to the network; `onFailure: "block"` for Agent SDK hook callbacks; `SendMessage` to a running background agent moves its command to the background instead of stopping it; subagents and teammates on another model use that model's effort level; the Read tool no longer returns a "file unchanged" stub; `claude -p` exits 1 when a full disk or quota loses transcript writes; `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID=1` restores session-ID reuse for `claude -p` inside a session | [Releases](https://github.com/anthropics/claude-code/releases)   |
| Nov 2 | —        | Blog post "Make long-running agents faster with message threads": the Messages API keeps the conversation, so only new content is sent each turn                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | [Article](https://claude.com/resources/articles/message-threads) |

**GitHub Copilot CLI (v1.0.105 stable; v1.0.106-5 the newest pre-release):**

| Date  | Version        | News                                                                                                                                                                                                        | Source                                                     |
|-------|----------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Nov 3 | v1.0.106-5     | Honors the setting that turns off Co-authored-by trailers in ACP mode; `copilot mcp enable` reports a failure for servers the repository disables; a BYOK provider key stays out of error messages and logs | [Releases](https://github.com/github/copilot-cli/releases) |
| Nov 2 | v1.0.106-3, -4 | Opt-in session management tools and `@` mentions for local sessions; `@file` mentions inside brackets, quotes or backticks attach correctly; built-in agent names no longer duplicated by custom agents     | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (v0.166.0 stable; v0.167.0-alpha.4 pre-release):**

| Date  | Version          | News                                                          | Source                                               |
|-------|------------------|---------------------------------------------------------------|------------------------------------------------------|
| Nov 3 | v0.167.0-alpha.4 | Pre-release with no notes; stable is still v0.166.0 of Oct 29 | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.5, no newer release):**

| Date | Version | News                              | Source                                                     |
|------|---------|-----------------------------------|------------------------------------------------------------|
| —    | —       | No release after v2.2.5 of Oct 30 | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ⚠️ X list, @nisten, Nov 2: claims Playwright 1.64.1 bundles an early Chromium 156 with four CVEs and runs with its
  sandbox off by default. `dashboard/package.json` pins `playwright` at exactly 1.64.1. A single unconfirmed post: read
  Playwright's release notes and the CVE entries before changing anything.
  [Post](https://x.com/nisten/status/2117322879859568756)
- ✅ Claude Code v2.1.317: the changes that touch the runner are `SendMessage` to a running background agent no longer
  stopping its command, subagents on another model using that model's effort level, `claude -p` exiting 1 when
  transcript writes fail, and the new `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID`. The Read tool returns content again on a
  re-read instead of a stub. [Releases](https://github.com/anthropics/claude-code/releases)
- ✅ Claude blog and X list (@ClaudeDevs), Nov 2: message threads in public beta on the Messages API, already used by
  Claude Code; median time to first token about 35% lower on 500K to 1M token requests. Long spec steps are that case.
  [Article](https://claude.com/resources/articles/message-threads),
  [Post](https://x.com/ClaudeDevs/status/2117332449382510884)
- ✅ Watched page `learn.chatgpt.com/docs/build-skills`: Codex now takes a `[skills.bundled] enabled = false` setting in a
  project's trusted `.codex/config.toml` to turn off all bundled system skills, and `[[skills.config]]` entries take
  exactly one selector (a path or a name), the last matching entry winning.
  [Page](https://learn.chatgpt.com/docs/build-skills)
- ✅ Watched page `code.claude.com/docs/en/best-practices`: auto mode's list is now called "Recently blocked" in
  `/permissions` (before "Recently denied"), where you approve an action so Claude may retry.
  [Page](https://code.claude.com/docs/en/best-practices)
- ✅ X list, @theo, Nov 3: Anthropic's plans are renamed (Max 20x became "Claude Ultra", Max 5x became Max). No file in
  the repository names "Max 5x" or "Max 20x". [Post](https://x.com/theo/status/2117479094711673131)
- ✅ X list, @mardehaym, Nov 2: OpenAI and Anthropic changed limits and plans six times in one week; Codex and ChatGPT now
  share one usage meter. Touches how the runner reacts to a Codex limit hit.
  [Post](https://x.com/mardehaym/status/2117279285807657019)
- ✅ X list, @poteto, Nov 2: adversarial reviews are mostly a waste of tokens next to empirical checks and formal
  verification. Touches the review passes in `docs/AGENTS_AND_LOOPS.md`.
  [Post](https://x.com/poteto/status/2117437607940681849)
- ✅ X list, @Voxyz_ai, Nov 1: many installed skills change nothing because nobody compared them with running without
  the skill. Aide ships a set of skills with no such comparison.
  [Post](https://x.com/Voxyz_ai/status/2117372427714089436)
- ✅ X list, @housecor, Nov 2: pointing Claude at a big ticket gives bloated context; split it or use subagents. Aide's
  spec steps already do this. [Post](https://x.com/housecor/status/2117244057303007624)
- ✅ X list, @theo, Nov 2: Codex usage limits doubled for Pro 100/200/500 and Business Premium.
  [Post](https://x.com/theo/status/2117156281144447066)
- ℹ Copilot CLI v1.0.106-3 to -5 and Codex v0.167.0-alpha.4 are pre-releases; OpenCode has no release after v2.2.5.
- ℹ X list, Nov 2: @somi_ai on an agent that deleted a production volume after finding a database token, @trq212 on
  the $200 plans being enough, @dair_ai on a grep-only harness.
- ℹ Anthropic news shows nothing newer than Oct 28; the Copilot blog and changelog nothing newer than Oct 20 and Oct 28.

### 2026-11-02

Nov 1 – Nov 2. Not read: the Codex changelog page past its first 100,000 characters, the OpenCode changelog page past its
first 100,000 characters, the OpenAI developer blog (no dates shown), Artificial Analysis (the harness comparison there is
still "coming soon"), the GitHub Copilot blog (newest post shown is Oct 20), the Copilot changelog (titles only, newest
Oct 28). Of the watched pages, none changed in what it advises: `agents.md` changed in star counts only.

**Claude Code (v2.1.316, no newer release):**

| Date | Version | News                                | Source                                                         |
|------|---------|-------------------------------------|----------------------------------------------------------------|
| —    | —       | No release after v2.1.316 of Oct 31 | [Releases](https://github.com/anthropics/claude-code/releases) |

**GitHub Copilot CLI (v1.0.105 stable; v1.0.106-2 the newest pre-release):**

| Date | Version | News                                                         | Source                                                     |
|------|---------|--------------------------------------------------------------|------------------------------------------------------------|
| —    | —       | No release after v1.0.106-2 of Nov 1; no stable v1.0.106 yet | [Releases](https://github.com/github/copilot-cli/releases) |

**OpenAI Codex CLI (v0.166.0 stable; v0.167.0-alpha.3 pre-release):**

| Date  | Version                 | News                                                                                       | Source                                               |
|-------|-------------------------|--------------------------------------------------------------------------------------------|------------------------------------------------------|
| Nov 1 | v0.167.0-alpha.2 and -3 | Pre-releases with no notes ("Release 0.167.0-alpha.N"); stable is still v0.166.0 of Oct 29 | [Releases](https://github.com/openai/codex/releases) |

**OpenCode (v2.2.5, no newer release):**

| Date | Version | News                              | Source                                                     |
|------|---------|-----------------------------------|------------------------------------------------------------|
| —    | —       | No release after v2.2.5 of Oct 30 | [Releases](https://github.com/anomalyco/opencode/releases) |

**Relevance for aide:**

- ✅ X list, @poteto, Nov 1: built a game in four days landing about 1,150 PRs; each defect the bot found became a lint
  rule, and TLA+ found bugs. Touches the implement and review steps, which fix a defect but do not leave a permanent check.
  [Post](https://x.com/poteto/status/2117043478140276847)
- ✅ X list, @Voxyz_ai, Nov 1: a warning that Claude Code opened in a home folder can read `.env` keys, `~/.ssh` and
  `~/.aws`, especially after "always allow" or with `--dangerously-skip-permissions`. Touches the runner's sandbox deny
  list, which already names `~/.ssh`, `~/.aws` and other credential folders.
  [Post](https://x.com/Voxyz_ai/status/2116998722106388796)
- ✅ X list, @addyosmani, Nov 1: typing `ultrathink` in a prompt raises effort for the rest of that turn. Claude Code
  v2.1.316 has `CLAUDE_CODE_DISABLE_ULTRATHINK` for it; no skill or spec text in the repository contains the word outside
  this log. [Post](https://x.com/addyosmani/status/2116986087390486816)
- ✅ X list, @Voxyz_ai, Nov 1: four rules for ending endless bug-fix loops when one agent both fixes and reviews. Touches
  the review loop in `docs/AGENTS_AND_LOOPS.md`. [Post](https://x.com/Voxyz_ai/status/2116968517157212271)
- ✅ X list, @akshay_pachaar, Nov 1: DeepSeek's open-source dsh-superagent runs several agents on GitHub tasks in parallel
  and reports in team chat; a new agent runner next to Aide's dashboard, not in `docs/COMPARISON.md`.
  [Post](https://x.com/akshay_pachaar/status/2116934558646206481)
- ✅ X list, @mattpocockuk, Nov 1: Sandcastle v1 with six built-in harnesses, for a "software factory". `docs/ROADMAP.md`
  already cites Sandcastle for a container per run. [Post](https://x.com/mattpocockuk/status/2116805878187794740)
- ℹ Codex v0.167.0-alpha.2 and -3 are pre-releases without notes; Copilot CLI has no release after v1.0.106-2.
  [Codex](https://github.com/openai/codex/releases)
- ℹ X list, Nov 1: @rayamjad on Opus 5.5 favouring "receipts" wording, @somi_ai on a claimed prompt change and on
  computer-use agents, @karpathy on Opus 5.5 at medium effort, @alex_prompter on an unconfirmed watermark claim.
- ℹ The Claude blog, resources and Anthropic news show nothing newer than Oct 28; the Copilot blog and changelog nothing
  newer than Oct 28 and Oct 20; no OpenCode release after Oct 30.

