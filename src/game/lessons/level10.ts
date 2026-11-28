/**
 * Lesson 10 — GitHub Actions and automation: workflow anatomy, triggers, security, pipelines, runners, failed runs,
 * Dependabot, CODEOWNERS and release automation. Prepares level 10 (src/game/levels/level10.ts), whose missions grow
 * .github/workflows/ci.yml step by step.
 *
 * Example outputs: git, grep, cat and npm were run for real on the level's files (git 2.50, Node 26); `To` lines show
 * the story's remote. gh commands have no output here, because level 10 never talks to GitHub: their notes say what
 * GitHub shows.
 */
import type { Lesson } from '../lesson-model';

export const lesson10: Lesson = {
  levelId: 'actions',
  title: 'GitHub Actions and automation',
  summary:
    'How a workflow file turns a push into a tested, checked and possibly deployed commit: events, jobs and steps, secrets and tokens, matrices and caches, ordered pipelines, runners, failed runs, and the robots that keep a repository current.',
  slides: [
    {
      kind: 'concept',
      id: 'anatomy',
      title: 'Anatomy of a workflow',
      body:
        "A workflow is a YAML file in `.github/workflows/`. `on:` says which events start it, `jobs:` says what to do. Each job gets a fresh virtual machine, named by `runs-on:`, and runs its `steps:` top to bottom on that machine.\n\n" +
        "A step either runs a shell command (`run: npm test`) or uses an action (`uses: actions/checkout@v4`): code someone published, configured with `with:`. Steps of one job share the machine and its files. Different jobs run in parallel on separate machines and share nothing.\n\n" +
        "The machine starts empty, so the first steps fetch the commit and install Node. Any step that exits with a non-zero code fails the job, and the commit gets a red cross. YAML is indentation: two spaces per level, never tabs.",
      diagram: {
        kind: 'code',
        title: '.github/workflows/ci.yml (mission 10.1)',
        text:
          'name: CI\n' +
          'on: [push, pull_request]          # when\n' +
          'jobs:\n' +
          '  test:                            # job id, shown as the check name\n' +
          '    runs-on: ubuntu-latest         # fresh VM for this job\n' +
          '    steps:                         # run in order, same machine\n' +
          '      - uses: actions/checkout@v4\n' +
          '      - uses: actions/setup-node@v4\n' +
          '        with:\n' +
          '          node-version: 20\n' +
          '      - run: npm ci\n' +
          '      - run: npm test',
      },
      remember: 'on: when, jobs: what, steps: how.',
      examples: [
        {
          run: 'mkdir -p .github/workflows',
          note: 'GitHub looks for workflows in this folder and nowhere else. Then write the file above as .github/workflows/ci.yml.',
        },
        {
          run: 'git status --short',
          output: '?? .github/',
          note: 'To git, ci.yml is an ordinary untracked file. On your Mac it does nothing at all; it only matters once GitHub has it.',
        },
        {
          run: 'npm test',
          output:
            '> nova-notes@1.0.0 test\n> node --test\n\n✔ title is trimmed (0.381792ms)\n✔ words are counted (0.113667ms)\nℹ tests 2\nℹ suites 0\nℹ pass 2\nℹ fail 0\n...',
          note: 'The test job runs these same commands on a clean Ubuntu machine. Running them locally first means a red run later points at the workflow, not at your code.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'run-flow',
      title: 'From git push to a green check',
      body:
        "Nothing runs on your laptop. You push; GitHub records an event (`push`, `pull_request`, ...), reads the workflow files from the commit the event points at, and starts every workflow whose `on:` matches. A workflow change therefore takes effect in the same push that contains it.\n\n" +
        "For a `pull_request` event, GitHub tests a temporary merge of the PR branch into its base, not the branch alone. CI answers the question that matters: will `main` still work after this merge?\n\n" +
        "Each job streams its log to the run page and ends as a check on the commit and its PR. Branch protection can require named checks to be green before the merge button unlocks.",
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'push', label: 'git push', detail: 'or open / update a PR', row: 0 },
          { id: 'event', label: 'event', detail: 'push, pull_request, ...', row: 0 },
          { id: 'wf', label: 'matching workflows', detail: 'read from that commit', row: 0 },
          { id: 'runner', label: 'runner VM per job', detail: 'steps + live log', row: 1 },
          { id: 'check', label: 'check on commit / PR', detail: 'green or red', row: 1 },
          { id: 'merge', label: 'merge button', detail: 'required checks gate it', row: 1 },
        ],
        edges: [
          { from: 'push', to: 'event' },
          { from: 'event', to: 'wf', label: 'on: matches' },
          { from: 'wf', to: 'runner', label: 'queue jobs' },
          { from: 'runner', to: 'check', label: 'exit codes' },
          { from: 'check', to: 'merge' },
        ],
        caption: 'A run is triggered by an event, uses the YAML in that commit, and ends as checks.',
      },
      remember: 'GitHub runs the workflow from the commit that triggered it; pull requests test the merge result.',
      examples: [
        {
          run: 'git add .github',
          note: 'Stages the new workflow like any other file.',
        },
        {
          run: 'git commit -m "ci: run tests on push and pull requests"',
          output: '[main 6ae94ed] ci: run tests on push and pull requests\n 1 file changed, 12 insertions(+)\n create mode 100644 .github/workflows/ci.yml',
          note: 'The workflow is now part of commit 6ae94ed. GitHub will read it from exactly this commit.',
        },
        {
          run: 'git push',
          output: 'To https://github.com/nova/notes.git\n   3676d8f..6ae94ed  main -> main',
          note: 'This push is the push event. Because 6ae94ed contains a workflow with on: push, GitHub starts its first run right away.',
        },
        {
          run: 'gh run list --limit 1',
          note: 'Seconds later the run is listed with your commit message as its title, workflow CI, branch main and event push. Its status becomes a tick or an X when the test job ends.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'triggers',
      title: 'Triggers: choosing when a workflow runs',
      body:
        "`push` and `pull_request` take filters: `branches:` limits a pull request run to PRs that target those branches, and `paths-ignore:` skips the run when only matching files changed.\n\n" +
        "`workflow_dispatch:` adds a Run workflow button (and lets `gh workflow run` start it). `schedule:` takes cron lines in UTC: minute, hour, day, month, weekday. Both have no pushed commit, so they use the workflow file on the default branch. Scheduled runs can start late at busy times.\n\n" +
        "Other events exist for other jobs: `release` to build files for a published release, `issues` to label new issues, `push: tags: ['v*']` for tag pushes. Avoid `pull_request_target` unless you know why: it runs with your secrets even for PRs from forks.",
      remember: 'Filter events so CI runs when it matters, and only then.',
      examples: [
        {
          run: 'git diff',
          output:
            "diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n...\n@@ -1,5 +1,14 @@\n name: CI\n-on: [push, pull_request]\n+on:\n+  push:\n+    branches: [main]\n+  pull_request:\n+    branches: [main]\n+    paths-ignore:\n+      - 'docs/**'\n+  workflow_dispatch:\n+  schedule:\n+    - cron: '0 3 * * *'\n permissions:\n   contents: read\n jobs:",
          note: "Mission 10.5 in one diff: pushes to main and PRs into main run CI, a PR that only touches docs/ does not, a button starts it by hand, and it runs every night at 03:00 UTC.",
        },
        {
          run: 'git commit -am "ci: skip docs-only PRs, run nightly and on demand"',
          output: '[main 493f6f1] ci: skip docs-only PRs, run nightly and on demand\n 1 file changed, 10 insertions(+), 1 deletion(-)',
          note: 'The new triggers only exist once this commit is on main: the button and the schedule read the file from the default branch.',
        },
        {
          run: 'gh workflow run ci.yml --ref main',
          note: 'The terminal version of the Run workflow button. It works only because workflow_dispatch: is in the file; the new run shows up in gh run list with event workflow_dispatch.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'pinning-token',
      title: 'Pinning actions and the GITHUB_TOKEN',
      body:
        "`uses:` runs someone else's code inside your job, with your secrets and token in reach. `@main` means whatever they push next. A tag like `@v4` is a release, but tags can be moved. A full 40-character commit SHA names exactly one version, forever. Pin third-party actions to a tag at least, ideally to a SHA with the version in a comment, and let Dependabot propose bumps.\n\n" +
        "Every job also receives a `GITHUB_TOKEN`, made for this run, limited to this repository and revoked when the job ends. `permissions:` sets what it may do; anything you do not list becomes `none`. Start with `contents: read` and add rights per job only when needed. The error \"Resource not accessible by integration\" means a permission is missing.\n\n" +
        'Events caused by the GITHUB_TOKEN (a push, a release, a new PR) start no new workflow runs, apart from workflow_dispatch and repository_dispatch. That prevents loops, and it surprises everyone once.',
      diagram: {
        kind: 'code',
        title: 'Least privilege, pinned',
        text:
          'permissions:\n' +
          '  contents: read                  # everything else: none\n' +
          '\n' +
          'jobs:\n' +
          '  lint:\n' +
          '    runs-on: ubuntu-latest\n' +
          '    steps:\n' +
          '      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683  # v4.2.2\n' +
          '      - uses: octo-lint/annotate@v2                 # a release tag, not @master\n' +
          '        with:\n' +
          '          command: npm run lint',
      },
      remember: 'Tags or SHAs for actions, permissions: contents: read by default.',
      examples: [
        {
          run: 'git grep -n "uses:" -- .github',
          output:
            '.github/workflows/ci.yml:7:      - uses: actions/checkout@v4\n.github/workflows/ci.yml:8:      - uses: actions/setup-node@v4\n.github/workflows/ci.yml:16:      - uses: actions/checkout@main\n.github/workflows/ci.yml:17:      - uses: actions/setup-node@v4\n.github/workflows/ci.yml:21:      - uses: octo-lint/annotate@master',
          note: 'One command lists every action the workflow runs. Lines 16 and 21 follow moving branches: whatever lands on main or master next runs in Nova\'s CI.',
        },
        {
          run: 'git ls-remote --tags https://github.com/actions/checkout v4.2.2',
          output: '11bd71901bbe5b1630ceea73d27597364c9af683\trefs/tags/v4.2.2',
          note: 'How to find the SHA behind a release: this is the value for uses: actions/checkout@11bd719...  # v4.2.2.',
        },
        {
          run: 'git diff',
          output:
            'diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n...\n@@ -1,5 +1,7 @@\n name: CI\n on: [push, pull_request]\n+permissions:\n+  contents: read\n jobs:\n   test:\n     runs-on: ubuntu-latest\n@@ -13,11 +15,11 @@ jobs:\n   lint:\n     runs-on: ubuntu-latest\n     steps:\n-      - uses: actions/checkout@main\n+      - uses: actions/checkout@v4\n       - uses: actions/setup-node@v4\n         with:\n           node-version: 20\n       - run: npm ci\n-      - uses: octo-lint/annotate@master\n+      - uses: octo-lint/annotate@v2\n         with:\n           command: npm run lint',
          note: 'Mission 10.2: both floating refs become release tags, and the token drops to read-only for every job.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'secrets-oidc',
      title: 'Secrets, variables and OIDC',
      body:
        "Credentials never go in the YAML. Store them as Actions secrets and hand them to the one step that needs them through `env:`; GitHub masks their values in logs. Plain settings such as a region go in variables (`vars.DEPLOY_REGION`). Runs started by a pull request from a fork get no secrets and a read-only token.\n\n" +
        "A token that was ever committed is leaked, even if the next commit deletes it: every clone still has the old commit. Revoke and rotate it first (mission 10.3).\n\n" +
        "Better still is no stored cloud key at all. With OIDC (`permissions: id-token: write`), the job gets a short-lived signed token saying \"repo nova/notes, branch main\". AWS, Google Cloud and Azure can trust exactly that and return credentials that expire within the hour.",
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'job', label: 'deploy job', detail: 'id-token: write', row: 0 },
          { id: 'gh', label: 'GitHub OIDC provider', detail: 'signs: repo, ref, environment', row: 0 },
          { id: 'cloud', label: 'cloud IAM', detail: 'trusts nova/notes on main', row: 1 },
          { id: 'creds', label: 'short-lived credentials', detail: 'expire in about 1 hour', row: 1 },
        ],
        edges: [
          { from: 'job', to: 'gh', label: 'request token' },
          { from: 'gh', to: 'job', label: 'signed JWT' },
          { from: 'job', to: 'cloud', label: 'exchange JWT' },
          { from: 'cloud', to: 'creds' },
        ],
        caption: 'OIDC replaces stored cloud keys with a token that proves which repo and branch is asking.',
      },
      remember: 'Committed once means leaked: rotate, then use secrets, or better, OIDC.',
      examples: [
        {
          run: 'git grep -n nova_live',
          output: '.github/workflows/ci.yml:32:          DEPLOY_TOKEN: nova_live_7f3a9c2e81d44b6a',
          note: 'The live deploy token Yanis pasted, in plain text on line 32. Anyone who can read the repo can deploy Nova.',
        },
        {
          run: 'gh secret set DEPLOY_TOKEN',
          note: 'Asks for the new value without echoing it, encrypts it and stores it on GitHub. The step then reads it as DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }} under env:.',
        },
        {
          run: 'git commit -am "ci: read DEPLOY_TOKEN from secrets" -m "Rotate the deploy token: the old one is still in history."',
          output: '[main f2c406d] ci: read DEPLOY_TOKEN from secrets\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'The file is clean now, and the second -m paragraph tells the team the old token must be revoked.',
        },
        {
          run: 'git log -S nova_live_7f3a9c2e81d44b6a --oneline',
          output: 'f2c406d ci: read DEPLOY_TOKEN from secrets\n2edc877 ci: add a deploy job',
          note: 'The proof: 2edc877 added the token and f2c406d removed it, so it is still readable in history. Only rotating it makes it useless.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'matrix-cache-artifacts',
      title: 'Matrix, caching and artifacts',
      body:
        "A matrix turns one job into several: `node: [20, 22]` gives `test (20)` and `test (22)`, which run in parallel and read their value as `${{ matrix.node }}`. Several lists multiply, and by default one failing leg cancels the others.\n\n" +
        "A cache makes the next run faster. `cache: npm` in actions/setup-node saves npm's download folder under a key built from package-lock.json, so a changed lockfile means a fresh cache. Caches can be evicted at any time; nothing may depend on them.\n\n" +
        'An artifact is a result you keep: a build, a coverage report. actions/upload-artifact attaches files to the run (90 days by default), and a later job gets them with actions/download-artifact. Cache for speed, artifact for results.',
      remember: 'Matrix for versions, cache for speed, artifacts for results.',
      examples: [
        {
          run: 'git diff',
          output:
            'diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n...\n@@ -5,11 +5,15 @@ permissions:\n jobs:\n   test:\n     runs-on: ubuntu-latest\n+    strategy:\n+      matrix:\n+        node: [20, 22]\n     steps:\n       - uses: actions/checkout@v4\n       - uses: actions/setup-node@v4\n         with:\n-          node-version: 20\n+          node-version: ${{ matrix.node }}\n+          cache: npm\n       - run: npm ci\n       - run: npm test',
          note: 'Mission 10.4: one test job becomes two, one per Node version, and setup-node restores the npm cache before npm ci.',
        },
        {
          run: 'gh pr checks',
          note: 'On the pull request you will now see one line per matrix leg, test (20) and test (22), so a bug that only breaks Node 20 shows up as exactly one red line.',
        },
        {
          run: 'gh run download --name coverage-20',
          note: 'If the job uploads a coverage-20 artifact, this downloads the latest one into the current folder. A cache can never be downloaded like this.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'pipeline',
      title: 'Pipelines: needs, if and concurrency',
      body:
        "Jobs run in parallel unless told otherwise. `needs: lint` makes `test` wait for `lint`, and if `lint` fails, `test` is skipped. Chain them and deploy can never ship code whose tests failed.\n\n" +
        "`if:` decides before a job starts whether it runs at all. `if: github.ref == 'refs/heads/main'` keeps pull requests from deploying. `if: failure()` runs only after a failure (send an alert), `if: always()` runs no matter what.\n\n" +
        "`concurrency:` stops runs piling up: runs in the same group wait for each other, and `cancel-in-progress: true` cancels the older one. With `${{ github.ref }}` in the group, a new push to your PR cancels the stale run but leaves `main` alone. Never cancel a deploy halfway.",
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'lint', label: 'lint', detail: 'npm run lint', row: 0 },
          { id: 't20', label: 'test (20)', detail: 'needs: lint', row: 0 },
          { id: 't22', label: 'test (22)', detail: 'needs: lint', row: 1 },
          { id: 'deploy', label: 'deploy', detail: "needs: test, if: ref is main", row: 0 },
        ],
        edges: [
          { from: 'lint', to: 't20' },
          { from: 'lint', to: 't22' },
          { from: 't20', to: 'deploy' },
          { from: 't22', to: 'deploy' },
        ],
        caption: 'needs: orders jobs; deploy waits for every matrix leg and runs only on main.',
      },
      remember: 'concurrency to cancel, needs to order, if to skip.',
      examples: [
        {
          run: 'git diff',
          output:
            "diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n...\n@@ -11,8 +11,12 @@ on:\n     - cron: '0 3 * * *'\n permissions:\n   contents: read\n+concurrency:\n+  group: ci-${{ github.ref }}\n+  cancel-in-progress: true\n jobs:\n   test:\n+    needs: lint\n     runs-on: ubuntu-latest\n     strategy:\n       matrix:\n@@ -37,6 +41,8 @@ jobs:\n         with:\n           command: npm run lint\n   deploy:\n+    needs: test\n+    if: github.ref == 'refs/heads/main'\n     runs-on: ubuntu-latest\n     steps:\n       - uses: actions/checkout@v4",
          note: 'Mission 10.6 is six added lines: a concurrency group per branch, test after lint, deploy after test and only on main.',
        },
        {
          run: 'gh pr checks',
          note: 'On a pull request you will see lint and both test legs pass, and deploy listed as skipping: its if: was false because the ref is the PR, not main. A skipped job counts as passing.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'environments-reuse',
      title: 'Environments, reusable workflows and composite actions',
      body:
        "`environment: production` on a deploy job ties it to a named environment with its own secrets and rules: required reviewers pause the job until someone approves, and deployment branch rules let only `main` deploy there.\n\n" +
        "Copying the same YAML into twenty repositories means fixing it twenty times. A reusable workflow (`on: workflow_call`) is called as a whole job with `uses: nova/ci/.github/workflows/deploy.yml@v1`. A composite action is smaller: an `action.yml` that bundles several steps into one step any job can use.\n\n" +
        'Rule of thumb: share steps with a composite action, share whole jobs with a reusable workflow.',
      diagram: {
        kind: 'code',
        title: 'Calling a reusable deploy workflow with an approval gate',
        text:
          'jobs:\n' +
          '  deploy:\n' +
          '    needs: test\n' +
          '    uses: nova/ci/.github/workflows/deploy.yml@v1\n' +
          '    with:\n' +
          '      environment: production   # reviewers must approve\n' +
          '    secrets: inherit\n' +
          '\n' +
          '# nova/ci/.github/workflows/deploy.yml\n' +
          'on:\n' +
          '  workflow_call:\n' +
          '    inputs:\n' +
          '      environment: { type: string, required: true }\n' +
          'jobs:\n' +
          '  deploy:\n' +
          '    runs-on: ubuntu-latest\n' +
          '    environment: ${{ inputs.environment }}\n' +
          '    steps:\n' +
          '      - run: ./scripts/deploy.sh',
      },
      remember: 'Environments gate deploys; reusable workflows share jobs; composite actions share steps.',
      examples: [
        {
          run: 'git diff',
          output:
            "diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n...\n@@ -43,6 +43,7 @@ jobs:\n   deploy:\n     needs: test\n     if: github.ref == 'refs/heads/main'\n+    environment: production\n     runs-on: ubuntu-latest\n     steps:\n       - uses: actions/checkout@v4",
          note: 'One line connects Nova\'s deploy job to the production environment. Its reviewers and branch rules are set in the repository settings, not in the YAML.',
        },
        {
          run: 'gh run watch',
          note: 'After the next push to main, lint and test finish and deploy stays waiting until a required reviewer approves it on the run page.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'runners',
      title: 'Runners and what they cost',
      body:
        "GitHub-hosted runners (`ubuntu-latest`, `windows-latest`, `macos-latest`) are fresh virtual machines started for each job and thrown away afterwards. Nothing survives between jobs except what you cache or upload.\n\n" +
        "They are free on public repositories. Private repositories get a monthly allowance of minutes (2,000 on GitHub Free); each job is rounded up to the whole minute, and macOS and Windows minutes cost more. A job stuck until the 6-hour default timeout eats the allowance, so set `timeout-minutes:`.\n\n" +
        'Self-hosted runners are your own machines (`runs-on: [self-hosted, linux]`), for special hardware or private networks; you patch and secure them. Never attach one to a public repository: a pull request from anyone could run code on it.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'job', label: 'job', detail: 'runs-on: ...', row: 0 },
          { id: 'hosted', label: 'GitHub-hosted', detail: 'fresh VM, free on public repos', row: 0 },
          { id: 'self', label: 'self-hosted', detail: 'your machine, your upkeep', row: 1 },
        ],
        edges: [
          { from: 'job', to: 'hosted', label: 'ubuntu-latest' },
          { from: 'job', to: 'self', label: '[self-hosted, linux]' },
        ],
        caption: 'runs-on picks the machine. Minutes on private repos come out of a monthly allowance.',
      },
      remember: 'Hosted: fresh and simple. Self-hosted: powerful, and your responsibility.',
      examples: [
        {
          run: 'git diff',
          output:
            'diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n...\n@@ -18,6 +18,7 @@ jobs:\n   test:\n     needs: lint\n     runs-on: ubuntu-latest\n+    timeout-minutes: 10\n     strategy:\n       matrix:\n         node: [20, 22]',
          note: 'Nova\'s tests take seconds, so a test job still running after 10 minutes is stuck. GitHub now kills it after 10 minutes instead of 6 hours.',
        },
        {
          run: 'gh run list --workflow ci.yml --limit 5',
          note: 'The ELAPSED column shows how long each run took. On a private repo, every matrix leg is a separate job billed separately.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'failed-runs',
      title: 'Required checks and reading a failed run',
      body:
        "A required status check names jobs that must pass before a PR can merge, such as `lint` and `test (20)`. A job skipped by `if:` counts as passing. A workflow that never started because `paths-ignore` filtered it out reports nothing, and the PR waits forever on \"Expected\".\n\n" +
        "When a run goes red, look for the first real failure, read expected versus actual, then look at what changed. Fix the code, not the test, unless the test is truly wrong. Mission 10.8 gives you such a log in logs/ci-run-1234.txt, the same text `gh run view --log-failed` prints.\n\n" +
        'If the failure was flaky (a network timeout), rerun only the failed jobs. A test that fails one run in ten is a bug to fix, not a reason to rerun forever.',
      remember: 'Read the first failure, find the commit that caused it, fix the code.',
      examples: [
        {
          run: 'grep -n -A8 "not ok" logs/ci-run-1234.txt',
          output:
            "11:not ok 1 - title is trimmed\n12-  ---\n13-  location: 'test/notes.test.js:5:1'\n14-  error: |-\n15-    Expected values to be strictly equal:\n16-    + actual - expected\n17-    + '  Groceries '\n18-    - 'Groceries'\n19-  ...",
          note: "Jump straight to the failure: the test 'title is trimmed' expected 'Groceries' but got '  Groceries ' with its spaces.",
        },
        {
          run: 'git show HEAD -- src/notes.js',
          output:
            "commit 860c62a7aa9625fa791f74b891ca715e40258ba4\n...\n    feat(notes): add tags to notes\n...\n-export const createNote = (title, body = '') => ({ title: title.trim(), body });\n+export const createNote = (title, body = '', tags = []) => ({ title, body, tags });",
          note: 'The last commit added tags and, on the way, dropped .trim() from the title. That is the bug; the test is right.',
        },
        {
          run: 'npm test',
          output:
            "> nova-notes@1.0.0 test\n> node --test\n\n✖ title is trimmed (0.716416ms)\n✔ words are counted (0.148666ms)\n...\n  + '  Groceries '\n  - 'Groceries'",
          note: 'The same failure on your Mac, so you can fix and retry in seconds instead of pushing and waiting for CI.',
        },
        {
          run: 'git commit -am "fix(notes): trim the title again"',
          output: '[main d379bd8] fix(notes): trim the title again\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'After putting title.trim() back (and keeping tags), npm test passes. Push it and the next run turns main green.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'dependabot-codeowners',
      title: 'Dependabot and CODEOWNERS',
      body:
        "Dependabot reads `.github/dependabot.yml` and, on the schedule you set, opens a pull request for each outdated dependency: npm packages, and with `github-actions` your `uses:` lines too. CI tests each bump like any other PR. Security fixes come separately, as soon as GitHub learns of a vulnerability, if enabled in settings.\n\n" +
        "CODEOWNERS maps paths to people or teams. GitHub requests their review on every PR that touches those paths, and the last matching line wins, so general rules go first. With \"Require review from Code Owners\" in branch protection, their approval becomes mandatory.",
      diagram: {
        kind: 'code',
        title: '.github/dependabot.yml (mission 10.7)',
        text:
          'version: 2\n' +
          'updates:\n' +
          '  - package-ecosystem: npm\n' +
          '    directory: /\n' +
          '    schedule:\n' +
          '      interval: weekly\n' +
          '  - package-ecosystem: github-actions\n' +
          '    directory: /\n' +
          '    schedule:\n' +
          '      interval: weekly',
      },
      remember: 'Dependabot keeps you current, CODEOWNERS routes reviews.',
      examples: [
        {
          run: 'cat .github/CODEOWNERS',
          output: '# Who reviews what. The last matching line wins.\n* @nova/core\n/src/sync/ @nova/sync',
          note: 'A PR that touches src/sync/engine.js asks @nova/sync, because that line comes last. Any other file asks @nova/core.',
        },
        {
          run: 'git ls-files .github',
          output: '.github/CODEOWNERS\n.github/dependabot.yml\n.github/workflows/ci.yml',
          note: 'All three files are committed. Like workflows, they do nothing until they are on GitHub\'s default branch.',
        },
        {
          run: 'gh pr list --author app/dependabot',
          note: 'Within a week this lists Dependabot\'s pull requests, one per outdated npm package or action, each with its own CI run.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'release-automation',
      title: 'Release automation',
      body:
        "With Conventional Commits on `main`, a release can build itself. release-please reads the `feat:` and `fix:` commits since the last tag and keeps a release pull request up to date with the next version and changelog. Merging that PR creates the tag and the GitHub release.\n\n" +
        "A second workflow, `on: release: types: [published]`, can then build and publish. The trap: a release created with the default `GITHUB_TOKEN` starts no new runs, so publish in the same workflow or use a GitHub App token. npm and PyPI also support trusted publishing over OIDC, so no publish token is stored anywhere.\n\n" +
        "The simpler alternative: `on: push: tags: ['v*']`, and push a tag by hand.",
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'main', label: 'push to main', detail: 'feat:, fix: commits', row: 0 },
          { id: 'rp', label: 'release PR', detail: 'version + CHANGELOG', row: 0 },
          { id: 'tag', label: 'tag + GitHub release', detail: 'v1.2.0', row: 0 },
          { id: 'build', label: 'build + upload assets', detail: 'on: release published', row: 1 },
          { id: 'pub', label: 'publish', detail: 'npm via OIDC, provenance', row: 1 },
        ],
        edges: [
          { from: 'main', to: 'rp', label: 'release-please updates' },
          { from: 'rp', to: 'tag', label: 'merge' },
          { from: 'tag', to: 'build', label: 'needs an App token, not GITHUB_TOKEN' },
          { from: 'build', to: 'pub' },
        ],
        caption: 'Merging the release PR is the human decision; everything after it is automatic.',
      },
      remember: 'Merge the release PR, let workflows tag, build and publish.',
      examples: [
        {
          run: "git log --oneline -E --grep '^(feat|fix)'",
          output: 'd379bd8 fix(notes): trim the title again\n860c62a feat(notes): add tags to notes',
          note: 'What release-please reads: one feat means a new minor version, a fix alone would mean a patch. chore: and ci: commits do not change the version.',
        },
        {
          run: 'git tag v1.2.0',
          note: 'The hand-made route: tag the commit you want to ship.',
        },
        {
          run: 'git push origin v1.2.0',
          output: 'To https://github.com/nova/notes.git\n * [new tag]         v1.2.0 -> v1.2.0',
          note: "Pushing the tag is the event: a workflow with on: push: tags: ['v*'] starts now and builds exactly this commit.",
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Workflow keys and commands',
      rows: [
        { command: 'on: push / pull_request', does: 'Run on every push and every pull request update.', example: 'on: [push, pull_request]' },
        {
          command: 'pull_request: branches / paths-ignore',
          does: 'Only PRs into main, and not when only docs changed.',
          example: "pull_request: { branches: [main], paths-ignore: ['docs/**'] }",
        },
        {
          command: 'workflow_dispatch / schedule',
          does: 'Add a Run workflow button / run on a cron schedule in UTC.',
          example: "schedule: [{ cron: '0 3 * * *' }]   # 03:00 UTC daily",
        },
        { command: 'runs-on / timeout-minutes', does: 'The machine each job gets; how long before a stuck job is killed.', example: 'runs-on: ubuntu-latest  +  timeout-minutes: 10' },
        {
          command: 'uses: owner/action@ref',
          does: 'Run an action pinned to a release tag or, safest, a full commit SHA.',
          example: 'uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683  # v4.2.2',
        },
        { command: 'git ls-remote --tags URL TAG', does: 'Find the commit SHA behind an action\'s tag.', example: 'git ls-remote --tags https://github.com/actions/checkout v4.2.2' },
        { command: 'permissions:', does: 'Limit the GITHUB_TOKEN; add rights per job only when needed.', example: 'permissions: { contents: read }' },
        { command: 'env: with ${{ secrets.NAME }}', does: 'Pass a secret to one step without writing it in the file.', example: 'env: { DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }} }' },
        { command: 'strategy: matrix:', does: 'One job per value, in parallel.', example: 'matrix: { node: [20, 22] }   # test (20), test (22)' },
        { command: 'with: cache: npm', does: 'Cache npm downloads in actions/setup-node, keyed on the lockfile.', example: 'with: { node-version: ${{ matrix.node }}, cache: npm }' },
        { command: 'needs: / if:', does: 'Wait for a job / run only when a condition holds.', example: "needs: test  +  if: github.ref == 'refs/heads/main'" },
        { command: 'concurrency:', does: 'Cancel stale runs of the same branch.', example: 'concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }' },
        { command: 'gh secret set / gh variable set', does: 'Store a secret or a plain variable for Actions.', example: 'gh secret set DEPLOY_TOKEN' },
        { command: 'gh workflow run', does: 'Trigger a workflow_dispatch workflow from the terminal.', example: 'gh workflow run ci.yml --ref main' },
        { command: 'gh run list / gh run view --log-failed', does: 'List runs; print only the failed steps\' logs.', example: 'gh run list --branch main --limit 3' },
        { command: 'gh pr checks / gh run rerun --failed', does: 'One line per check on a PR; retry only a run\'s failed jobs.', example: 'gh pr checks --watch' },
        { command: 'gh run download', does: 'Download a run\'s artifacts.', example: 'gh run download --name coverage-20' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Workflow mistakes and the way out',
      items: [
        {
          mistake: 'The workflow never runs.',
          fix: 'The file must be committed and pushed under .github/workflows/, with a valid on: key and spaces, not tabs. schedule and workflow_dispatch only use the file on the default branch.',
        },
        {
          mistake: 'npm ci fails with "no package.json" or a lockfile mismatch.',
          fix: 'Add actions/checkout as the first step. For a mismatch, run npm install locally and commit the updated package-lock.json.',
        },
        {
          mistake: 'A secret is empty in a PR run.',
          fix: 'PRs from forks and from Dependabot do not get your Actions secrets. Run secret-needing jobs only on push to main, or store the value as a Dependabot secret.',
        },
        {
          mistake: 'A docs-only PR waits forever on a required check.',
          fix: 'paths-ignore stopped the workflow, so the check never reports. Let the workflow run and skip jobs with if:, which counts as passing.',
        },
        {
          mistake: '"Resource not accessible by integration" when a job comments or pushes.',
          fix: 'The GITHUB_TOKEN lacks a permission. Add it on that job only, e.g. permissions: pull-requests: write.',
        },
        {
          mistake: 'A release created by a workflow did not trigger the publish workflow.',
          fix: 'Events made with GITHUB_TOKEN start no new runs. Publish in the same workflow, or create the release with a GitHub App token.',
        },
        {
          mistake: 'Pushing a workflow file is refused: "refusing to allow an OAuth App to create or update workflow".',
          fix: 'Your token lacks the workflow scope: gh auth refresh -s workflow, then push again.',
        },
        {
          mistake: 'A token was committed in ci.yml.',
          fix: 'Revoke and rotate it first, then move it to a secret. Removing it in a new commit does not unleak it: git log -S finds it.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-needs-fail',
      question: "lint fails on a push to main. test has needs: lint, and deploy has needs: test and if: github.ref == 'refs/heads/main'. What runs?",
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'lint', label: 'lint', detail: 'failed', row: 0 },
          { id: 'test', label: 'test', detail: 'needs: lint', row: 0 },
          { id: 'deploy', label: 'deploy', detail: 'needs: test', row: 0 },
        ],
        edges: [
          { from: 'lint', to: 'test' },
          { from: 'test', to: 'deploy' },
        ],
      },
      options: [
        { id: 'a', text: 'test runs, deploy is skipped.' },
        { id: 'b', text: 'test and deploy are both skipped.' },
        { id: 'c', text: 'deploy runs because the ref is main.' },
        { id: 'd', text: 'test and deploy run, but are marked failed.' },
      ],
      correct: 'b',
      explanation:
        'A job whose needs did not succeed is skipped, and that skip propagates down the chain. The if: on deploy would only be checked if its needs had succeeded; to run after a failure you would need if: failure() or always().',
    },
    {
      id: 'q-fork-secret',
      question: 'A contributor opens a PR from their fork. The deploy-preview step fails because secrets.PREVIEW_TOKEN is empty. Why?',
      options: [
        { id: 'a', text: 'Secrets are only available on the schedule event.' },
        { id: 'b', text: 'Workflows triggered by pull requests from forks receive no secrets, so untrusted code cannot read them.' },
        { id: 'c', text: 'The secret name must be lower case.' },
        { id: 'd', text: 'Secrets need a matrix to be expanded.' },
      ],
      correct: 'b',
      explanation:
        'GitHub withholds secrets and gives a read-only GITHUB_TOKEN to fork PR runs. pull_request_target would have secrets, which is exactly why running the PR\'s code in it is dangerous.',
    },
    {
      id: 'q-leak-history',
      question:
        'You replaced the pasted token with ${{ secrets.DEPLOY_TOKEN }} and committed. git grep nova_live prints nothing, but git log -S nova_live_7f3a9c2e81d44b6a --oneline prints two commits. What does that tell you?',
      options: [
        { id: 'a', text: 'The token is still readable in the commit that added it, so it must be revoked and rotated.' },
        { id: 'b', text: 'The token is now in the file twice.' },
        { id: 'c', text: 'GitHub uploaded the secret twice.' },
        { id: 'd', text: 'Nothing: the latest commit is clean, so the token is safe.' },
      ],
      correct: 'a',
      explanation:
        'git grep searches the current files, git log -S searches every commit: one added the token, one removed it. Every clone keeps the first one, so only rotating the token makes the leak harmless.',
    },
    {
      id: 'q-pin',
      question: 'Which uses: line is guaranteed to run the same code next month?',
      options: [
        { id: 'a', text: 'uses: actions/checkout@main' },
        { id: 'b', text: 'uses: actions/checkout@v4' },
        { id: 'c', text: 'uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683' },
        { id: 'd', text: 'uses: actions/checkout@latest' },
      ],
      correct: 'c',
      explanation:
        'A full commit SHA names one exact snapshot. main moves with every push, a tag like v4 can be moved by the owner (or by an attacker who takes over the repository), and @latest only works if someone made a tag with that name. Dependabot can keep SHA pins up to date.',
    },
    {
      id: 'q-matrix-count',
      question: 'A job has strategy: matrix: node: [20, 22] and os: [ubuntu-latest, macos-latest]. How many jobs run?',
      options: [
        { id: 'a', text: '2' },
        { id: 'b', text: '3' },
        { id: 'c', text: '4' },
        { id: 'd', text: '1, with both versions installed' },
      ],
      correct: 'c',
      explanation:
        'Matrix lists multiply: every Node version on every OS, 2 x 2 = 4 parallel jobs. On a private repo the macOS ones also cost more minutes.',
    },
    {
      id: 'q-required-paths',
      question: 'test is a required check. The workflow has paths-ignore: [\'docs/**\']. A PR changes only docs/guide.md. What happens?',
      options: [
        { id: 'a', text: 'The check is skipped, which counts as passing, so the PR can merge.' },
        { id: 'b', text: 'The workflow never starts, the required check never reports, and the PR stays blocked waiting for it.' },
        { id: 'c', text: 'GitHub runs the workflow anyway because the check is required.' },
        { id: 'd', text: 'The PR merges and the check runs afterwards.' },
      ],
      correct: 'b',
      explanation:
        'A path filter stops the whole workflow, so no check is ever created and protection keeps waiting. A job skipped with if: does report (as skipped), and that counts as passing.',
    },
    {
      id: 'q-release-token',
      question: 'Your release workflow creates a GitHub release using GITHUB_TOKEN. publish.yml has on: release: types: [published] but never runs. Why?',
      options: [
        { id: 'a', text: 'release events only fire for draft releases.' },
        { id: 'b', text: 'Events caused by GITHUB_TOKEN do not start new workflow runs, to prevent loops.' },
        { id: 'c', text: 'publish.yml needs a schedule as well.' },
        { id: 'd', text: 'Only one workflow per repository may listen to release.' },
      ],
      correct: 'b',
      explanation:
        'Apart from workflow_dispatch and repository_dispatch, anything done with the GITHUB_TOKEN triggers no new runs. Publish in the same workflow, or create the release with a GitHub App or personal token.',
    },
    {
      id: 'q-cache-artifact',
      question: 'You want reviewers to download the built app from the run page, and a later deploy job to use that exact build. What do you use?',
      options: [
        { id: 'a', text: 'actions/cache with the build folder' },
        { id: 'b', text: 'actions/upload-artifact, then actions/download-artifact in the deploy job' },
        { id: 'c', text: 'Commit the build folder to main' },
        { id: 'd', text: 'Nothing: jobs share the same disk' },
      ],
      correct: 'b',
      explanation:
        'Artifacts are results attached to a run and passed between jobs. Caches are a best-effort speed-up that can be evicted at any time. Jobs run on separate machines and share no disk.',
    },
  ],
  theoryOnly: [
    'release, issues and issue_comment triggers',
    'workflow_dispatch inputs',
    'pull_request_target risks',
    'Variables (vars context)',
    'OIDC to cloud providers',
    'Artifacts',
    'Environments with required reviewers',
    'Reusable workflows',
    'Composite actions',
    'GitHub-hosted vs self-hosted runners and billing',
    'Required status checks',
    'Re-running failed jobs (gh run rerun)',
    'Dependabot security updates and groups',
    'Release automation (release-please, trusted publishing)',
  ],
};
