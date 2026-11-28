/**
 * Lesson 8 — Team workflows: branching strategies, commit conventions, release and deploy flows, repo hygiene.
 * Prepares level 8 (src/game/levels/level8.ts): GitHub Flow, Conventional Commits, atomic commits, v1.1.0, hotfix 1.1.1.
 * Example outputs come from real runs (git 2.50) of the level's story in a temp repo; the local bare origin's path is
 * shown as the story URL, as git prints it for an https remote.
 */
import type { Lesson } from '../lesson-model';

const TO = 'To https://git.nova.example/nova.git';
const FROM = 'From https://git.nova.example/nova';

export const lesson8: Lesson = {
  levelId: 'team',
  title: 'Team workflows',
  summary:
    'How a team agrees on where work happens, what a commit message says, how a change travels from a branch to users, and how to ship, fix and roll back without surprises.',
  slides: [
    {
      kind: 'concept',
      id: 'github-flow',
      title: 'GitHub Flow: one short branch per change',
      body:
        'A workflow is a team agreement about three things: what `main` means, where unfinished work lives, and how a change reaches users. Git enforces none of it; habits, branch protection and CI do.\n\n' +
        'In GitHub Flow, `main` is always deployable. Every change, however small, gets a short-lived branch. You push it, open a pull request, CI runs, a teammate reviews, the branch is merged and deleted, and `main` is deployed.\n\n' +
        'A merge commit per feature (`--no-ff`, or GitHub\'s Create a merge commit button) means `main` reads like a list of shipped features. It suits web apps and services that deploy often and run only one version: the live one.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['v1.0.0'] },
          { id: 'B', message: 'feat(pin): pin a note to the top', parents: ['A'], lane: 'feature/pin' },
          { id: 'M', message: "Merge branch 'feature/pin'", parents: ['A', 'B'], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
        ],
        head: 'M',
        caption: 'Mission 8.1: branch, commit, push, merge with --no-ff, push main, delete feature/pin in both places.',
      },
      remember: 'Branch, push, review, merge, deploy, delete.',
      examples: [
        {
          run: 'git switch -c feature/pin',
          output: "Switched to a new branch 'feature/pin'",
          note: 'The branch starts at main. pin.ts is untracked, so it simply comes along; commit it here with git add pin.ts and a feat(pin) message.',
        },
        {
          run: 'git push -u origin feature/pin',
          output: `${TO}\n * [new branch]      feature/pin -> feature/pin\nbranch 'feature/pin' set up to track 'origin/feature/pin'.`,
          note: 'The branch now exists on origin. On GitHub this is the moment you open the pull request and CI starts.',
        },
        {
          run: 'git merge --no-ff --no-edit feature/pin',
          output: "Merge made by the 'ort' strategy.\n pin.ts | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 pin.ts",
          note: "Run on main after review. A fast-forward was possible, but --no-ff still made a merge commit, so git log --first-parent main shows one line: Merge branch 'feature/pin'.",
        },
        {
          run: 'git push origin --delete feature/pin',
          output: `${TO}\n - [deleted]         feature/pin`,
          note: 'After git push origin main and git branch -d feature/pin, this removes the server copy. The merge commit still records where the feature landed.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'trunk-based',
      title: 'Trunk-based development and feature flags',
      body:
        'Trunk-based teams integrate into `main` (the trunk) at least once a day. Branches, if any, live for hours. Small, frequent merges keep conflicts small, and nobody spends Friday integrating a month of work.\n\n' +
        'Unfinished features land in `main` too, hidden behind a feature flag. The code ships, but the new path runs only when the flag is on: for staff, for 5% of users, or for nobody yet. That separates deploy (the code is on the servers) from release (users see the feature). Remove each flag once its feature is fully on.\n\n' +
        'This only works with strong CI: if everyone merges daily, every merge must be tested automatically.',
      diagram: {
        kind: 'code',
        title: 'flags.ts and share.ts: shipped dark',
        text:
          "export const flags = { 'share-links': false };\n" +
          '\n' +
          "if (flags['share-links']) {\n" +
          '  showShareButton(note);   // new path: off until the flag is turned on\n' +
          '}\n' +
          '// When share links are fully rolled out: delete the flag and this if.',
      },
      remember: 'Merge small and daily; hide unfinished work behind a flag, not a branch.',
      examples: [
        {
          run: 'git add flags.ts && git commit -m "feat(share): add the share-links flag, off by default"',
          output: '[main cd65658] feat(share): add the share-links flag, off by default\n 1 file changed, 1 insertion(+)\n create mode 100644 flags.ts',
          note: 'A small, safe commit straight on main: the flag exists, but nothing changes for users yet.',
        },
        {
          run: 'git pull --rebase',
          output: `${FROM}\n   a5b0379..78c6f86  main       -> origin/main\nSuccessfully rebased and updated refs/heads/main.`,
          note: "Lea pushed a README fix in the meantime. Rebasing puts your one commit on top of hers, so main stays a straight line.",
        },
        {
          run: 'git push origin main',
          output: `${TO}\n   78c6f86..3f87a24  main -> main`,
          note: 'Integrated within minutes of writing it. Repeat this many times a day and conflicts never get big.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'git-flow',
      title: 'Git Flow: develop, release and hotfix branches',
      body:
        'Git Flow (2010) uses two long-lived branches. `main` holds only released versions, each one tagged. `develop` collects finished features, which branch from it and merge back into it.\n\n' +
        'To ship, you cut `release/1.2` from `develop`, where only fixes land while it is tested. It then merges into `main` (tagged `v1.2.0`) and back into `develop`. An urgent fix branches from `main` as `hotfix/1.2.1` and also merges both ways.\n\n' +
        'It fits software shipped as numbered versions on a schedule: desktop and mobile apps, libraries, firmware. For a web app deployed many times a day it is mostly ceremony. Its lasting idea is the hotfix built on what users run, which you do in mission 8.5.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'chore(release): v1.1.0', parents: [], lane: 'main', refs: ['v1.1.0'] },
          { id: 'F1', message: 'feat(share): share a note by link', parents: ['A'], lane: 'feature/share' },
          { id: 'D1', message: "Merge branch 'feature/share' into develop", parents: ['A', 'F1'], lane: 'develop' },
          { id: 'R1', message: 'chore(release): v1.2.0', parents: ['D1'], lane: 'release/1.2' },
          { id: 'M1', message: "Merge branch 'release/1.2'", parents: ['A', 'R1'], lane: 'main', refs: ['v1.2.0'] },
          { id: 'D2', message: "Merge branch 'release/1.2' into develop", parents: ['D1', 'R1'], lane: 'develop', refs: ['develop'] },
          { id: 'H1', message: 'fix(search): handle an empty query', parents: ['M1'], lane: 'hotfix/1.2.1' },
          { id: 'M2', message: "Merge branch 'hotfix/1.2.1'", parents: ['M1', 'H1'], lane: 'main', refs: ['HEAD → main', 'v1.2.1'] },
        ],
        head: 'M2',
        caption: 'Features go through develop; releases and hotfixes merge into main, get a tag, and flow back to develop (hotfix back-merge not drawn).',
      },
      remember: 'Git Flow: main = releases, develop = next release, hotfix = patch on a tag.',
      examples: [
        {
          run: 'git switch -c release/1.2 develop',
          output: "Switched to a new branch 'release/1.2'",
          note: 'The release branch freezes what develop held. Only fixes go here, such as the version bump in CHANGELOG.md.',
        },
        {
          run: 'git switch main && git merge --no-ff --no-edit release/1.2',
          output: "Switched to branch 'main'\nMerge made by the 'ort' strategy.\n CHANGELOG.md | 1 +\n share.ts     | 1 +\n 2 files changed, 2 insertions(+)\n create mode 100644 share.ts",
          note: 'main moves only when a release is done: share.ts and the changelog arrive together, in one merge commit.',
        },
        {
          run: 'git tag -a v1.2.0 -m "Nova 1.2.0"',
          note: 'No output. Every commit on main gets a version tag, so main is literally the list of releases.',
        },
        {
          run: 'git switch develop && git merge --no-edit release/1.2',
          output: "Switched to branch 'develop'\nUpdating b78f8eb..bd31135\nFast-forward\n CHANGELOG.md | 1 +\n 1 file changed, 1 insertion(+)",
          note: 'The fixes made on the release branch flow back, so the next release keeps them. Forget this step and 1.3.0 loses them.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'gitlab-flow',
      title: 'GitLab Flow, release branches and backports',
      body:
        'GitLab Flow keeps feature branches and adds branches that mirror reality. With environment branches, `main` deploys to staging and `production` deploys to production; you promote by merging `main` into `production`. When you support several versions at once (an app store build, an LTS line), you keep a release branch per version, such as `release/1.x`, that only receives fixes.\n\n' +
        'The rule is upstream first: fix the bug on `main`, then backport the commit to each release branch with `git cherry-pick -x`. Fixing only the release branch is how a bug comes back in the next version.\n\n' +
        'A cherry-pick creates a new commit with a new hash, because its parent differs. `-x` writes the original hash into the message so the copy can be traced.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'chore(release): v1.1.0', parents: [], lane: 'main', refs: ['v1.1.0'] },
          { id: 'B', message: 'feat(share): share a note by link', parents: ['A'], lane: 'main' },
          { id: 'C', message: 'fix(search): handle an empty query', parents: ['B'], lane: 'main', refs: ['main'] },
          { id: "C'", message: 'fix(search): handle an empty query (cherry picked from C)', parents: ['A'], lane: 'release/1.x', refs: ['HEAD → release/1.x'] },
        ],
        head: "C'",
        caption: 'Upstream first: the fix lands on main (C), then git cherry-pick -x copies it to release/1.x as a new commit.',
      },
      remember: 'Fix main first, then cherry-pick -x the fix into every release you still support.',
      examples: [
        {
          run: 'git commit -am "fix(search): handle an empty query"',
          output: '[main cbd52ac] fix(search): handle an empty query\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'Upstream first: the fix lands on main, after Lea\'s unreleased share feature.',
        },
        {
          run: 'git switch -c release/1.x v1.1.0',
          output: "Switched to a new branch 'release/1.x'",
          note: 'The support branch for the 1.x line starts at the release users run (on a real team it already exists).',
        },
        {
          run: 'git cherry-pick -x main',
          output: '[release/1.x a590447] fix(search): handle an empty query\n Date: Wed Nov 25 14:32:21 2026 +0530\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'Only the commit at the tip of main is copied, not share.ts. New hash (a590447), same change.',
        },
        {
          run: 'git log -1 --format=%B',
          output: 'fix(search): handle an empty query\n\n(cherry picked from commit cbd52aca1d2703a3d89e42ad91fbbb37ec9e07c4)',
          note: 'That last line is what -x added: anyone reading release/1.x can find the original fix on main.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'fork-or-shared',
      title: 'Fork-and-PR or a shared repository',
      body:
        'In a shared repository every teammate pushes branches to the same `origin`, with branch protection on `main` and pull requests between branches. That is the norm inside a company.\n\n' +
        'Open source works differently, because strangers cannot get write access. A contributor forks the project, pushes branches to the fork, and opens a pull request from the fork into the project. Locally they keep two remotes: `origin` for the fork they push to, `upstream` for the project they fetch from. Workflows triggered by a pull request from a fork get no secrets, so a stranger\'s code cannot steal them.\n\n' +
        'A fork does not update itself: you fetch `upstream` and bring its `main` into yours, or press Sync fork on GitHub.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'up', label: 'upstream', detail: 'github.com/nova/notes (read-only to you)', row: 0 },
          { id: 'fork', label: 'origin (your fork)', detail: 'you push here', row: 0 },
          { id: 'local', label: 'your clone', detail: 'two remotes', row: 1 },
        ],
        edges: [
          { from: 'up', to: 'local', label: 'git fetch upstream' },
          { from: 'local', to: 'fork', label: 'git push origin feature/pin' },
          { from: 'fork', to: 'up', label: 'pull request' },
        ],
        caption: 'Fork-and-PR: fetch from upstream, push to your fork, propose the change with a pull request.',
      },
      remember: 'Shared repo: push branches to origin. Fork: push to your fork, fetch from upstream.',
      examples: [
        {
          run: 'git remote add upstream https://github.com/nova/notes.git',
          note: 'No output. Your clone now knows two addresses: origin (your fork) and upstream (the project).',
        },
        {
          run: 'git fetch upstream',
          output: 'From https://github.com/nova/notes\n * [new branch]      main       -> upstream/main',
          note: 'The project\'s main arrives as upstream/main. Your own main has not moved.',
        },
        {
          run: 'git merge --ff-only upstream/main',
          output: 'Updating 0092171..e5f4c20\nFast-forward\n share.ts | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 share.ts',
          note: "Lea's share.ts, merged upstream, is now in your main. --ff-only refuses if your main has commits of its own, so nothing gets tangled.",
        },
        {
          run: 'git push origin main',
          output: `${TO}\n   1ba7701..e5f4c20  main -> main`,
          note: 'Your fork is in sync. Start the next feature branch from here so its pull request contains only your change.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'conventional-commits',
      title: 'Conventional Commits: messages a robot can read',
      body:
        'Conventional Commits is a small grammar for the subject line: `type(scope): description`. `feat` adds a capability, `fix` repairs a bug, and `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `style` and `revert` cover the rest. The scope is optional and names the area.\n\n' +
        'Tools read it: `fix` means a patch release (1.1.0 to 1.1.1), `feat` a minor one (1.2.0), and a `!` after the type or a `BREAKING CHANGE:` footer a major one (2.0.0). Write the description in the imperative, lower case, no period.\n\n' +
        'Teams enforce it with commitlint in a `commit-msg` hook and again in CI, because any hook can be skipped. With squash merges, the pull request title becomes the subject, so the check runs on PR titles.',
      diagram: {
        kind: 'code',
        title: 'Subjects and the version they produce (from 1.1.0)',
        text:
          'docs: fix typo in README                 -> no release\n' +
          'fix(search): ignore case                 -> 1.1.1  (patch)\n' +
          'feat(export): export a note as Markdown  -> 1.2.0  (minor)\n' +
          'feat(sync)!: store notes in SQLite       -> 2.0.0  (major)\n' +
          '\n' +
          'refactor(store): drop the JSON backend\n' +
          '\n' +
          'BREAKING CHANGE: notes.json is no longer read.   -> 2.0.0',
      },
      remember: 'feat = minor, fix = patch, ! or BREAKING CHANGE = major.',
      examples: [
        {
          run: 'git add export.ts && git commit -m "Markdown export"',
          output: '[main c2045e1] Markdown export\n 1 file changed, 1 insertion(+)\n create mode 100644 export.ts',
          note: 'Git accepts any message. A release script would not know whether this is a feature or a fix.',
        },
        {
          run: 'git commit --amend -m "feat(export): export a note as Markdown"',
          output: '[main 90f609d] feat(export): export a note as Markdown\n Date: Wed Nov 25 14:32:20 2026 +0530\n 1 file changed, 1 insertion(+)\n create mode 100644 export.ts',
          note: 'Before pushing, --amend replaces the last commit (new hash) with a conventional subject: feat, scope export.',
        },
        {
          run: 'git log --format=%s v1.0.0..HEAD',
          output: "feat(export): export a note as Markdown\nMerge branch 'feature/pin'\nfeat(pin): pin a note to the top",
          note: 'What a release tool reads after mission 8.2: two feat subjects since v1.0.0, so the next version is 1.1.0.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'release-automation',
      title: 'Releases: changelog, annotated tag, push the tag',
      body:
        'A release is a commit plus an annotated tag on it, with a changelog that says what changed. Versions read MAJOR.MINOR.PATCH. The tag is the source of truth: build servers deploy tags, and users report bugs against them. A plain `git push` never sends tags.\n\n' +
        'Tools automate the number and the notes from Conventional Commits. semantic-release runs in CI on every push to `main` and tags, writes notes and publishes with no human step. release-please opens a release pull request with the version bump and changelog; merging it creates the tag, so a human chooses when to ship. changesets, popular in monorepos, has each pull request add a `.changeset/*.md` file saying what bumps and why.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'commits', label: 'commits on main', detail: 'feat:, fix:, BREAKING CHANGE', row: 0 },
          { id: 'tool', label: 'release tool', detail: 'computes 1.2.0', row: 0 },
          { id: 'tag', label: 'tag v1.2.0', detail: '+ CHANGELOG.md', row: 0 },
          { id: 'rel', label: 'GitHub release', detail: 'notes, assets', row: 1 },
          { id: 'pub', label: 'publish / deploy', detail: 'npm, app store, servers', row: 1 },
        ],
        edges: [
          { from: 'commits', to: 'tool', label: 'read subjects' },
          { from: 'tool', to: 'tag', label: 'bump + changelog' },
          { from: 'tag', to: 'rel' },
          { from: 'rel', to: 'pub', label: 'on: release' },
        ],
        caption: 'Conventional subjects in, version number, tag and changelog out.',
      },
      remember: 'Tags are releases; tools only decide the number and write the notes.',
      examples: [
        {
          run: 'git log v1.0.0..HEAD --no-merges --format="- %s"',
          output: '- docs: fix typo in README\n- fix(search): ignore case\n- feat(export): export a note as Markdown\n- feat(pin): pin a note to the top',
          note: 'Every change since the last release, merge commits left out: the changelog draft for mission 8.4. Redirect it into CHANGELOG.md and commit it.',
        },
        {
          run: 'git tag -a v1.1.0 -m "Nova 1.1.0" && git push',
          output: `${TO}\n   1cafc54..2f9080f  main -> main`,
          note: 'The changelog commit went up, but there is no tag line: the build server sees no release yet.',
        },
        {
          run: 'git push origin v1.1.0',
          output: `${TO}\n * [new tag]         v1.1.0 -> v1.1.0`,
          note: 'Tags travel only when you name them (or push with --follow-tags).',
        },
        {
          run: 'git ls-remote --tags origin',
          output:
            '86f17a9abacac4113d568bacbfccb58082ddb0f9\trefs/tags/v1.0.0\n737f981f25d955530eb3de4054b3ccde7a1047da\trefs/tags/v1.0.0^{}\n5a5c21c2bb8c4106dbf399fd51915f9dc3b3e691\trefs/tags/v1.1.0\n2f9080f4ca36ab1a95ef2d07a0654a6d09cbcf6f\trefs/tags/v1.1.0^{}',
          note: 'Proof from the server. Each annotated tag shows twice: the tag object, and with ^{} the commit it points at (2f9080f, the changelog commit).',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'atomic-and-pr-size',
      title: 'Atomic commits, small pull requests, kind reviews',
      body:
        'An atomic commit holds one idea and leaves the project working. Then revert, cherry-pick and bisect act on exactly one change: if the search fix and a README typo share a commit, reverting the fix brings the typo back. When two ideas share one file, `git add -p` lets you stage hunk by hunk.\n\n' +
        'The same logic scales to pull requests. A 50-line PR gets real comments; a 2,000-line PR gets "looks good". Keep refactors apart from behaviour changes, and stack dependent PRs instead of piling everything into one.\n\n' +
        'As an author, review your own diff first, say why in the description and link the issue (`Closes #42`). As a reviewer, ask questions, mark optional points "nit:", and approve when it is good enough, not when it is how you would have written it. During review, push follow-up commits rather than force-pushing, so reviewers see what changed.',
      diagram: {
        kind: 'areas',
        files: [
          { path: 'search.ts', disk: 'ignore case', index: 'ignore case', head: 'case-sensitive' },
          { path: 'README.md', disk: 'typo fixed', index: 'strat (typo)', head: 'strat (typo)' },
        ],
        caption: 'Mission 8.3: stage only search.ts and commit it as fix(search); then commit README.md alone as docs.',
      },
      remember: 'One idea per commit, one purpose per pull request.',
      examples: [
        {
          run: 'git status --short',
          output: ' M README.md\n M search.ts',
          note: 'Two unrelated edits on disk. git commit -a now would glue them into one commit.',
        },
        {
          run: 'git add search.ts && git commit -m "fix(search): ignore case"',
          output: '[main aa44460] fix(search): ignore case\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: '1 file changed: only what was staged went in. README.md is still modified on disk.',
        },
        {
          run: 'git commit -am "docs: fix typo in README"',
          output: '[main 1cafc54] docs: fix typo in README\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'Now -a is safe: the only change left is the typo.',
        },
        {
          run: 'git log --oneline --stat -2',
          output:
            '1cafc54 docs: fix typo in README\n README.md | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)\naa44460 fix(search): ignore case\n search.ts | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'One file per commit. If QA rejects the search fix, git revert aa44460 undoes it and keeps the README fix.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'merge-policy',
      title: 'Merge commit, squash or rebase: pick a history policy',
      body:
        'GitHub offers three merge buttons. Create a merge commit keeps every branch commit plus a merge commit. Squash and merge turns the whole branch into one new commit on `main`. Rebase and merge replays each commit on top of `main` with no merge commit.\n\n' +
        'Squash keeps `main` to one commit per PR, easy to revert, and makes "wip" and "fix typo" disappear. The cost: the steps are gone from `main`, and since the squash commit is new, git no longer sees the branch as merged. Keeping every commit pays off when each one is atomic and worth bisecting.\n\n' +
        'Write the choice in CONTRIBUTING.md and enforce it in the repository settings, so history looks the same whoever clicks the button.',
      diagram: {
        kind: 'before-after',
        command: 'Squash and merge PR #12 (feature/tags)',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: "Merge branch 'feature/pin'", parents: [], lane: 'main', refs: ['main'] },
            { id: 'B1', message: 'wip: tags', parents: ['A'], lane: 'feature/tags' },
            { id: 'B2', message: 'fix typo', parents: ['B1'], lane: 'feature/tags' },
            { id: 'B3', message: 'add test', parents: ['B2'], lane: 'feature/tags', refs: ['HEAD → feature/tags'] },
          ],
          head: 'B3',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: "Merge branch 'feature/pin'", parents: [], lane: 'main' },
            { id: 'B1', message: 'wip: tags', parents: ['A'], lane: 'feature/tags', ghost: true },
            { id: 'B2', message: 'fix typo', parents: ['B1'], lane: 'feature/tags', ghost: true },
            { id: 'B3', message: 'add test', parents: ['B2'], lane: 'feature/tags', ghost: true, refs: ['feature/tags'] },
            { id: 'S', message: 'feat(tags): show tags under each note (#12)', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'S',
        },
        caption: 'Squash creates one new commit S on main. The branch commits are not its ancestors, so git branch -d refuses: use -D after the PR is merged.',
      },
      remember: 'Squash for a tidy main; keep commits when each one is worth bisecting.',
      examples: [
        {
          run: 'git merge --squash feature/tags',
          output:
            'Updating 1ba7701..be26241\nFast-forward\nSquash commit -- not updating HEAD\n tags.test.ts | 1 +\n tags.ts      | 1 +\n 2 files changed, 2 insertions(+)\n create mode 100644 tags.test.ts\n create mode 100644 tags.ts',
          note: 'This is what the Squash and merge button does. The three branch commits become staged changes; main has not moved yet.',
        },
        {
          run: 'git commit -m "feat(tags): show tags under each note (#12)"',
          output: '[main 0092171] feat(tags): show tags under each note (#12)\n 2 files changed, 2 insertions(+)\n create mode 100644 tags.test.ts\n create mode 100644 tags.ts',
          note: 'One commit with the PR title as its subject. "wip: tags" and "fix typo" never reach main.',
        },
        {
          run: 'git branch -d feature/tags',
          output:
            "error: the branch 'feature/tags' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D feature/tags'\nhint: Disable this message with \"git config set advice.forceDeleteBranch false\"",
          note: 'Expected after a squash: -d checks ancestry, and the branch commits are not ancestors of 0092171. The content is on main, so -D is safe.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'ci-cd',
      title: 'CI, continuous delivery, continuous deployment',
      body:
        'Continuous integration (CI) builds and tests every push and pull request, and people merge into `main` often. Continuous delivery adds: every green `main` could go to production with one click. Continuous deployment removes the click. Same pipeline; the difference is who presses the button.\n\n' +
        'Preview deployments give each pull request its own temporary URL, so reviewers can click through the change. Environment promotion builds once and moves that exact artifact from staging to production; rebuilding per stage would test one thing and ship another.\n\n' +
        'Pipelines ask git which version they are building. `git describe` names any commit relative to the nearest tag, and fails with `--exact-match` when the commit is not a release.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'pr', label: 'pull request', detail: 'CI: lint + tests', row: 0 },
          { id: 'prev', label: 'preview URL', detail: 'pr-12.nova.dev', row: 1 },
          { id: 'main', label: 'merge to main', detail: 'build artifact once', row: 0 },
          { id: 'stg', label: 'staging', detail: 'same artifact', row: 0 },
          { id: 'prod', label: 'production', detail: 'click (delivery) or auto (deployment)', row: 0 },
        ],
        edges: [
          { from: 'pr', to: 'prev', label: 'deploy preview' },
          { from: 'pr', to: 'main', label: 'review + green' },
          { from: 'main', to: 'stg', label: 'deploy' },
          { from: 'stg', to: 'prod', label: 'promote' },
        ],
        caption: 'Build once, promote the same artifact. Continuous deployment makes the last arrow automatic.',
      },
      remember: 'CI tests every change; delivery makes it shippable; deployment ships it.',
      examples: [
        {
          run: 'git describe --tags',
          output: 'v1.1.0-2-g58a9b2d',
          note: 'On main after mission 8.5: 2 commits past v1.1.0, at commit 58a9b2d. A build stamps this into the app, so staging always says exactly what it runs.',
        },
        {
          run: 'git describe --exact-match',
          output: "fatal: no tag exactly matches '58a9b2d3d7d709f865b8f7afb1e7266b7ae6be05'",
          note: 'main\'s tip is not a release. A pipeline uses this failure to deploy to staging only.',
        },
        {
          run: 'git describe --exact-match hotfix/1.1.1',
          output: 'v1.1.1',
          note: 'The hotfix commit carries a release tag, so this build may be promoted to production.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'hotfix-rollback',
      title: 'Hotfixes, rollbacks and rolling forward',
      body:
        "Users run a release, not `main`. When 1.1.0 has a bug and `main` already holds unreleased work (Lea's share links), a fix made on `main` would ship that work too. So the hotfix starts from the tag, gets its own tag, and is then brought back to `main`, or 1.2.0 would ship the bug again. That is mission 8.5.\n\n" +
        'For a service, the fastest way out of a bad deploy is usually a rollback: redeploy the previous tag, with no git change at all, then fix calmly. In git, `git revert` undoes a change on `main` with a new commit (`-m 1` for a merged PR), which is safe on a shared branch, unlike `reset`.\n\n' +
        'Rolling forward means shipping a new fix instead of going back. It is fine when the fix is small and certain; when in doubt, roll back first.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'chore(release): v1.1.0', parents: [], lane: 'main', refs: ['v1.1.0'] },
          { id: 'S', message: 'feat(share): share a note by link', parents: ['A'], lane: 'main' },
          { id: 'H', message: 'fix(search): handle an empty query', parents: ['A'], lane: 'hotfix/1.1.1', refs: ['v1.1.1', 'hotfix/1.1.1'] },
          { id: "H'", message: 'fix(search): handle an empty query', parents: ['S'], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
        ],
        head: "H'",
        caption: 'Mission 8.5: v1.1.1 = v1.1.0 + the fix, without share.ts. The same fix is cherry-picked onto main.',
      },
      remember: 'Hotfix from the tag, then bring the fix home to main.',
      examples: [
        {
          run: 'git switch -c hotfix/1.1.1 v1.1.0',
          output: "Switched to a new branch 'hotfix/1.1.1'",
          note: 'The branch starts at the release tag, so share.ts is not in the working directory. Fix search.ts here.',
        },
        {
          run: 'git commit -am "fix(search): handle an empty query"',
          output: '[hotfix/1.1.1 cd4aab2] fix(search): handle an empty query\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'v1.1.0 plus exactly one change: that is what a patch release must be.',
        },
        {
          run: 'git tag -a v1.1.1 -m "Nova 1.1.1" && git push origin v1.1.1',
          output: `${TO}\n * [new tag]         v1.1.1 -> v1.1.1`,
          note: 'Pushing the tag pushes the commit it points at too. The build server can ship 1.1.1 now.',
        },
        {
          run: 'git cherry-pick hotfix/1.1.1',
          output: '[main c42ff54] fix(search): handle an empty query\n Date: Wed Nov 25 14:30:14 2026 +0530\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: "Run on main after git switch main and git pull brought Lea's share.ts. The fix now sits on top of her work; git push and main can never regress.",
        },
      ],
    },
    {
      kind: 'concept',
      id: 'hygiene',
      title: 'Repo hygiene and onboarding',
      body:
        'A healthy repository explains itself. README.md says what it is and how to run it. CONTRIBUTING.md holds the workflow from this lesson: branch names, commit format, merge policy. CODE_OF_CONDUCT.md, LICENSE, SECURITY.md, CHANGELOG.md and `.github/` templates complete the set.\n\n' +
        'Style arguments belong to machines: `.editorconfig` for indentation and line endings, linters and formatters in a pre-commit hook for fast feedback, and again in CI as the real gate.\n\n' +
        'Branches pile up. Turn on Automatically delete head branches, prune dead `origin/*` names, and delete merged local branches. Archive a repo nobody maintains: it becomes read-only and says so. The test of all this is onboarding: a new teammate should get from clone to a first merged pull request on day one.',
      diagram: {
        kind: 'code',
        title: 'A tidy repository root',
        text:
          '.editorconfig            indent, line endings, final newline\n' +
          '.gitattributes           * text=auto eol=lf\n' +
          '.gitignore               node_modules/, .env, dist/\n' +
          '.github/\n' +
          '  CODEOWNERS             who reviews which paths\n' +
          '  PULL_REQUEST_TEMPLATE.md\n' +
          '  ISSUE_TEMPLATE/bug.yml\n' +
          '  workflows/ci.yml       lint + tests on every PR\n' +
          'CHANGELOG.md   CODE_OF_CONDUCT.md   CONTRIBUTING.md\n' +
          'LICENSE        README.md            SECURITY.md',
      },
      remember: 'Write the rules down, let tools enforce them, prune what is dead.',
      examples: [
        {
          run: 'git branch --merged main',
          output: '  feature/pin\n* main',
          note: 'feature/pin is fully contained in main, so deleting it loses nothing.',
        },
        {
          run: 'git branch -d feature/pin',
          output: 'Deleted branch feature/pin (was 5205e8d).',
          note: 'The (was 5205e8d) is your undo: git branch feature/pin 5205e8d would bring it back.',
        },
        {
          run: 'git fetch --prune',
          output: `${FROM}\n - [deleted]         (none)     -> origin/feature/pin`,
          note: "In Lea's clone, after the branch was deleted on origin: her stale origin/feature/pin disappears. A plain fetch would keep it forever.",
        },
        {
          run: 'git config fetch.prune true',
          note: 'No output. From now on every fetch and pull prunes automatically.',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Commands for team workflows',
      rows: [
        { command: 'git switch -c BRANCH', does: 'Start a short-lived branch for one change (GitHub Flow).', example: 'git switch -c feature/pin' },
        { command: 'git push -u origin BRANCH', does: 'Publish the branch and set its upstream; this is where a pull request opens.', example: 'git push -u origin feature/pin' },
        { command: 'git merge --no-ff --no-edit BRANCH', does: 'Merge with a merge commit even when a fast-forward is possible.', example: 'git merge --no-ff --no-edit feature/pin' },
        { command: 'git merge --squash BRANCH', does: 'Stage the whole branch as one change; commit it yourself (what Squash and merge does).', example: 'git merge --squash feature/tags' },
        { command: 'git branch -d BRANCH', does: 'Delete a merged local branch (refuses if it is not merged).', example: 'git branch -d feature/pin' },
        { command: 'git branch -D BRANCH', does: 'Force-delete a branch, e.g. after a squash merge. Unmerged commits are then only in the reflog.', example: 'git branch -D feature/tags', danger: true },
        { command: 'git push origin --delete BRANCH', does: 'Delete the branch on origin.', example: 'git push origin --delete feature/pin', danger: true },
        { command: 'git commit -m "type(scope): description"', does: 'A Conventional Commits subject.', example: 'git commit -m "feat(export): export a note as Markdown"' },
        { command: 'git add FILE  /  git add -p', does: 'Stage one file, or choose hunk by hunk, to keep commits atomic.', example: 'git add search.ts' },
        { command: 'git log TAG..HEAD --no-merges --format="- %s"', does: 'List every change since the last release: a changelog draft.', example: 'git log v1.0.0..HEAD --no-merges --format="- %s"' },
        { command: 'git tag -a TAG -m MESSAGE', does: 'Create an annotated release tag on the current commit.', example: 'git tag -a v1.1.0 -m "Nova 1.1.0"' },
        { command: 'git push origin TAG  /  git push --follow-tags', does: 'Send a tag; plain git push never sends tags.', example: 'git push origin v1.1.0' },
        { command: 'git switch -c hotfix/X.Y.Z vX.Y.Z', does: 'Start a hotfix from the release users run, not from main.', example: 'git switch -c hotfix/1.1.1 v1.1.0' },
        { command: 'git cherry-pick [-x] COMMIT', does: 'Copy a fix to another branch; -x records where it came from (backports).', example: 'git cherry-pick -x main' },
        { command: 'git revert [-m 1] COMMIT', does: 'Undo a commit, or a merged pull request with -m 1, by adding a new commit. Safe on shared branches.', example: 'git revert --no-edit HEAD' },
        { command: 'git describe --tags [--exact-match]', does: 'Name a commit after the nearest tag; --exact-match fails unless it is a release.', example: 'git describe --tags' },
        { command: 'git branch --merged main  /  git fetch --prune', does: 'Find local branches safe to delete; drop origin/* names deleted on the server.', example: 'git fetch --prune' },
        { command: 'git log --first-parent --oneline main', does: 'Read main as one line per merged feature.', example: 'git log --first-parent --oneline main' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Team workflow mistakes and the way out',
      items: [
        {
          mistake: 'Starting a hotfix from main, which already holds unreleased work.',
          fix: 'Branch from the release tag: git switch -c hotfix/1.1.1 v1.1.0. If you already committed the fix on main, cherry-pick it onto a branch made from the tag.',
        },
        {
          mistake: 'Shipping the hotfix but forgetting main, so the next release brings the bug back.',
          fix: 'Fix upstream first when you can; otherwise cherry-pick or merge the hotfix into main right after tagging.',
        },
        {
          mistake: 'Tagging a release and assuming it reached origin.',
          fix: 'git push origin v1.1.0 or git push --follow-tags. Check with git ls-remote --tags origin.',
        },
        {
          mistake: 'One commit mixing a bug fix and an unrelated edit, so it cannot be reverted alone.',
          fix: 'Before pushing: git reset HEAD~1 (keeps the changes on disk), then stage and commit each idea separately.',
        },
        {
          mistake: 'A commit subject like "Fixed stuff" fails commitlint or confuses the release tool.',
          fix: 'git commit --amend -m "fix(search): ignore case" before pushing. With squash merges, fix the PR title instead.',
        },
        {
          mistake: 'git branch -d says a squash-merged branch is not fully merged.',
          fix: 'Expected: squash made a new commit. Confirm the PR is merged, then git branch -D.',
        },
        {
          mistake: 'Hundreds of stale branches locally and on origin.',
          fix: 'git fetch --prune (or fetch.prune true), git branch --merged main for local cleanup, and the Automatically delete head branches setting.',
        },
        {
          mistake: 'A long-lived feature branch that now conflicts with everything.',
          fix: 'Merge or rebase main into it often, split it into smaller PRs, and hide unfinished parts behind a feature flag.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-hotfix-base',
      question: "Users on 1.1.0 hit a search bug. main already contains Lea's unreleased share feature. Where should the hotfix branch start?",
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'chore(release): v1.1.0', parents: [], lane: 'main', refs: ['v1.1.0'] },
          { id: 'S', message: 'feat(share): share a note by link', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'S',
      },
      options: [
        { id: 'a', text: 'At main (S), so the fix includes the newest code.' },
        { id: 'b', text: 'At v1.1.0 (A), then tag v1.1.1 and bring the fix back to main.' },
        { id: 'c', text: 'Commit the fix directly on main and tag that commit v1.1.1.' },
        { id: 'd', text: 'At the first commit of the repository, to be safe.' },
      ],
      correct: 'b',
      explanation:
        'A patch release must be the release plus the fix and nothing else. Starting at main would ship the unreleased share feature inside 1.1.1. Afterwards the fix still has to reach main, by cherry-pick or merge, or 1.2.0 regresses.',
    },
    {
      id: 'q-version-bump',
      question:
        'git log v2.3.1..HEAD --format=%s prints "fix(sync): retry on timeout", "feat(tags): colour tags" and "docs: update README". With Conventional Commits, what is the next version?',
      options: [
        { id: 'a', text: '2.3.2' },
        { id: 'b', text: '2.4.0' },
        { id: 'c', text: '3.0.0' },
        { id: 'd', text: '2.3.1, because docs changes do not count' },
      ],
      correct: 'b',
      explanation:
        'The highest bump wins: feat means a minor release, so 2.3.1 becomes 2.4.0 and the patch resets to 0. Only a ! after the type or a BREAKING CHANGE: footer would make it 3.0.0.',
    },
    {
      id: 'q-tag-push',
      question:
        'You ran git tag -a v1.1.0 -m "Nova 1.1.0", then git push. It printed "1cafc54..2f9080f  main -> main". What does git ls-remote --tags origin show now?',
      options: [
        { id: 'a', text: 'v1.0.0 only: a plain git push sends the branch, not the tag. Run git push origin v1.1.0.' },
        { id: 'b', text: 'v1.0.0 and v1.1.0, because the tag points at the pushed commit.' },
        { id: 'c', text: 'Nothing: annotated tags cannot be pushed, only lightweight ones.' },
        { id: 'd', text: 'v1.1.0 only, because the new tag replaces the old one.' },
      ],
      correct: 'a',
      explanation:
        'The push output has no "[new tag]" line, and that is the clue. Tags travel when you name them, or with --follow-tags, which sends annotated tags that point into the commits being pushed.',
    },
    {
      id: 'q-atomic',
      question:
        'git log --oneline --stat -2 shows 1cafc54 "docs: fix typo in README" (README.md) and aa44460 "fix(search): ignore case" (search.ts). QA rejects the search fix. What does git revert aa44460 do?',
      options: [
        { id: 'a', text: 'Adds a commit that undoes the search.ts change; the README fix stays.' },
        { id: 'b', text: 'Deletes aa44460 and 1cafc54 from history.' },
        { id: 'c', text: 'Undoes both commits, because the README commit came later.' },
        { id: 'd', text: 'Fails, because aa44460 is not the last commit.' },
      ],
      correct: 'a',
      explanation:
        'revert works on whole commits and adds a new one with the opposite change. Because each commit holds one idea, undoing the fix touches only search.ts. Had both edits shared one commit, the typo would come back too.',
    },
    {
      id: 'q-squash-delete',
      question: 'Your PR from feature/tags was squash-merged. You pull main and run git branch -d feature/tags. What happens?',
      options: [
        { id: 'a', text: 'The branch is deleted, because its changes are in main.' },
        { id: 'b', text: "git prints \"error: the branch 'feature/tags' is not fully merged\": the squash commit is new, so the branch commits are not ancestors of main." },
        { id: 'c', text: 'git deletes the branch and also removes the squash commit from main.' },
        { id: 'd', text: 'git asks GitHub whether the PR was merged and decides from that.' },
      ],
      correct: 'b',
      explanation:
        'git branch -d checks ancestry, not content. A squash merge creates one new commit, so the original commits never become part of main. -D is safe here because the content is in main already.',
    },
    {
      id: 'q-backport',
      question: 'On release/1.x you run git cherry-pick -x main. What do you get?',
      options: [
        { id: 'a', text: 'A new commit on release/1.x with the same change as main\'s tip, a new hash, and "(cherry picked from commit ...)" in its message.' },
        { id: 'b', text: 'release/1.x now contains every commit of main.' },
        { id: 'c', text: 'The same commit, with the same hash, now on both branches.' },
        { id: 'd', text: 'main moves to release/1.x.' },
      ],
      correct: 'a',
      explanation:
        'cherry-pick copies one commit (here the one main points at). Its parent differs, so the hash differs. -x appends the original hash, which is how backports stay traceable to the upstream-first fix on main.',
    },
    {
      id: 'q-delivery',
      question: 'Every merge to main builds, tests and deploys to staging automatically. Production gets the same build when a person clicks Promote. Which practice is this?',
      options: [
        { id: 'a', text: 'Continuous integration only' },
        { id: 'b', text: 'Continuous delivery' },
        { id: 'c', text: 'Continuous deployment' },
        { id: 'd', text: 'Git Flow' },
      ],
      correct: 'b',
      explanation:
        'Every change is ready to ship and shipping is one deliberate click: continuous delivery. Continuous deployment would send each green main to production with no click. CI is only the build-and-test part.',
    },
    {
      id: 'q-flag',
      question: 'The team practises trunk-based development. Share links are half done but must be merged today. What keeps users from seeing them?',
      options: [
        { id: 'a', text: 'Keep the work on a branch until it is finished, even if that takes weeks.' },
        { id: 'b', text: 'Merge it behind a feature flag that is off, and turn the flag on when it is ready.' },
        { id: 'c', text: 'Merge it and revert it right away.' },
        { id: 'd', text: 'Push it to a develop branch.' },
      ],
      correct: 'b',
      explanation:
        'Trunk-based development merges small pieces daily and separates deploy from release with flags. A long-lived branch is exactly what it avoids, and a develop branch belongs to Git Flow.',
    },
  ],
  theoryOnly: [
    'Trunk-based development',
    'Git Flow (develop, release and hotfix branches)',
    'GitLab Flow and environment branches',
    'Release branches and backports (cherry-pick -x)',
    'Fork-and-PR vs shared repository',
    'semantic-release, release-please and changesets',
    'commitlint and commit-msg hooks',
    'PR size and review etiquette',
    'Squash vs merge commit vs rebase merge policy',
    'CI vs continuous delivery vs continuous deployment',
    'Preview deployments',
    'Feature flags',
    'Rollback and roll forward',
    'Environment promotion',
    'README, CONTRIBUTING, CODE_OF_CONDUCT, CHANGELOG, LICENSE',
    'EditorConfig, linters in pre-commit and CI',
    'Stale branch cleanup',
    'Archiving repositories and onboarding',
  ],
};
