/**
 * Lesson 11 — GitHub for real: the gh CLI end to end against the player's private gitquest-sandbox on github.com,
 * and what differs from the local stand-in used in levels 3, 7 and 8. Prepares level 11 (src/game/levels/level11.ts).
 *
 * Example outputs: git and sh were run for real (git 2.50) on the missions' files; `To`/`From` lines show the sandbox
 * URL. gh outputs come from what the app records and prints (src/realgit/fixtures/gh-sandbox.json, the missions'
 * outcomes, src/realgit/github.test.ts); gh commands not covered there have no output, and their note says what you see.
 */
import type { Lesson } from '../lesson-model';

export const lesson11: Lesson = {
  levelId: 'github-for-real',
  title: 'GitHub for real',
  summary:
    'How to drive real GitHub from the terminal with gh: signing in, repositories, issues, pull requests, reviews, merges, Actions runs, secrets, releases and the raw API, and what changes when the remote is github.com instead of a local stand-in.',
  slides: [
    {
      kind: 'concept',
      id: 'real-vs-standin',
      title: 'What changes on real GitHub',
      body:
        "Until now `origin` was a bare repository on your Mac standing in for GitHub. Pushes, fetches and tags behaved exactly as on github.com, because they are plain git. This level uses a real private repository on your account, `gitquest-sandbox`, and real GitHub machines.\n\n" +
        "The big idea: git carries commits, branches and tags, and nothing else. Pull requests, reviews, issues, releases, secrets and Actions runs live only in GitHub's database. `git clone` never brings them and `git push` never sends them. You reach them through the website or `gh`, GitHub's command-line client.\n\n" +
        'The sandbox is private and yours alone, so mistakes are cheap. Still, everything you create there is real and stays until you delete it.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'mac', label: 'your clone', detail: 'commits, branches, tags', row: 0 },
          { id: 'git', label: 'github.com: git data', detail: 'same commits, branches, tags', row: 0 },
          { id: 'gh', label: 'gh CLI', detail: 'GitHub API client', row: 1 },
          { id: 'db', label: 'github.com: everything else', detail: 'PRs, issues, reviews, runs, secrets, releases', row: 1 },
        ],
        edges: [
          { from: 'mac', to: 'git', label: 'git push / fetch' },
          { from: 'gh', to: 'db', label: 'HTTPS API' },
          { from: 'db', to: 'git', label: 'PRs point at branches' },
        ],
        caption: 'git syncs history; gh manages everything GitHub builds around it.',
      },
      remember: 'git moves commits; gh talks to everything else on GitHub.',
      examples: [
        {
          run: 'git remote -v',
          output: 'origin\thttps://github.com/octo-player/gitquest-sandbox.git (fetch)\norigin\thttps://github.com/octo-player/gitquest-sandbox.git (push)',
          note: 'In ~/GitQuest/nova, origin is now a real address on github.com (octo-player stands for your login), not a folder on your Mac.',
        },
        {
          run: 'git ls-remote origin',
          output:
            'a112f9611e10b993ae769ad9bb44733ba16ba2e9\tHEAD\nb4b85d73effc1d216d304ef3743dd988f4c00f36\trefs/heads/gq/11-1-hello\na4b52f332c9569dfbacac6d30f378925d2c2d87a\trefs/heads/gq/11-3-fix\na112f9611e10b993ae769ad9bb44733ba16ba2e9\trefs/heads/main\na112f9611e10b993ae769ad9bb44733ba16ba2e9\trefs/tags/v0.1.0',
          note: 'Everything git can see on GitHub: branches and tags. No issue, pull request or secret appears, because none of them is git data.',
        },
        {
          run: 'gh issue list',
          note: "gh asks GitHub's API instead and lists the open issues, such as #3, with their titles. No git command can show them.",
        },
      ],
    },
    {
      kind: 'concept',
      id: 'auth',
      title: 'Signing in: gh auth',
      body:
        "`gh auth login` signs you in through the browser and stores the token in the macOS keychain. Choose HTTPS when it asks about git: gh then lends git the same token, so pushes stop asking for credentials. GitHub has not accepted account passwords for git since 2021.\n\n" +
        "A token has scopes, the things it may do: `repo` for repositories, `workflow` to push changes to `.github/workflows/`, `delete_repo` to delete one. A missing scope is added with `gh auth refresh`, which goes through the browser again.\n\n" +
        'Several accounts can be signed in at once; `gh auth switch` picks the active one. In scripts and CI, a `GH_TOKEN` environment variable overrides the stored login. Treat any token like a password: never paste it into a file in a repository.',
      remember: 'gh auth status first; gh auth refresh -s adds a missing scope.',
      examples: [
        {
          run: 'gh auth status',
          output: 'You are not logged into any GitHub hosts. To log in, run: gh auth login',
          note: 'The first thing to run when anything fails. Once signed in it shows the account, the git protocol and the token scopes.',
        },
        {
          run: 'gh auth login --web --git-protocol https',
          note: 'gh prints a one-time code and opens github.com; paste the code there and approve. The token lands in the keychain; let gh set up git too (or run gh auth setup-git later) and HTTPS pushes use it.',
        },
        {
          run: 'gh api user --include',
          output: 'HTTP/2.0 200 OK\n...\nX-Oauth-Scopes: gist, read:org, repo, workflow\n...',
          note: 'The X-Oauth-Scopes header lists what your token may do. GitQuest reads this line to warn you about a missing workflow or delete_repo scope.',
        },
        {
          run: 'gh auth refresh -h github.com -s delete_repo',
          note: 'Adds delete_repo after a browser confirmation. You only need it at the very end, to delete the sandbox.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'repos',
      title: 'Repositories: create, clone, fork, view',
      body:
        "`gh repo create` makes a repository on your account; `--private` keeps it to you and the people you invite. Making a repository public later publishes its whole history, secrets included. `gh repo clone` is `git clone` without typing the URL.\n\n" +
        "`gh repo fork --clone` creates your fork on GitHub and clones it with two remotes: `origin` is your fork, `upstream` the original, the fork-and-PR layout from level 8. `gh repo sync` then fast-forwards your copy from its parent.\n\n" +
        'Most gh commands act on the repository of the current folder; `-R owner/name` points one command elsewhere, and `gh repo view --web` opens the page in the browser.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'parent', label: 'nova/notes', detail: 'upstream', row: 0 },
          { id: 'fork', label: 'octo-player/notes', detail: 'origin (fork)', row: 0 },
          { id: 'clone', label: 'local clone', detail: 'origin + upstream remotes', row: 1 },
        ],
        edges: [
          { from: 'parent', to: 'fork', label: 'gh repo fork, later gh repo sync' },
          { from: 'fork', to: 'clone', label: 'gh repo fork --clone' },
        ],
        caption: 'gh repo fork --clone sets up both remotes in one command.',
      },
      remember: 'gh repo create, clone and fork set up the remotes for you.',
      examples: [
        {
          run: 'gh repo create gitquest-sandbox --private --add-readme',
          output: 'https://github.com/octo-player/gitquest-sandbox',
          note: 'What the app runs when you press Create sandbox (plus a description that marks it as GitQuest\'s). gh prints the new repository\'s address.',
        },
        {
          run: 'gh repo clone octo-player/gitquest-sandbox nova',
          note: 'Runs git clone with the right URL and prints git\'s usual Cloning into \'nova\'... lines. origin points at the sandbox.',
        },
        {
          run: 'gh repo fork nova/notes --clone',
          note: 'For a project you cannot push to: makes octo-player/notes on GitHub, then clones it.',
        },
        {
          run: 'git remote -v',
          output:
            'origin\thttps://github.com/octo-player/notes.git (fetch)\norigin\thttps://github.com/octo-player/notes.git (push)\nupstream\thttps://github.com/nova/notes.git (fetch)\nupstream\thttps://github.com/nova/notes.git (push)',
          note: 'Inside that fork clone: you push to origin (your fork) and fetch the project\'s new work from upstream.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'issues',
      title: 'Issues and closing keywords',
      body:
        "An issue is a numbered note on GitHub: a bug, a task, an idea. Issues and pull requests share one numbering, so `#7` can be either, and writing `#7` in any comment links the two both ways.\n\n" +
        "Closing keywords go further. `Closes #5`, `Fixes #5` or `Resolves #5` in a pull request description link that PR to the issue, and when the PR merges into the default branch, GitHub closes the issue for you. Merged into any other branch, nothing closes.\n\n" +
        'Issues, labels and comments are not in git: a clone never contains them. Mission 11.6 runs the whole loop.',
      remember: 'Closes #n in the PR description closes the issue when it merges into the default branch.',
      examples: [
        {
          run: 'gh issue create --title "Write a sync guide" --body "New players ask how sync works."',
          note: 'Prints the new issue\'s address, ending in its number, for example /issues/5. That number is what the PR will mention.',
        },
        {
          run: 'gh pr create --title "docs: sync guide" --body "Closes #5"',
          note: 'Run on the pushed gq/11-6-guide branch. The PR page now shows issue #5 as linked, but it stays open for now.',
        },
        {
          run: 'gh pr merge --squash --delete-branch',
          note: 'The merge into main is the moment GitHub acts on Closes #5.',
        },
        {
          run: 'gh issue view 5 --json state,stateReason',
          output: '{\n  "state": "CLOSED",\n  "stateReason": "COMPLETED"\n}',
          note: 'Closed as completed, by the merge and not by you.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'pr-lifecycle',
      title: 'Pull requests from the terminal',
      body:
        "A pull request is a branch on GitHub plus a conversation about merging it. So the branch must be pushed first; then `gh pr create` opens the PR. `--base` is the branch to merge into, `--title` and `--body` describe it, `--body-file` reads the body from a file such as the PR template, and `--fill` takes both from your commits.\n\n" +
        "`--draft` opens it as a draft: CI runs, but it cannot be merged until `gh pr ready`. New commits pushed to the branch appear in the PR by themselves; there is one PR per branch.\n\n" +
        'Without a number, `gh pr view`, `gh pr diff`, `gh pr checks` and `gh pr merge` act on the PR of the branch you are on.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'branch', label: 'local branch', detail: 'commits', row: 0 },
          { id: 'pushed', label: 'origin branch', detail: 'git push -u', row: 0 },
          { id: 'pr', label: 'pull request #4', detail: 'gh pr create [--draft]', row: 0 },
          { id: 'checks', label: 'checks', detail: 'gh pr checks --watch', row: 1 },
          { id: 'review', label: 'review', detail: 'gh pr review', row: 1 },
          { id: 'merged', label: 'merged into main', detail: 'gh pr merge', row: 1 },
        ],
        edges: [
          { from: 'branch', to: 'pushed' },
          { from: 'pushed', to: 'pr' },
          { from: 'pr', to: 'checks' },
          { from: 'checks', to: 'review' },
          { from: 'review', to: 'merged' },
        ],
        caption: 'Push the branch, open the PR, let checks and review decide, then merge.',
      },
      remember: 'Push, gh pr create, gh pr checks --watch.',
      examples: [
        {
          run: 'git switch -c gq/11-1-hello',
          output: "Switched to a new branch 'gq/11-1-hello'",
          note: 'Mission 11.1: a branch for Lea\'s hello note and PR template. Then git add -A and git commit -m "docs: hello note".',
        },
        {
          run: 'git push -u origin gq/11-1-hello',
          output:
            "...\nTo https://github.com/octo-player/gitquest-sandbox.git\n * [new branch]      gq/11-1-hello -> gq/11-1-hello\nbranch 'gq/11-1-hello' set up to track 'origin/gq/11-1-hello'.",
          note: 'The branch now exists on GitHub. Real GitHub also prints remote: lines with a link to open a pull request; gh does the same from here.',
        },
        {
          run: 'gh pr create --base main --title "docs: hello note" --body-file .github/pull_request_template.md',
          note: 'Opens the PR from the current branch into main, with the template headings as its description, and prints the PR\'s address.',
        },
        {
          run: 'gh pr view --json baseRefName,body,state',
          output: '{\n  "baseRefName": "main",\n  "body": "## What\\n\\n## Why\\n",\n  "state": "OPEN"\n}',
          note: 'The PR of this branch: open, aimed at main, and its body keeps the What and Why headings.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'reviews',
      title: 'Reviewing: checkout, review, suggestions',
      body:
        "To review a teammate's PR properly, run it: `gh pr checkout` fetches the PR's commits (from a fork too) into a local branch and switches to it. Run the tests, try the change, read the diff.\n\n" +
        "A review has one of three outcomes: approve, request changes, or comment. GitHub never lets you approve or request changes on your own pull request, so on a team of one, as in mission 11.4, you practise with comments.\n\n" +
        'On the website, a reviewer can suggest a change on a line, and Commit suggestion makes a commit on the PR branch, on GitHub. Your local branch is then behind: pull before you push again.',
      remember: 'Check out, run, then review; only someone else can approve.',
      examples: [
        {
          run: 'gh pr checkout 4',
          note: 'Fetches PR #4\'s branch, gq/11-4-review, and switches to it, so you can run it before judging it.',
        },
        {
          run: 'gh pr checks 4',
          note: 'One line per status check on the PR\'s latest commit. For #4 that is the CI check job, which you want to see as pass before reviewing.',
        },
        {
          run: 'gh pr review 4 --comment -b "Checklist reads well, checks are green."',
          note: 'A comment review works on your own PR. --approve here would fail: GitHub says you cannot approve your own pull request.',
        },
        {
          run: "gh pr view 4 --json reviews --jq '.reviews[].state'",
          output: 'COMMENTED',
          note: 'The review is recorded on GitHub, not in git: a clone of the sandbox would never contain it.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'merging',
      title: 'Merging on GitHub, then syncing your Mac',
      body:
        "`gh pr merge` merges on GitHub with the method you choose: `--merge` (merge commit), `--squash` (one new commit) or `--rebase` (replayed commits); the repository settings decide which are allowed. `--delete-branch` deletes the branch on GitHub and locally, and `--auto` waits for required checks, where the plan allows auto-merge.\n\n" +
        "The merge happens on GitHub, not on your Mac. Your local `main` does not move until you pull.\n\n" +
        "After a squash, the PR's commits are not ancestors of `main`: only the new squash commit is. So once the remote branch is pruned, `git branch -d` calls the branch unmerged. That is why `--delete-branch` (or `git branch -D` once the PR shows merged) is the clean way out.",
      diagram: {
        kind: 'before-after',
        command: 'gh pr merge --squash --delete-branch && git switch main && git pull',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['main', 'origin/main'] },
            { id: 'S1', message: 'notes: sync plan', parents: ['A'], lane: 'gq/11-5-squash' },
            { id: 'S2', message: 'notes: offline plan', parents: ['S1'], lane: 'gq/11-5-squash', refs: ['HEAD → gq/11-5-squash', 'origin/gq/11-5-squash'] },
          ],
          head: 'S2',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'S1', message: 'notes: sync plan', parents: ['A'], lane: 'gq/11-5-squash', ghost: true },
            { id: 'S2', message: 'notes: offline plan', parents: ['S1'], lane: 'gq/11-5-squash', ghost: true },
            { id: 'Q', message: 'notes: sync plan (#6)', parents: ['A'], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
          ],
          head: 'Q',
        },
        caption: 'GitHub writes the squash commit Q; git pull brings it to your main. The branch is gone in both places.',
      },
      remember: 'Merge on GitHub, then pull: your Mac only learns by fetching.',
      examples: [
        {
          run: 'gh pr merge --squash --delete-branch',
          note: 'Mission 11.5: GitHub squashes the two commits of PR #6 into one new commit on its main and deletes gq/11-5-squash.',
        },
        {
          run: 'git switch main && git pull',
          output:
            "Switched to branch 'main'\nYour branch is up to date with 'origin/main'.\nFrom https://github.com/octo-player/gitquest-sandbox\n   4c30b0d..b8c69aa  main       -> origin/main\nUpdating 4c30b0d..b8c69aa\nFast-forward\n notes/offline.md | 1 +\n notes/sync.md    | 1 +\n 2 files changed, 2 insertions(+)\n create mode 100644 notes/offline.md\n create mode 100644 notes/sync.md",
          note: '"Up to date" only meant up to date with your last fetch. The pull then brings GitHub\'s squash commit b8c69aa.',
        },
        {
          run: 'git log --oneline -2',
          output: 'b8c69aa notes: sync plan (#6)\n4c30b0d Initial commit',
          note: 'One commit for the whole PR, titled after the PR with its number. The two original commits are not on main.',
        },
        {
          run: 'git fetch --prune && git branch -d gq/11-5-squash',
          output:
            "From https://github.com/octo-player/gitquest-sandbox\n - [deleted]         (none)     -> origin/gq/11-5-squash\nerror: the branch 'gq/11-5-squash' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D gq/11-5-squash'\n...",
          note: 'If you merged on the website, the local branch survives. git sees its commits nowhere on main, so -d refuses; the PR says merged, so -D is safe.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'actions-real',
      title: 'Actions runs from the terminal',
      body:
        "A workflow file is inert on your Mac. Once pushed, every matching event starts a run on GitHub's machines, for the commit at the tip of the branch.\n\n" +
        "When a run is red, read only the failed step's output, reproduce it locally, fix, commit and push: the new push starts a new run on the new commit. If the failure was flaky, `gh run rerun --failed` retries without a commit.\n\n" +
        'On a private repository every minute counts against the monthly allowance. The sandbox check takes a few seconds; a stuck job can burn hours.',
      remember: 'Push starts runs; gh run view --log-failed explains red ones.',
      examples: [
        {
          run: 'gh run view --log-failed',
          note: "Mission 11.3, after pushing the draft: pick the red run and gh prints only the failed step's lines, each prefixed with the job (check) and the step name.",
        },
        {
          run: 'sh scripts/check.sh',
          output: 'notes/plan.md:2:TODO: write the release note\nRemove the TODO lines above.',
          note: 'The same script the check job runs, on your Mac: line 2 of notes/plan.md still says TODO, so it exits with 1 and the job fails.',
        },
        {
          run: 'git commit -am "notes: drop the TODO" && git push',
          output: '[gq/11-3-fix a4b52f3] notes: drop the TODO\n 1 file changed, 1 deletion(-)\nTo https://github.com/octo-player/gitquest-sandbox.git\n   bf49add..a4b52f3  gq/11-3-fix -> gq/11-3-fix',
          note: 'After deleting the TODO line. The push is a new event, so GitHub starts a new run on a4b52f3.',
        },
        {
          run: 'gh run list -L 2',
          output:
            'STATUS  TITLE                   WORKFLOW  BRANCH       EVENT  ID           ELAPSED  AGE\n\u2713       notes: drop the TODO    CI        gq/11-3-fix  push   19473640217  8s       about 1 minute ago\nX       notes: draft sync plan  CI        gq/11-3-fix  push   19473598830  10s      about 3 minutes ago',
          note: 'One run per pushed commit: the draft stays red forever, the fix is green. The ID column is what gh run view and gh run rerun take.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'secrets-real',
      title: 'Secrets from the terminal',
      body:
        "`gh secret set` encrypts a value and stores it on GitHub. Nobody can read it back, not even you: listing secrets shows names and dates only.\n\n" +
        "A workflow receives it as `${{ secrets.DEPLOY_TOKEN }}`, usually passed to one step through `env:`, and GitHub replaces the value with *** wherever it would appear in a log. The value is in no file, so it is in no commit (mission 11.8).",
      remember: 'Secrets live on GitHub, never in a file.',
      examples: [
        {
          run: 'gh secret set DEPLOY_TOKEN --body fake-value',
          note: 'Stores the (fake) token as a repository secret. Without --body, gh asks for the value without echoing it, which keeps it out of your shell history.',
        },
        {
          run: 'gh secret list',
          output: 'NAME          UPDATED\nDEPLOY_TOKEN  about 1 minute ago',
          note: 'A name and a date. The value never comes back.',
        },
        {
          run: 'git grep fake-value',
          note: 'Prints nothing: the value is in no committed file. deploy.yml only names it, as ${{ secrets.DEPLOY_TOKEN }}.',
        },
        {
          run: 'gh run watch',
          note: 'After pushing gq/11-8-secret: the Deploy run goes green, and its log says "Token received (10 characters)" without ever showing the value.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'releases',
      title: 'Tags and releases',
      body:
        "A GitHub release is a page built on a git tag: a title, notes, and optional files to download. Make the tag in git and push it by name, because `git push` alone never sends tags. Then `gh release create` publishes the page.\n\n" +
        "`--generate-notes` lists the pull requests merged since the previous release, which is why clear PR titles pay off. `--draft` keeps it hidden, `--prerelease` marks a beta, and files named after the tag are uploaded as downloads.\n\n" +
        'If the tag does not exist on GitHub yet, GitHub creates it on the tip of the default branch, which may not be the commit you meant. `--verify-tag` refuses instead.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'notes: sync plan (#6)', parents: [], lane: 'main' },
          { id: 'B', message: 'chore: release 0.1.0', parents: ['A'], lane: 'main', refs: ['HEAD → main', 'origin/main', 'v0.1.0'] },
        ],
        head: 'B',
        caption: 'Commit, push main, tag, push the tag, then gh release create v0.1.0 --generate-notes.',
      },
      remember: 'Push the tag first, then release it.',
      examples: [
        {
          run: 'git tag v0.1.0 && git push',
          output: 'Everything up-to-date',
          note: 'Mission 11.7, after committing CHANGELOG.md and pushing main. A plain push does not send the new tag: GitHub still has no v0.1.0.',
        },
        {
          run: 'git push origin v0.1.0',
          output: 'To https://github.com/octo-player/gitquest-sandbox.git\n * [new tag]         v0.1.0 -> v0.1.0',
          note: 'Naming the tag sends it. Now GitHub has v0.1.0 on exactly the commit you chose.',
        },
        {
          run: 'gh release create v0.1.0 --generate-notes',
          note: 'Publishes the release on that tag, with notes listing the PRs merged so far, and prints the release page\'s address.',
        },
        {
          run: 'gh release view v0.1.0 --json tagName,isDraft,isPrerelease',
          output: '{\n  "isDraft": false,\n  "isPrerelease": false,\n  "tagName": "v0.1.0"\n}',
          note: 'Published (not a draft), a normal release (not a beta), on v0.1.0.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'api-extensions',
      title: 'gh api, --json and extensions',
      body:
        "Everything the website does goes through GitHub's API. Most gh commands take `--json` with a list of fields and `--jq` to filter them, which turns gh into a tool for scripts. `gh api` calls any endpoint with your login; `{owner}/{repo}` is filled in from the current repository.\n\n" +
        "When gh lacks a command, someone has usually written an extension: a repository named `gh-something` that adds `gh something`. `gh alias set` makes your own shortcuts.\n\n" +
        'Settings with no gh command, like branch protection, are often one API call away, on plans that support them.',
      remember: 'If the website can do it, gh api can do it.',
      examples: [
        {
          run: 'gh issue list --state all --json number,title,state --jq \'.[] | "\\(.number) \\(.state) \\(.title)"\'',
          output: '5 CLOSED Write a sync guide\n3 OPEN Old question',
          note: 'Every issue, open or closed, one line each. --json picks the fields, --jq shapes them.',
        },
        {
          run: "gh release list --json tagName --jq '.[].tagName'",
          output: 'v0.1.1\nv0.1.0',
          note: 'Just the tags of every release, newest first: handy for picking the next free version on a replay.',
        },
        {
          run: "gh api 'repos/{owner}/{repo}/branches?per_page=100' --jq '.[].name'",
          output: 'gq/11-1-hello\ngq/11-1-hello-2\ngq/11-2-ci\ngq/11-3-fix\ngq/11-4-review\ngq/11-8-secret\nmain',
          note: 'A raw API call: the branches on GitHub, including leftovers from earlier attempts that a cleanup could delete.',
        },
        {
          run: 'gh extension install dlvhdr/gh-dash',
          note: 'Adds a gh dash command, a terminal dashboard of your PRs and issues. gh extension list shows what is installed.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'plans-limits',
      title: 'Plans, visibility and limits',
      body:
        "Several features depend on the plan and on visibility. On GitHub Free, branch protection, rulesets, auto-merge and required reviewers work on public repositories only; private ones need a paid plan. That is why the private sandbox cannot protect main: in this level, the rules live in your habits.\n\n" +
        "Actions minutes are free on public repositories and limited on private ones (2,000 a month on Free). Why keep the sandbox private, then? Practice repositories are messy, and anything public is public forever: forks and clones keep copies even after you delete it.\n\n" +
        'When you are done practising, deleting the sandbox removes it and everything in it: issues, pull requests, runs and secrets.',
      diagram: {
        kind: 'code',
        title: 'Free plan at a glance',
        text:
          'Feature                          Public repo     Private repo (Free)\n' +
          'Branch protection / rulesets     yes             no (Pro, Team, Enterprise)\n' +
          'Auto-merge, required reviewers   yes             no (paid plans)\n' +
          'Actions on hosted runners        free            2,000 min/month, then paid\n' +
          'Pages                            yes             no (paid plans)\n' +
          'Push protection for secrets      on by default   with GitHub Secret Protection\n' +
          '\n' +
          'Plans change: check the pricing page before you rely on a line here.',
      },
      remember: 'Public on Free gets the guardrails; private on Free gets privacy, not protection.',
      examples: [
        {
          run: 'gh repo view --json visibility',
          output: '{\n  "visibility": "PRIVATE"\n}',
          note: 'The sandbox is private, as GitQuest requires: it refuses to play on a public one.',
        },
        {
          run: 'gh api repos/octo-player/gitquest-sandbox/branches/main/protection',
          output: 'gh: Upgrade to GitHub Pro or make this repository public to enable this feature. (HTTP 403)',
          note: 'Asking for main\'s protection on a private Free repo: GitHub answers 403 and says exactly why.',
        },
        {
          run: 'gh repo delete octo-player/gitquest-sandbox',
          note: 'Needs the delete_repo scope and asks you to type the name to confirm. Everything on GitHub goes with it; your local clone stays.',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'The gh CLI, end to end',
      rows: [
        { command: 'gh auth login  /  gh auth status', does: 'Sign in through the browser; show account, protocol and token scopes.', example: 'gh auth login --web --git-protocol https' },
        { command: 'gh auth refresh -s SCOPE', does: 'Add a missing scope to your token.', example: 'gh auth refresh -h github.com -s delete_repo' },
        { command: 'gh repo create NAME --private', does: 'Create a repository on your account.', example: 'gh repo create gitquest-sandbox --private --add-readme' },
        { command: 'gh repo clone  /  gh repo fork --clone', does: 'Clone; fork and clone with origin and upstream set.', example: 'gh repo fork nova/notes --clone' },
        { command: 'gh repo view --web  /  gh repo sync', does: 'Open the repository page; fast-forward your copy from its parent.', example: 'gh repo view --web' },
        {
          command: 'gh repo delete OWNER/NAME',
          does: 'Delete a repository with its issues, PRs and runs. Needs the delete_repo scope.',
          example: 'gh repo delete octo-player/gitquest-sandbox',
          danger: true,
        },
        { command: 'gh issue create / list / view / close', does: 'Open, list, read and close issues.', example: 'gh issue create --title "Write a sync guide" --body "New players ask how sync works."' },
        {
          command: 'gh pr create --base --title --body-file [--draft | --fill]',
          does: 'Open a pull request for the pushed current branch.',
          example: 'gh pr create --base main --title "docs: hello note" --body-file .github/pull_request_template.md',
        },
        { command: 'gh pr view / diff / checks --watch', does: 'Follow PRs: details, patch, status checks until done.', example: 'gh pr checks 4 --watch' },
        { command: 'gh pr checkout NUMBER', does: 'Fetch a PR\'s branch locally (also from forks) and switch to it.', example: 'gh pr checkout 4' },
        { command: 'gh pr review --approve | --request-changes | --comment', does: 'Submit a review; you cannot approve your own PR.', example: 'gh pr review 4 --comment -b "Checklist reads well, checks are green."' },
        { command: 'gh pr merge --squash --delete-branch', does: 'Merge on GitHub and delete the branch in both places. Pull afterwards.', example: 'gh pr merge --squash --delete-branch' },
        { command: 'gh run list / watch / view --log-failed', does: 'Follow Actions runs and read failed steps.', example: 'gh run list -L 2' },
        { command: 'gh run rerun --failed  /  gh workflow run', does: 'Retry a run\'s failed jobs; start a workflow_dispatch workflow.', example: 'gh run rerun 19473598830 --failed' },
        { command: 'gh secret set / list', does: 'Store an encrypted secret; list names only.', example: 'gh secret set DEPLOY_TOKEN --body fake-value' },
        { command: 'gh release create TAG --generate-notes [--verify-tag]', does: 'Publish a release on a tag, with notes from merged PRs.', example: 'gh release create v0.1.0 --generate-notes --verify-tag' },
        { command: 'gh api  /  --json --jq', does: 'Call the API directly; shape any command\'s output for scripts.', example: "gh release list --json tagName --jq '.[].tagName'" },
        { command: 'gh extension install OWNER/gh-NAME', does: 'Add commands written by others.', example: 'gh extension install dlvhdr/gh-dash' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Real GitHub problems and the way out',
      items: [
        {
          mistake: 'git push asks for a password, or says password authentication is not supported.',
          fix: 'GitHub takes tokens or SSH keys, not passwords. Run gh auth login and choose HTTPS, or gh auth setup-git if you are already signed in.',
        },
        {
          mistake: 'A push of a workflow file is refused for missing the workflow scope.',
          fix: 'gh auth refresh -s workflow, then push again.',
        },
        {
          mistake: 'gh pr create says a pull request for this branch already exists.',
          fix: 'There is one PR per branch. Push new commits to the same branch and they appear in it; gh pr view shows it.',
        },
        {
          mistake: '"Can not approve your own pull request."',
          fix: 'Expected: approvals must come from someone else. Leave a --comment review, or ask a teammate.',
        },
        {
          mistake: 'The PR is merged on GitHub but git log main does not show it.',
          fix: 'Merges happen on GitHub. git switch main, git pull, and git fetch --prune to drop deleted branches.',
        },
        {
          mistake: 'Your push after a review is rejected as non-fast-forward.',
          fix: 'Someone (or a Commit suggestion click) added commits on GitHub. git pull (or pull --rebase), then push.',
        },
        {
          mistake: 'The issue stayed open after the PR merged.',
          fix: 'The keyword must be in the PR description (Closes #5), and the PR must merge into the default branch.',
        },
        {
          mistake: 'gh release create made a tag you do not have locally, on the wrong commit.',
          fix: 'Push your own tag first, or pass --verify-tag. To get GitHub\'s tag locally: git fetch --tags.',
        },
        {
          mistake: 'Branch protection settings are missing or the API answers 403.',
          fix: 'Private repos on GitHub Free cannot use protection or rulesets. Make the repo public or use a paid plan.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-clone-brings',
      question: 'You run git clone on the sandbox from a new Mac. Which of these arrive?',
      options: [
        { id: 'a', text: 'Commits, branches and tags, but no issues, pull requests or secrets.' },
        { id: 'b', text: 'Everything, including issues and pull request comments.' },
        { id: 'c', text: 'Commits and secrets, but not tags.' },
        { id: 'd', text: 'Only the default branch with no history.' },
      ],
      correct: 'a',
      explanation:
        'git only knows about git objects and refs, the same list git ls-remote prints. Issues, PRs, reviews, releases, runs and secrets live in GitHub\'s database and are reached with the website, gh or the API.',
    },
    {
      id: 'q-merge-local',
      question: 'You ran gh pr merge --squash --delete-branch, then git switch main. It says "Your branch is up to date with \'origin/main\'", yet git log does not show the squash commit. What is going on?',
      options: [
        { id: 'a', text: 'Squash merges are only visible on the website.' },
        { id: 'b', text: 'The merge happened on GitHub; "up to date" compares with your last fetch, so git pull is still needed.' },
        { id: 'c', text: 'gh pr merge failed silently; merge again.' },
        { id: 'd', text: 'Squash merges are applied to main overnight.' },
      ],
      correct: 'b',
      explanation:
        'GitHub created the squash commit on its copy of main. git switch compares with origin/main as it was at your last fetch, so it cannot know. git pull fetches and fast-forwards main to the squash commit.',
    },
    {
      id: 'q-self-approve',
      question: 'On the sandbox, gh pr review 4 --approve fails. Why?',
      options: [
        { id: 'a', text: 'The token lacks the workflow scope.' },
        { id: 'b', text: 'GitHub does not let anyone approve or request changes on their own pull request.' },
        { id: 'c', text: 'Approvals require a public repository.' },
        { id: 'd', text: 'Checks must be green before any review.' },
      ],
      correct: 'b',
      explanation:
        'An approval means a second person agrees. Authors can only leave comment reviews on their own PRs, which is what mission 11.4 practises.',
    },
    {
      id: 'q-closes',
      question: 'A PR body says Closes #3. The PR is merged into a develop branch, not into main, the default branch. What happens to issue #3?',
      options: [
        { id: 'a', text: 'It closes immediately.' },
        { id: 'b', text: 'It stays open: closing keywords act only when the PR merges into the default branch.' },
        { id: 'c', text: 'It is deleted.' },
        { id: 'd', text: 'It closes when the PR is opened.' },
      ],
      correct: 'b',
      explanation:
        'The link exists from the moment the PR is opened, but the automatic close happens only on a merge into the default branch.',
    },
    {
      id: 'q-release-tag',
      question: 'You run git tag v0.2.0, then git push, which prints "Everything up-to-date". Then you run gh release create v0.2.0 --generate-notes. What happens?',
      options: [
        { id: 'a', text: 'gh refuses, because the tag is only on your Mac.' },
        { id: 'b', text: 'GitHub has no v0.2.0, so it creates one on the tip of its default branch and publishes the release there, which may not be the commit you tagged.' },
        { id: 'c', text: 'gh pushes your local v0.2.0 first, then publishes the release.' },
        { id: 'd', text: 'The release is created with no tag at all.' },
      ],
      correct: 'b',
      explanation:
        'A plain git push never sends tags, so GitHub never got v0.2.0. Without --verify-tag, gh lets GitHub create the missing tag from the default branch. Push the tag by name (git push origin v0.2.0) first.',
    },
    {
      id: 'q-workflow-scope',
      question: 'git push of a branch that adds .github/workflows/ci.yml is refused: refusing to allow an OAuth App to create or update workflow without workflow scope. What fixes it?',
      options: [
        { id: 'a', text: 'git push --force' },
        { id: 'b', text: 'gh auth refresh -s workflow, then push again' },
        { id: 'c', text: 'Rename the folder to .github/workflow' },
        { id: 'd', text: 'Make the repository public' },
      ],
      correct: 'b',
      explanation:
        'Changing workflows can run code with your secrets, so GitHub requires an extra token scope for it. Force does not add permissions, and a renamed folder would never run.',
    },
    {
      id: 'q-protection-private',
      question: 'gh api repos/octo-player/gitquest-sandbox/branches/main/protection answers "Upgrade to GitHub Pro or make this repository public to enable this feature. (HTTP 403)". What does that mean?',
      options: [
        { id: 'a', text: 'Your token lacks a scope; gh auth refresh fixes it.' },
        { id: 'b', text: 'On GitHub Free, branch protection is available for public repositories only; this private one needs a paid plan.' },
        { id: 'c', text: 'main cannot be protected; only release branches can.' },
        { id: 'd', text: 'You must first delete the sandbox and recreate it.' },
      ],
      correct: 'b',
      explanation:
        'Plan and visibility decide, and the message says so. Making the repo public or upgrading enables protection; until then, protection is a habit, not a rule GitHub enforces.',
    },
    {
      id: 'q-checkout-pr',
      question: 'A contributor opened PR #12 from their fork. What does gh pr checkout 12 do?',
      options: [
        { id: 'a', text: 'Merges PR #12 into your main.' },
        { id: 'b', text: 'Fetches the PR\'s commits into a local branch and switches to it, so you can run and test them.' },
        { id: 'c', text: 'Forks the contributor\'s repository into your account.' },
        { id: 'd', text: 'Opens PR #12 in the browser.' },
      ],
      correct: 'b',
      explanation:
        'GitHub exposes every PR head as a ref, even from forks, and gh pr checkout fetches it into a branch. Nothing is merged; --web would open the browser instead.',
    },
  ],
  theoryOnly: [
    'gh auth setup-git, scopes and multiple accounts',
    'gh repo create, clone, fork --clone, view --web, sync',
    'gh pr checkout and approve / request-changes reviews',
    'Review suggestions committed on GitHub',
    'gh pr merge --auto and merge methods other than squash',
    'gh run rerun and gh workflow run',
    'Release assets, drafts and prereleases',
    'gh api',
    'gh extensions and aliases',
    'Public vs private repo limits (branch protection, rulesets, Pages, Actions minutes)',
    'Deleting a repository (delete_repo scope)',
  ],
};
