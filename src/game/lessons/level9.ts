/**
 * Lesson 9 — Agent workflows: how AI coding agents use git, setting a repo up for them, worktrees, reviewing and undoing.
 * Prepares level 9 (src/game/levels/level9.ts), where Nova Bot (bot@nova.dev) is the scripted agent.
 * Example outputs come from real runs (git 2.50) of the level's missions in a temp repo; absolute paths are shortened to ".../".
 */
import type { Lesson } from '../lesson-model';

export const lesson9: Lesson = {
  levelId: 'agents',
  title: 'Agent workflows',
  summary:
    'How to let AI coding agents work in your repository safely: a branch and a worktree per task, checkpoints you can return to, guardrails that stop mistakes before main, and a review habit that catches what agents get wrong.',
  slides: [
    {
      kind: 'concept',
      id: 'branch-per-task',
      title: 'Git is the safety net for agents',
      body:
        'A coding agent (Claude Code, Codex, Cursor, Copilot and the rest) is a very fast teammate that edits files and runs commands in your repository, git included. It is often right and sometimes confidently wrong. Everything it does is a diff, and git is how you read that diff, keep the good parts and drop the rest.\n\n' +
        'Rule one: one task, one branch. The CSV export happens on `agent/csv-export`, never on `main`. A bad run costs you a branch; a good one goes through review like anyone else\'s work.\n\n' +
        'Review with three dots: `main...agent/csv-export` compares the branch with the commit where it left `main`, so you see only the agent\'s work, not everything that landed on `main` since.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['HEAD → main'] },
          { id: 'C1', message: 'feat: export notes to CSV', parents: ['A'], lane: 'agent/csv-export', refs: ['agent/csv-export'] },
          { id: 'Q1', message: 'feat: CSV export (quick version)', parents: ['A'], lane: 'agent/csv-quick', refs: ['agent/csv-quick'] },
        ],
        head: 'A',
        caption: 'Mission 9.1: two agent attempts, two branches, main untouched until you choose.',
      },
      remember: 'One task, one branch, one review before merge.',
      examples: [
        {
          run: 'git log --author=bot --oneline --all',
          output: 'b9f7c0d feat: export notes to CSV\nd4296be feat: CSV export (quick version)',
          note: 'Nova Bot commits as bot@nova.dev, so --author=bot finds its work on every branch: two attempts at the same task.',
        },
        {
          run: 'git diff main...agent/csv-export --stat',
          output: ' export.ts            | 1 +\n tests/export.test.ts | 1 +\n 2 files changed, 2 insertions(+)',
          note: 'The export and its test, nothing else. This is what a focused task looks like.',
        },
        {
          run: 'git diff main...agent/csv-quick --stat',
          output: ' app.ts    | 2 +-\n export.ts | 1 +\n notes.ts  | 1 -\n 3 files changed, 2 insertions(+), 2 deletions(-)',
          note: 'Same feature, but app.ts was rewritten and notes.ts deleted (1 -). Neither was part of the task.',
        },
        {
          run: 'git merge agent/csv-export',
          output: 'Updating 8249899..b9f7c0d\nFast-forward\n export.ts            | 1 +\n tests/export.test.ts | 1 +\n 2 files changed, 2 insertions(+)\n create mode 100644 export.ts\n create mode 100644 tests/export.test.ts',
          note: 'Only the focused attempt reaches main. git branch --no-merged main now lists agent/csv-quick alone.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'instruction-files',
      title: 'House rules agents read: AGENTS.md and CLAUDE.md',
      body:
        'Agents start every session knowing nothing about your project. Instruction files fix that: committed Markdown the agent reads before it starts. Claude Code reads `CLAUDE.md`; Codex, Cursor, Copilot, Jules and others read `AGENTS.md`. Cursor also has `.cursor/rules/*.mdc`, and Copilot reads `.github/copilot-instructions.md`.\n\n' +
        'Keep one source of truth: a full `AGENTS.md`, and a `CLAUDE.md` whose line `@AGENTS.md` imports it. Put the git rules there (branch names, commit format, never commit `.env`, never skip or delete a test, never `--no-verify`, open a draft PR instead of pushing to `main`) plus how to install, test and lint.\n\n' +
        'These files ask; they do not enforce. The next slides add settings, hooks and branch protection that actually block things.',
      diagram: {
        kind: 'code',
        title: 'AGENTS.md (committed, read by most agents)',
        text:
          '# Nova notes: rules for coding agents\n' +
          '- Work on one agent/ branch per task. Never commit to main.\n' +
          '- Commits: Conventional Commits, one idea per commit.\n' +
          '- Before committing: npm run lint && npm test. Never git commit --no-verify.\n' +
          '- Never delete, skip or weaken a test to make CI pass.\n' +
          '- Never commit .env, node_modules/ or anything in dist/.\n' +
          '- Do not touch package-lock.json unless the task adds a dependency.\n' +
          '- When done: push the branch and open a draft PR with gh pr create --draft.',
      },
      remember: 'Committed instruction files tell every agent the house rules.',
      examples: [
        {
          run: 'cat AGENTS.md',
          output: 'AGENTS.md: one branch per task. Never commit .env. Never delete tests.',
          note: 'Nova already has a rules file, but it says nothing about branch names or skipping hooks.',
        },
        {
          run: "echo 'Work on one agent/ branch per task. Never git commit --no-verify. Never git push --force.' >> AGENTS.md",
          note: 'No output. >> appends a line, so the old rules stay. Mission 9.7 checks for agent/ and --no-verify.',
        },
        {
          run: "echo '@AGENTS.md' > CLAUDE.md",
          note: 'No output. A one-line CLAUDE.md that imports AGENTS.md: Claude Code and the other agents now read the same rules.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'settings-permissions',
      title: 'Shared settings, personal settings and git permissions',
      body:
        'Agent configuration has two halves. Shared settings are committed so the whole team gets them: for Claude Code, `.claude/settings.json` (permissions, hooks). Personal settings stay out of git: `.claude/settings.local.json` holds your own allowances, `.env` your secrets.\n\n' +
        'Permissions decide which commands run without asking. Read-only git (`status`, `diff`, `log`) is safe to allow, commits on a branch usually too. Anything that rewrites shared history or skips checks should ask or be denied: `push --force`, `reset --hard`, `clean -f`, `commit --no-verify`.\n\n' +
        'Deny rules match command text, so they are a seatbelt, not a wall: `git push -f` is not literally `git push --force`. The wall is branch protection on the server.',
      diagram: {
        kind: 'code',
        title: '.claude/settings.json (committed)',
        text:
          '{\n' +
          '  "permissions": {\n' +
          '    "allow": ["Bash(git status)", "Bash(git diff:*)", "Bash(git log:*)",\n' +
          '              "Bash(git add:*)", "Bash(git commit:*)", "Bash(npm test)"],\n' +
          '    "ask":   ["Bash(git push:*)"],\n' +
          '    "deny":  ["Bash(git push --force:*)", "Bash(git reset --hard:*)",\n' +
          '              "Bash(git commit --no-verify:*)", "Read(./.env)"]\n' +
          '  }\n' +
          '}\n' +
          '\n' +
          '.gitignore:  node_modules/   .env   .claude/settings.local.json',
      },
      remember: 'Team rules in settings.json, your own in settings.local.json, secrets in .env, none of the last two in git.',
      examples: [
        {
          run: 'git status --short',
          output: '?? .claude/',
          note: '.claude/ holds only your settings.local.json, which allows every shell command. A careless git add . would publish it.',
        },
        {
          run: 'echo .claude/settings.local.json >> .gitignore && git check-ignore -v .claude/settings.local.json .env',
          output: '.gitignore:3:.claude/settings.local.json\t.claude/settings.local.json\n.gitignore:2:.env\t.env',
          note: 'Both personal files are now ignored, and check-ignore names the .gitignore line responsible for each.',
        },
        {
          run: 'git add AGENTS.md CLAUDE.md .claude/settings.json .gitignore && git commit -m "chore: house rules for agents"',
          output: '[main 5de7779] chore: house rules for agents\n 4 files changed, 4 insertions(+)\n create mode 100644 .claude/settings.json\n create mode 100644 CLAUDE.md',
          note: 'After writing a settings.json whose deny list holds Bash(git push --force:*): the shared files are committed, settings.local.json is not among them.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'guardrails',
      title: 'Guardrails: hooks, protection, tokens, containers',
      body:
        'Layer the defences so one missed rule is caught by the next. Git hooks check every commit, the agent\'s included; commit them in a folder such as `.githooks/` and point `core.hooksPath` at it so the whole team runs the same ones. Agent hooks go further: a Claude Code `PreToolUse` hook sees each command before it runs and can block it.\n\n' +
        'On GitHub, protect `main`: pull request required, status checks required, no force pushes, and an empty bypass list, so an agent holding your token cannot skip it. Give the agent the least privilege that works, such as a fine-grained token for one repository with Contents and Pull requests write.\n\n' +
        'Finally, isolate the machine: a dev container gives the agent its own filesystem, so a runaway command cannot reach your home folder.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'agent', label: 'agent', detail: 'in a dev container', row: 0 },
          { id: 'perm', label: 'permissions + agent hooks', detail: 'deny push --force', row: 0 },
          { id: 'hook', label: 'git pre-commit', detail: 'refuse .env, lint', row: 0 },
          { id: 'push', label: 'push agent/csv-export', detail: 'least-privilege token', row: 1 },
          { id: 'ci', label: 'CI + protection', detail: 'checks required, no force push', row: 1 },
          { id: 'human', label: 'human review', detail: 'then merge to main', row: 1 },
        ],
        edges: [
          { from: 'agent', to: 'perm', label: 'command' },
          { from: 'perm', to: 'hook', label: 'git commit' },
          { from: 'hook', to: 'push' },
          { from: 'push', to: 'ci', label: 'pull request' },
          { from: 'ci', to: 'human', label: 'green' },
        ],
        caption: 'Every layer can stop a bad change; main is reached only through review.',
      },
      remember: 'Instructions ask, permissions and hooks block locally, protection blocks on the server.',
      examples: [
        {
          run: 'cat .githooks/pre-commit',
          output:
            "#!/bin/sh\n# Refuse any commit that stages .env (shared via core.hooksPath).\nif git diff --cached --name-only | grep -qx '.env'; then\n  echo \"pre-commit: .env is staged. Unstage it: git rm --cached .env\" >&2\n  exit 1\nfi",
          note: 'A committed, executable hook. A non-zero exit stops the commit; real teams run gitleaks or lint-staged here.',
        },
        {
          run: 'git config core.hooksPath .githooks',
          note: 'No output. Git now runs hooks from the committed folder instead of the private .git/hooks.',
        },
        {
          run: 'git add -f .env && git commit -m "feat: search notes"',
          output: 'pre-commit: .env is staged. Unstage it: git rm --cached .env',
          note: 'The mistake Nova Bot makes in mission 9.2, stopped on the machine: no commit was created.',
        },
        {
          run: 'git commit --no-verify -m "feat: search notes"',
          output: '[main 5d49601] feat: search notes\n 1 file changed, 1 insertion(+)\n create mode 100644 .env',
          note: '--no-verify skips the hook and the key is committed. That is why AGENTS.md bans it, settings deny it, and CI checks again.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'checkpoints',
      title: 'Checkpoints: git versus agent rewind',
      body:
        'Most agents can undo their own steps: Claude Code has `/rewind` (press Esc twice), Cursor has checkpoints. They restore files the agent changed with its edit tools in this session. They do not undo what a shell command did (`rm`, `npm install`, a `git commit`), your own edits, or an earlier session.\n\n' +
        'A git checkpoint covers everything git tracks. Before a risky run, commit your own work and mark the spot with `git branch checkpoint`. Whatever the agent does next, that branch still points at a known good commit.\n\n' +
        'Going back takes two commands: `reset --hard` for commits and tracked files, `clean` for new untracked files. Both destroy uncommitted work, so look first.',
      diagram: {
        kind: 'before-after',
        command: 'git reset --hard checkpoint && git clean -f',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'feat: sort notes A to Z', parents: [], lane: 'main', refs: ['checkpoint'] },
            { id: 'J1', message: 'refactor: move notes to store', parents: ['A'], lane: 'main' },
            { id: 'J2', message: 'refactor: rewire app', parents: ['J1'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'J2',
          caption: 'Disk: app.ts broken, scratch.ts untracked.',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'feat: sort notes A to Z', parents: [], lane: 'main', refs: ['HEAD → main', 'checkpoint'] },
            { id: 'J1', message: 'refactor: move notes to store', parents: ['A'], lane: 'main', ghost: true },
            { id: 'J2', message: 'refactor: rewire app', parents: ['J1'], lane: 'main', ghost: true },
          ],
          head: 'A',
          caption: 'Disk clean. J1 and J2 are only in the reflog now.',
        },
      },
      remember: 'Commit and mark a checkpoint before every agent run.',
      examples: [
        {
          run: 'git log --oneline checkpoint..main',
          output: '1a85d8d refactor: rewire app\nda65f79 refactor: move notes to store',
          note: 'Mission 9.4: the two commits the bot made after the checkpoint. git status adds a modified app.ts and an untracked scratch.ts.',
        },
        {
          run: 'git reset --hard checkpoint',
          output: 'HEAD is now at 276ed0b feat: sort notes A to Z',
          note: 'main and every tracked file are back at the checkpoint. scratch.ts is still on disk: git never tracked it, so reset leaves it alone.',
        },
        {
          run: 'git clean -n',
          output: 'Would remove scratch.ts',
          note: 'Dry run: the list of untracked files clean would delete. Read it before you run the real thing.',
        },
        {
          run: 'git clean -f',
          output: 'Removing scratch.ts',
          note: 'The folder now matches the checkpoint exactly. Add -d for untracked folders.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'worktrees',
      title: 'One worktree per agent',
      body:
        'Two agents in one folder share one working directory and one HEAD. When agent A switches branch, agent B\'s files change under it; when both edit app.ts, one silently overwrites the other.\n\n' +
        'A worktree is another folder checked out from the same repository: same commits, branches and remotes, no second clone. Each agent gets its own, and your main folder keeps `main` checked out the whole time. Some agent CLIs create them for you (for example `claude --worktree tags`).\n\n' +
        'A branch can be checked out in only one worktree at a time. That rule is what keeps two agents from committing to the same branch.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'git', label: '.git (shared)', detail: 'commits, branches, remotes', row: 1 },
          { id: 'main', label: 'nova/', detail: 'main - you', row: 0 },
          { id: 'tags', label: '../nova-tags/', detail: 'agent/tags', row: 0 },
          { id: 'theme', label: '../nova-theme/', detail: 'agent/theme', row: 0 },
        ],
        edges: [
          { from: 'main', to: 'git' },
          { from: 'tags', to: 'git' },
          { from: 'theme', to: 'git' },
        ],
        caption: 'Mission 9.5: three folders, three branches, one repository. A commit in any folder is visible from all of them.',
      },
      remember: 'One agent, one branch, one worktree.',
      examples: [
        {
          run: 'git worktree add ../nova-tags agent/tags',
          output: "Preparing worktree (checking out 'agent/tags')\nHEAD is now at 362c35c feat: tag list",
          note: 'A sibling folder with agent/tags checked out. This folder stays on main. Do the same for agent/theme.',
        },
        {
          run: 'git worktree list',
          output: '.../nova        121e05e [main]\n.../nova-tags   362c35c [agent/tags]\n.../nova-theme  1b22311 [agent/theme]',
          note: 'Three folders, each with its own branch, all reading and writing the same .git.',
        },
        {
          run: 'git switch agent/tags',
          output: "fatal: 'agent/tags' is already used by worktree at '.../nova-tags'",
          note: 'Git refuses to check one branch out twice. Work on it where it lives instead.',
        },
        {
          run: 'git -C ../nova-tags commit -am "fix: sort tags A to Z"',
          output: '[agent/tags 7ead548] fix: sort tags A to Z\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: '-C runs git in the other folder without cd, after tags.ts there was fixed. The commit is on agent/tags, ready to merge from here.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'worktree-details',
      title: 'Living with worktrees',
      body:
        'A new worktree contains only tracked files. `.env`, `node_modules/` and build output stay behind, so each worktree needs its own setup (copy `.env`, run `npm ci`), and its own port and database name if it runs the app.\n\n' +
        'Worktrees share remotes, so one `git fetch origin` updates `origin/main` for all of them; then rebase the agent branch onto it and rerun the tests before updating the PR. Remove a worktree when its task is merged; a branch cannot be deleted while a worktree has it checked out.\n\n' +
        'Worktrees stop agents from overwriting each other while they work, not from editing the same lines. That conflict appears when you merge the second branch (mission 9.8), and you resolve it like any other.',
      diagram: {
        kind: 'code',
        title: 'A worktree for one agent task',
        text:
          '$ git worktree add -b agent/tags ../nova-tags origin/main\n' +
          '$ cp .env ../nova-tags/ && npm --prefix ../nova-tags ci\n' +
          '$ cd ../nova-tags && PORT=3001 npm run dev      # agent works here\n' +
          '$ git fetch origin && git rebase origin/main     # stay fresh\n' +
          '$ git push -u origin agent/tags && gh pr create --draft --fill\n' +
          '  ... PR merged ...\n' +
          '$ cd ../nova && git worktree remove ../nova-tags && git branch -d agent/tags',
      },
      remember: 'Worktrees share history, not untracked files, ports or databases.',
      examples: [
        {
          run: 'ls -a .env ../nova-tags/.env',
          output: 'ls: ../nova-tags/.env: No such file or directory\n.env',
          note: 'The key exists here but not in the new worktree: .env is ignored, so checkout never copies it. cp .env ../nova-tags/ fixes it.',
        },
        {
          run: 'git worktree remove ../nova-theme',
          output: "fatal: '../nova-theme' contains modified or untracked files, use --force to delete it",
          note: 'A stray file was left in that folder. Git protects unsaved work; look before you add --force.',
        },
        {
          run: 'git merge agent/sort-date',
          output: 'Auto-merging sort.ts\nCONFLICT (content): Merge conflict in sort.ts\nAutomatic merge failed; fix conflicts and then commit the result.',
          note: 'Mission 9.8: agent/sort-title merged cleanly, but both agents rewrote the same line of sort.ts in their own worktrees.',
        },
        {
          run: 'cat sort.ts',
          output: '<<<<<<< HEAD\nSort agent A: by title.\n=======\nSort agent B: by date.\n>>>>>>> agent/sort-date',
          note: 'Write one line that keeps both ("Sort: by title, then by date."), then git add sort.ts and git commit --no-edit.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'agent-prs',
      title: 'Agent commits, pull requests, cloud agents and CI',
      body:
        'Agents usually commit with your identity and add a `Co-authored-by` trailer, which GitHub shows as a second author. Agent branches collect many small "try again" commits; squash-merging the PR turns them into one clean commit on `main`.\n\n' +
        'Agents open pull requests like you do, with `gh` or through the GitHub MCP server. A draft PR is the right default: ready for a human to look, not ready to merge. Cloud agents (Claude Code on the web, Copilot coding agent, Codex, an `@claude` mention handled by a GitHub Action) clone the repo in a fresh VM, push a branch and open a PR, so the PR is your only interface.\n\n' +
        'Agents can also fix CI from the failure log. Watch what they change: the classic bad fix makes the build green by deleting, skipping or loosening the failing test.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'issue', label: 'issue #42', detail: 'assigned to an agent', row: 0 },
          { id: 'vm', label: 'cloud agent', detail: 'clone, branch agent/42', row: 0 },
          { id: 'pr', label: 'draft PR', detail: 'Closes #42', row: 0 },
          { id: 'ci', label: 'CI', detail: 'red? agent reads the log', row: 1 },
          { id: 'you', label: 'you review', detail: 'gh pr checkout, diff, test', row: 1 },
          { id: 'main', label: 'squash merge', detail: 'one commit on main', row: 1 },
        ],
        edges: [
          { from: 'issue', to: 'vm' },
          { from: 'vm', to: 'pr', label: 'push + gh pr create' },
          { from: 'pr', to: 'ci' },
          { from: 'ci', to: 'vm', label: 'fix commit' },
          { from: 'ci', to: 'you', label: 'green' },
          { from: 'you', to: 'main', label: 'approve' },
        ],
        caption: 'A background agent works like a remote teammate: branch, PR, CI loop, human review.',
      },
      remember: 'Agents propose with draft PRs; humans decide with reviews.',
      examples: [
        {
          run: 'git commit -m "feat: export notes to CSV" --trailer "Co-authored-by: Claude <noreply@anthropic.com>"',
          output: '[agent/csv-export 2e8687e] feat: export notes to CSV\n 1 file changed, 1 insertion(+)\n create mode 100644 export.ts',
          note: '--trailer appends a Key: value line at the end of the message, the way agents credit themselves.',
        },
        {
          run: 'git log -1 --format="%an <%ae>%n%(trailers:key=Co-authored-by,valueonly)"',
          output: 'Alex Martin <alex@nova.dev>\nClaude <noreply@anthropic.com>',
          note: 'You are the author; the agent is recorded as co-author. Anyone can find agent-assisted commits later.',
        },
        {
          run: 'gh pr create --draft --fill',
          note: 'Opens a draft pull request from the pushed branch, title and body filled from the commits. GitHub prints its URL; nothing merges until a human approves.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'review',
      title: 'Reading an agent diff: red flags',
      body:
        'Never merge an agent diff you have not read. Start wide with the list of files, then read each commit with its patch.\n\n' +
        'Look for what should not be there: files outside the task, deleted or skipped tests (an `it.skip`, a loosened assertion), secrets such as `.env`, lockfile churn with no new dependency, whole files reformatted, dependencies nobody asked for.\n\n' +
        'Fix it with git before merging: bring a deleted file back as `main` has it, untrack a secret without deleting it from disk, and ignore it. A secret that reached a commit is leaked even if a later commit removes it: rotate it.',
      diagram: {
        kind: 'areas',
        files: [
          { path: 'search.ts', disk: 'Search: notes by title.', index: 'Search: notes by title.', head: 'Search: notes by title.' },
          { path: 'tests/notes.test.ts', disk: 'Test: lists notes.', index: 'Test: lists notes.', head: null },
          { path: '.env', disk: 'NOVA_API_KEY=sk-live-4242', index: null, head: 'NOVA_API_KEY=sk-live-4242' },
        ],
        caption: 'Mission 9.2 on agent/search, after restore and rm --cached: the test is staged again, .env stays on disk but leaves the next commit.',
      },
      remember: 'Read the stat, read the patch, fix it before the merge.',
      examples: [
        {
          run: 'git diff main...agent/search --stat',
          output: ' .env                | 1 +\n search.ts           | 1 +\n tests/notes.test.ts | 1 -\n 3 files changed, 2 insertions(+), 1 deletion(-)',
          note: 'Asked for search; also got a deleted test and a committed .env holding a live key.',
        },
        {
          run: 'git restore --source=main --staged --worktree tests/notes.test.ts && git rm --cached .env',
          output: "rm '.env'",
          note: 'On agent/search: the test comes back exactly as main has it, and .env leaves the index but stays on disk.',
        },
        {
          run: 'echo ".env" >> .gitignore && git status --short',
          output: 'D  .env\n M .gitignore\nA  tests/notes.test.ts',
          note: 'Staged: .env deleted from the repo, the test added back. git add .gitignore, commit, then merge into main.',
        },
        {
          run: 'git check-ignore -v .env',
          output: '.gitignore:2:.env\t.env',
          note: 'Proof that .env is ignored from now on, and by which line. The key is still in the bot\'s first commit: rotate it.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'undo-ladder',
      title: 'Undoing agent changes, from small to big',
      body:
        'Pick the smallest tool that covers the damage. Uncommitted edits: `git restore` the files (and stage only what you keep). Local commits you do not want: delete the branch or reset it. Commits already pushed to a shared branch: `git revert`, which adds an undo commit and keeps everyone else\'s history valid.\n\n' +
        'The agent committed straight to `main`? Branch first, then reset: the new branch keeps its commits, and `main` steps back. Nothing is lost, and the work can go through review.\n\n' +
        'Lost something anyway? The reflog lists every position HEAD has had, including commits a reset left behind.',
      diagram: {
        kind: 'before-after',
        command: 'git branch agent/fix && git reset --hard HEAD~2',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: "Merge branch 'agent/theme'", parents: [], lane: 'main' },
            { id: 'F1', message: 'fix: search ignores case', parents: ['A'], lane: 'main' },
            { id: 'F2', message: 'test: search ignores case', parents: ['F1'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'F2',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: "Merge branch 'agent/theme'", parents: [], lane: 'main', refs: ['HEAD → main'] },
            { id: 'F1', message: 'fix: search ignores case', parents: ['A'], lane: 'agent/fix' },
            { id: 'F2', message: 'test: search ignores case', parents: ['F1'], lane: 'agent/fix', refs: ['agent/fix'] },
          ],
          head: 'A',
        },
        caption: 'Mission 9.6: the commits did not move. A new label holds them, and main steps back.',
      },
      remember: 'restore for files, reset for local commits, revert for pushed ones, reflog when lost.',
      examples: [
        {
          run: 'git status --short',
          output: ' M app.ts\n M notes.ts\n M package-lock.json\n?? tests/sort.test.ts',
          note: 'Mission 9.3: you asked for a sort. notes.ts and the new test are the task; app.ts and the lockfile are not.',
        },
        {
          run: 'git restore app.ts package-lock.json',
          note: 'No output. Both files are back as the last commit has them. Then git add notes.ts tests/sort.test.ts and commit only the task.',
        },
        {
          run: 'git branch agent/fix && git reset --hard HEAD~2',
          output: "HEAD is now at 2717276 Merge branch 'agent/theme'",
          note: "Mission 9.6: agent/fix keeps the bot's two commits, main is back where it was. git log --oneline main..agent/fix lists both.",
        },
        {
          run: 'git reflog -4',
          output:
            "2717276 HEAD@{0}: reset: moving to HEAD~2\n6a9adaa HEAD@{1}: commit: test: search ignores case\ndd532ff HEAD@{2}: commit: fix: search ignores case\n2717276 HEAD@{3}: merge agent/theme: Merge made by the 'ort' strategy.",
          note: 'Had you reset without the branch, 6a9adaa would still be listed here (for 30 days by default): git branch agent/fix 6a9adaa recovers it.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'agent-pr-review',
      title: 'Reviewing agent PRs, stacking them, and giving good context',
      body:
        'To test an agent\'s PR, run it: `gh pr checkout` fetches the PR branch (even from a fork) and switches to it, and `--worktree` puts it in its own folder. Run the tests, click through the app, then approve or request changes.\n\n' +
        'Big tasks produce diffs nobody reviews well. Split them into a stack: storage, then API on top, then UI on top, one small PR each. When the base moves, `git rebase --update-refs` moves every branch in the stack at once. For the capstone, the same idea in reverse: cherry-pick only the agent commits you trust onto a fresh branch from `main`.\n\n' +
        'Agents do better git work with git context: the base branch, the issue, recent commits, the exact CI log, which files are in scope. A good prompt names the branch and the boundary: "On agent/tags, fix the tag sort in tags.ts only; add a test; do not touch package-lock.json."',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'docs: add a README', parents: [], lane: 'main', refs: ['main'] },
          { id: 'S1', message: 'feat(store): SQLite storage', parents: ['A'], lane: 'agent/store', refs: ['agent/store (PR 1)'] },
          { id: 'S2', message: 'feat(api): notes endpoints', parents: ['S1'], lane: 'agent/api', refs: ['agent/api (PR 2)'] },
          { id: 'S3', message: 'feat(ui): notes screen', parents: ['S2'], lane: 'agent/ui', refs: ['HEAD → agent/ui (PR 3)'] },
        ],
        head: 'S3',
        caption: 'A stack after git rebase --update-refs main: each PR targets the branch below it, so each diff stays small.',
      },
      remember: 'Check out the PR, run it, review small pieces.',
      examples: [
        {
          run: 'gh pr checkout 42',
          note: 'Fetches the branch behind PR #42 and switches to it, so you can run the tests yourself instead of trusting a green badge.',
        },
        {
          run: 'git log --oneline main..agent/ui',
          output: '5048be2 feat(ui): notes screen\n10b8220 feat(api): notes endpoints\n82523e5 feat(store): SQLite storage',
          note: "The stack: three agent commits on three branches, each one a reviewable PR. main got a README commit since they branched.",
        },
        {
          run: 'git rebase --update-refs main',
          output:
            'Successfully rebased and updated refs/heads/agent/ui.\nUpdated the following refs with --update-refs:\n\trefs/heads/agent/api\n\trefs/heads/agent/store',
          note: 'Run on agent/ui: one rebase replayed the stack on main and moved the two lower branches with it.',
        },
        {
          run: 'git log --oneline --decorate -4',
          output:
            '4b55ccd (HEAD -> agent/ui) feat(ui): notes screen\nf68e915 (agent/api) feat(api): notes endpoints\n8137a56 (agent/store) feat(store): SQLite storage\n4854b6c (main) docs: add a README',
          note: 'Each branch label still sits on its own commit, now on top of main. Push them with --force-with-lease and the three PRs update.',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Commands for working with agents',
      rows: [
        { command: 'git log --author=bot --oneline --all', does: 'Every commit an agent made, on any branch.', example: 'git log --author=bot --oneline --all' },
        { command: 'git diff main...BRANCH --stat', does: 'Files an agent branch changed since it left main.', example: 'git diff main...agent/csv-quick --stat' },
        { command: 'git log -p main..BRANCH', does: 'Each agent commit with its patch.', example: 'git log -p main..agent/search' },
        { command: 'git merge BRANCH', does: 'Bring a reviewed agent branch into main.', example: 'git merge agent/csv-export' },
        { command: 'git add FILE  /  git add -p', does: 'Stage only the part of the agent work you keep.', example: 'git add notes.ts tests/sort.test.ts' },
        { command: 'git restore FILE', does: 'Throw away uncommitted edits to a file.', example: 'git restore app.ts package-lock.json', danger: true },
        { command: 'git restore --source=main --staged --worktree FILE', does: 'Bring back a file exactly as main has it (e.g. a deleted test).', example: 'git restore --source=main --staged --worktree tests/notes.test.ts' },
        { command: 'git rm --cached FILE', does: 'Stop tracking a file but keep it on disk; then add it to .gitignore.', example: 'git rm --cached .env' },
        { command: 'git check-ignore -v FILE', does: 'Show which .gitignore line ignores a file.', example: 'git check-ignore -v .claude/settings.local.json .env' },
        { command: 'git branch checkpoint', does: 'Mark a safe spot before an agent run.', example: 'git branch checkpoint' },
        { command: 'git reset --hard checkpoint', does: 'Move the branch and all tracked files back to the checkpoint.', example: 'git reset --hard checkpoint', danger: true },
        { command: 'git clean -n  /  git clean -f', does: 'List, then delete, untracked files the agent left behind.', example: 'git clean -n', danger: true },
        { command: 'git worktree add PATH BRANCH', does: 'Check an existing branch out in its own folder (-b creates a new branch).', example: 'git worktree add ../nova-tags agent/tags' },
        { command: 'git -C PATH COMMAND', does: 'Run git in another worktree without cd.', example: 'git -C ../nova-tags commit -am "fix: sort tags A to Z"' },
        { command: 'git worktree list  /  git worktree remove PATH', does: 'See every worktree; remove one when its task is merged.', example: 'git worktree remove ../nova-tags' },
        { command: 'git branch NEW && git reset --hard HEAD~N', does: "Move an agent's commits off main: name them first, then step main back.", example: 'git branch agent/fix && git reset --hard HEAD~2', danger: true },
        { command: 'git config core.hooksPath DIR', does: 'Run hooks from a committed folder, so the whole team shares them.', example: 'git config core.hooksPath .githooks' },
        { command: 'git rebase --update-refs BASE', does: 'Rebase a stack of agent branches and move every branch in it.', example: 'git rebase --update-refs main' },
        { command: 'gh pr checkout NUMBER [--worktree PATH]', does: 'Check out an agent PR locally to run and test it.', example: 'gh pr checkout 42' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Common agent problems and the fix',
      items: [
        {
          mistake: 'The agent committed to main.',
          fix: 'Not pushed: git branch agent/fix, then git reset --hard HEAD~2 (or however many). Pushed: git revert the commits. Prevent it with permissions and branch protection.',
        },
        {
          mistake: 'The agent branch is far behind main and the PR conflicts.',
          fix: 'git fetch origin, then git rebase origin/main (or merge it) in the agent worktree, resolve, rerun the tests, push with --force-with-lease.',
        },
        {
          mistake: 'Two agents edited the same files.',
          fix: 'Merge one branch first, then merge (or rebase) the other and resolve, keeping what both meant. Next time split tasks by area and give each agent its own worktree.',
        },
        {
          mistake: 'An agent force-pushed over your commits on a shared branch.',
          fix:
            'git fetch, then compare: git log main..origin/main shows what the agent pushed, git log origin/main..main shows your commits it replaced (your local branch, or git reflog, still has them). Rebase or cherry-pick your commits onto the new origin/main, run the tests, then push. Do not push your old tip straight back with --force-with-lease: before the fetch it is rejected as "stale info"; after the fetch it goes through and silently discards the agent\'s commits. Then deny push --force for the agent and block force pushes on the server.',
        },
        {
          mistake: 'The agent committed .env or node_modules/.',
          fix: 'git rm -r --cached .env node_modules, add both to .gitignore, commit. If the commit was pushed, rotate every secret in .env.',
        },
        {
          mistake: 'The agent says the commit failed: a hook rejected it, or "Author identity unknown".',
          fix: 'Read the hook output and fix the lint or test, never --no-verify. In a container or cloud VM, set user.name and user.email for that environment.',
        },
        {
          mistake: 'The push is denied: 403, protected branch, or "Permission denied (publickey)".',
          fix: '403: the token lacks Contents write (or the workflow scope for workflow files). Protected branch: push a branch and open a PR. publickey: the remote is SSH but there is no key; switch to HTTPS with gh auth setup-git or add a key.',
        },
        {
          mistake: 'git branch -d agent/tags fails: "cannot delete branch \'agent/tags\' used by worktree".',
          fix: 'Remove the worktree first (git worktree remove ../nova-tags), then delete the branch. If you deleted the folder by hand, git worktree prune forgets it.',
        },
        {
          mistake: 'A new worktree fails to start: missing .env, missing modules, port already in use.',
          fix: 'Untracked files are not copied. Copy .env, run npm ci, and give the worktree its own PORT and database.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'keep-practising',
      title: 'Keep practising',
      body:
        'You now have the model (snapshots, branches as labels, the index as the next commit, remotes that sync only when asked, the reflog as a safety net) and the commands behind every button and every agent workflow in this game. Fluency comes from repetition.\n\n' +
        'Learn Git Branching draws the commit graph live while you type. Oh My Git! plays real git commands as cards. GitHub Skills runs short courses inside a repository of your own. Pro Git is the free official book, and Oh Shit, Git!?! is one page of fixes for the classic messes.\n\n' +
        "Above all, keep a throwaway practice repository. Before you run an unfamiliar command on real work, especially an agent's suggestion with reset, rebase, push --force or filter-repo, try it there first, compare `git log --oneline --graph --all` before and after, and let the reflog catch you if it goes wrong.",
      diagram: {
        kind: 'code',
        title: 'Where to practise next',
        text:
          'Learn Git Branching   learngitbranching.js.org   the graph, drawn as you type\n' +
          'Oh My Git!            ohmygit.org                Git as a card game\n' +
          'GitHub Skills         skills.github.com          courses in your own repository\n' +
          'Pro Git               git-scm.com/book           the free official book\n' +
          'Oh Shit, Git!?!       ohshitgit.com              fixes for classic messes',
      },
      remember: 'Try unfamiliar commands in a throwaway repo first, and read the graph before and after.',
      examples: [
        {
          run: 'git init ../git-sandbox',
          output: 'Initialized empty Git repository in /Users/alex/GitQuest/git-sandbox/.git/',
          note: 'A repository nobody depends on. Copy a messy situation into it and try the fix there first.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-three-dots',
      question: 'main got three new commits from Lea after Nova Bot branched off. What does git diff main...agent/csv-export --stat show?',
      options: [
        { id: 'a', text: "Only the agent's changes, compared with the commit where agent/csv-export left main." },
        { id: 'b', text: "The agent's changes plus Lea's three commits shown in reverse." },
        { id: 'c', text: 'Only the commits on main that the agent branch is missing.' },
        { id: 'd', text: 'Nothing, because three-dot diffs only work on merged branches.' },
      ],
      correct: 'a',
      explanation:
        "With three dots, git diff compares the merge base with the branch tip, so main's newer commits do not appear. A two-dot git diff main agent/csv-export would also show Lea's work undone, which is misleading when reviewing an agent.",
    },
    {
      id: 'q-stat-read',
      question: 'git diff main...agent/csv-quick --stat prints "app.ts | 2 +-", "export.ts | 1 +" and "notes.ts | 1 -". The task was a CSV export. What do you do?',
      options: [
        { id: 'a', text: 'Merge it: export.ts is there, and the rest is the agent tidying up.' },
        { id: 'b', text: 'Leave it unmerged: it rewrote app.ts and deleted notes.ts, which the task never asked for. Merge the focused branch instead.' },
        { id: 'c', text: 'Merge it, then revert notes.ts later.' },
        { id: 'd', text: 'Delete main and keep agent/csv-quick.' },
      ],
      correct: 'b',
      explanation:
        'The stat is the fastest red-flag check: files outside the task, and a 1 - line meaning a whole file was removed. Merging first and repairing later puts unreviewed changes on main.',
    },
    {
      id: 'q-rewind',
      question: "During a run, the agent edited app.ts with its edit tool and ran rm notes.ts in the shell. You use the agent's rewind. What is restored?",
      options: [
        { id: 'a', text: 'Both files, because rewind restores the whole folder.' },
        { id: 'b', text: "app.ts, but probably not notes.ts: rewind tracks the agent's file edits, not what shell commands did." },
        { id: 'c', text: 'Neither: rewind only restores the conversation.' },
        { id: 'd', text: 'Both, and it also removes any commits the agent made.' },
      ],
      correct: 'b',
      explanation:
        "Agent checkpoints record the edits made through the agent's own edit tools. Deletions, moves, installs and commits done in the shell are outside them. A git checkpoint (git branch checkpoint, then reset --hard and clean) covers every tracked file.",
    },
    {
      id: 'q-worktree-env',
      question: 'Right after git worktree add ../nova-tags agent/tags, you run ls -a .env ../nova-tags/.env. It prints "ls: ../nova-tags/.env: No such file or directory" and ".env". Why?',
      options: [
        { id: 'a', text: 'The worktree has its own empty .git, so it needs a fresh clone first.' },
        { id: 'b', text: 'A worktree is a checkout of tracked files; .env is ignored, so it stays in the original folder. Copy it over.' },
        { id: 'c', text: 'agent/tags was created before .env existed.' },
        { id: 'd', text: 'Worktrees copy everything but hide dotfiles.' },
      ],
      correct: 'b',
      explanation:
        'git worktree add checks out a commit, which only holds tracked files. Ignored and untracked files (.env, node_modules/) must be set up per worktree. The history is shared, the folder contents are not.',
    },
    {
      id: 'q-lease-stale',
      question:
        'Nova Bot force-pushed main on origin, replacing your commit X with its commit Y. You have not fetched since. You run git push --force-with-lease to put X back. What happens?',
      options: [
        { id: 'a', text: 'It succeeds: X is back on origin and Y is gone.' },
        { id: 'b', text: 'It is rejected as "stale info": your origin/main still says X, but the server has Y, so the lease does not match.' },
        { id: 'c', text: 'GitHub merges X and Y into one history.' },
        { id: 'd', text: 'It is rejected as non-fast-forward, and only --force could restore X.' },
      ],
      correct: 'b',
      explanation:
        'The lease checks that the server still has what your origin/main remembers. You last saw X, the server has Y, so Git refuses. After git fetch the same command would succeed and silently drop Y. Instead: fetch, look at git log main..origin/main, rebase your commits onto origin/main, then push.',
    },
    {
      id: 'q-committed-main',
      question: 'Nova Bot made two good commits directly on main (not pushed). Which sequence moves them to agent/fix and puts main back?',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: "Merge branch 'agent/theme'", parents: [], lane: 'main' },
          { id: 'F1', message: 'fix: search ignores case', parents: ['A'], lane: 'main' },
          { id: 'F2', message: 'test: search ignores case', parents: ['F1'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'F2',
      },
      options: [
        { id: 'a', text: 'git reset --hard HEAD~2, then git branch agent/fix' },
        { id: 'b', text: 'git branch agent/fix, then git reset --hard HEAD~2' },
        { id: 'c', text: 'git revert HEAD~2..HEAD, then git branch agent/fix' },
        { id: 'd', text: 'git switch -c agent/fix, then git reset --hard HEAD~2' },
      ],
      correct: 'b',
      explanation:
        'Name the commits first, then move main. Resetting first leaves agent/fix pointing at A (the work would only be in the reflog). Option d resets agent/fix, not main, because switch -c moved HEAD to the new branch. Revert is for pushed history and would keep the commits on main.',
    },
    {
      id: 'q-no-verify',
      question:
        'The committed pre-commit hook refuses staged .env files. The agent runs git commit --no-verify -m "feat: search notes" with .env staged. What happens?',
      options: [
        { id: 'a', text: 'The hook still runs and blocks the commit.' },
        { id: 'b', text: 'The commit is created with .env in it: --no-verify skips pre-commit and commit-msg hooks.' },
        { id: 'c', text: 'Git asks for confirmation first.' },
        { id: 'd', text: 'Git commits everything except .env.' },
      ],
      correct: 'b',
      explanation:
        'Local hooks are a seatbelt anyone can unbuckle. That is why AGENTS.md bans --no-verify, the agent settings deny it, and CI plus branch protection repeat the checks on the server.',
    },
    {
      id: 'q-settings-files',
      question:
        '.claude/ holds settings.json (new, for the team) and settings.local.json (listed in .gitignore). What does git status --short show for that folder, and what does git add .claude/ stage?',
      options: [
        { id: 'a', text: '"?? .claude/"; git add stages settings.json only, because settings.local.json is ignored.' },
        { id: 'b', text: 'Nothing, because one file in the folder is ignored.' },
        { id: 'c', text: '"?? .claude/settings.local.json"; git add stages both files.' },
        { id: 'd', text: '"?? .claude/"; git add stages both files, because ignore rules only apply to git status.' },
      ],
      correct: 'a',
      explanation:
        'git status collapses a folder of untracked files into one line, and it still appears because settings.json is untracked. git add skips ignored files, so only the shared settings enter the commit.',
    },
  ],
  theoryOnly: [
    'Co-Authored-By trailers and squashing agent commits',
    'Agents opening PRs (gh, GitHub MCP)',
    'Cloud and background agents',
    'Agents fixing CI',
    '.cursor/rules and copilot-instructions.md',
    'Agent permissions for git commands',
    'Branch protection as a guardrail',
    'Least-privilege tokens',
    'Hooks as guardrails',
    'Dev containers',
    'Worktree setup: untracked files, port and database clashes',
    'Keeping agent branches fresh (fetch + rebase origin/main)',
    'Undoing pushed agent changes (revert, reflog)',
    'Reviewing agent PRs with gh pr checkout',
    'Stacked PRs',
    'Giving agents good git context',
    'Branch far behind, two agents on the same files, force-push over my commits',
    'Practice resources (Learn Git Branching, Oh My Git!, GitHub Skills, Pro Git, Oh Shit Git) and a throwaway practice repo',
    'Commit failed (hook, no identity) and push denied (scopes, protection, SSH vs HTTPS)',
  ],
};
