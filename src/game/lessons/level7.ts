import type { Lesson } from '../lesson-model';

/** Level 7 lesson: the GitHub platform and pull requests. Missions: src/game/levels/level7.ts (simulated locally). */
export const lesson7: Lesson = {
  levelId: 'github',
  title: 'GitHub and pull requests',
  summary:
    'You will understand what GitHub adds on top of Git (pull requests, reviews, merge buttons, protection and security) and which plain Git commands sit behind each button.',
  slides: [
    {
      kind: 'concept',
      id: 'repos-and-forks',
      title: 'Repositories, forks and clones',
      body:
        'A GitHub repository is a Git remote plus everything around it: issues, pull requests, settings, permissions. It is public (anyone can read), private (only people you invite) or internal (everyone in your enterprise). Making a repository public exposes its whole history, old secrets included.\n\n' +
        'A clone is a copy on your Mac. A fork is a copy on GitHub under your account, linked to the original, so you can open pull requests back to it without write access. In a fork\'s clone, `origin` is your copy and a second remote, `upstream`, is the original. "Use this template" is different again: same files, fresh history, no link.\n\n' +
        'Without a license file nobody else may legally reuse your code: MIT and Apache-2.0 are permissive, GPL requires derived work to stay open. A public repository named exactly like your username (you/you) with a README.md becomes your profile page; an organization uses `profile/README.md` in a public repository called `.github`.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'up', label: 'nova/nova', detail: 'upstream on GitHub', row: 0 },
          { id: 'fork', label: 'alex/nova', detail: 'your fork on GitHub', row: 0 },
          { id: 'mac', label: 'nova/ on your Mac', detail: 'clone of your fork', row: 1 },
        ],
        edges: [
          { from: 'up', to: 'fork', label: 'Fork' },
          { from: 'fork', to: 'mac', label: 'git clone' },
          { from: 'mac', to: 'fork', label: 'git push' },
          { from: 'fork', to: 'up', label: 'pull request' },
        ],
        caption: 'With write access you skip the fork: clone the repository and push branches to it directly, as the Nova team does.',
      },
      examples: [
        {
          run: 'git remote -v',
          output: 'origin\t/Users/alex/.gitquest/remotes/nova.git (fetch)\norigin\t/Users/alex/.gitquest/remotes/nova.git (push)',
          note: 'In GitQuest, https://git.nova.example/nova.git is redirected to a local folder that plays GitHub. On GitHub this would read https://github.com/nova/nova.git.',
        },
        {
          run: 'git remote add upstream https://git.nova.example/nova.git',
          note: 'Prints nothing. In a fork you add the original as upstream, so you can fetch the team\'s main while pushing to your own copy.',
        },
        {
          run: 'git fetch upstream',
          output:
            'From /Users/alex/.gitquest/remotes/nova\n' +
            ' * [new branch]      feature/markdown -> upstream/feature/markdown\n' +
            ' * [new branch]      main             -> upstream/main',
          note: 'Every branch of the original now has an upstream/ copy. git merge upstream/main brings its news into your branch.',
        },
        {
          run: 'gh repo fork nova/nova --clone',
          note: 'On real GitHub: creates alex/nova, clones it, and sets origin to your fork and upstream to nova/nova in one step. Level 11 runs gh for real.',
        },
      ],
      remember: 'Clone = copy on your machine; fork = copy on GitHub that can send PRs back.',
    },
    {
      kind: 'concept',
      id: 'pr-anatomy',
      title: 'Anatomy of a pull request',
      body:
        'A pull request is not a Git object. It is a GitHub page that says "please merge this branch into that one": the base branch (where it goes, usually main) and the compare branch (your work). So every PR starts with a branch you pushed, never with main. New commits pushed to that branch update the PR by themselves.\n\n' +
        'The description explains why. `Closes #12` (or fixes, resolves) links issue 12 and closes it when the PR is merged into the default branch. A draft PR shows work in progress: CI runs, but it cannot be merged until you mark it ready. A committed `.github/pull_request_template.md` pre-fills every description.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'branch', label: 'feature/markdown', detail: 'pushed with -u', row: 0 },
          { id: 'pr', label: 'PR #7', detail: 'base: main <- compare: feature/markdown', row: 0 },
          { id: 'checks', label: 'Review + checks', detail: 'approvals, CI status', row: 0 },
          { id: 'main', label: 'main', detail: 'merged, issue #12 closed', row: 0 },
        ],
        edges: [
          { from: 'branch', to: 'pr', label: 'Open PR' },
          { from: 'pr', to: 'checks' },
          { from: 'checks', to: 'main', label: 'Merge' },
        ],
      },
      examples: [
        {
          run: 'git switch -c feature/markdown',
          output: "Switched to a new branch 'feature/markdown'",
          note: 'Your uncommitted editor.ts change comes along to the new branch.',
        },
        {
          run: 'git commit -am "feat: markdown editor"',
          output: '[feature/markdown bb4978e] feat: markdown editor\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'The commit is on feature/markdown; main still points at Initial commit.',
        },
        {
          run: 'git push -u origin feature/markdown',
          output:
            'To /Users/alex/.gitquest/remotes/nova.git\n' +
            ' * [new branch]      feature/markdown -> feature/markdown\n' +
            "branch 'feature/markdown' set up to track 'origin/feature/markdown'.",
          note: 'The branch now exists on origin, and -u links it, so later a plain git push or git pull knows where to go. This is what a PR is opened from.',
        },
        {
          run: 'gh pr create --base main --title "feat: markdown editor" --body "Closes #12"',
          note: 'On real GitHub this opens PR #7 from the current branch and prints its URL. In this level the PR is simulated: pushing the branch is your part.',
        },
      ],
      remember: 'A PR = a pushed branch + a request to merge it into base.',
    },
    {
      kind: 'concept',
      id: 'reviewing',
      title: 'Reviewing on GitHub',
      body:
        'The Files changed tab shows what the branch changes since it left main. Reviewers comment on lines, then finish with one outcome: Comment, Approve, or Request changes (which blocks merging when reviews are required, until that reviewer approves).\n\n' +
        'A suggestion block proposes replacement lines, and Commit suggestion creates that commit on the PR branch, on the server. Your local branch is now behind origin, so your next push is rejected until you pull. `git pull --rebase` puts your new commits on top of the reviewer\'s and keeps the PR history straight.',
      diagram: {
        kind: 'code',
        title: 'A suggestion in a review comment',
        text:
          'Samir commented on editor.ts line 1:\n' +
          '  Use the GFM flavour so tables work.\n' +
          '  ```suggestion\n' +
          "  export const editor = 'markdown-gfm';\n" +
          '  ```\n' +
          '  [Commit suggestion]   -> a new commit on feature/markdown',
      },
      examples: [
        {
          run: 'git commit -m "test: markdown editor"',
          output: '[feature/markdown 504a7d3] test: markdown editor\n 1 file changed, 1 insertion(+)\n create mode 100644 editor.test.ts',
          note: 'After git add editor.test.ts, the test Samir asked for is committed locally.',
        },
        {
          run: 'git push',
          output:
            'To /Users/alex/.gitquest/remotes/nova.git\n' +
            ' ! [rejected]        feature/markdown -> feature/markdown (fetch first)\n' +
            "error: failed to push some refs to '/Users/alex/.gitquest/remotes/nova.git'\n" +
            'hint: Updates were rejected because the remote contains work that you do not\n' +
            'hint: have locally. ...',
          note: '"fetch first": origin has a commit you lack, Samir\'s suggestion. Git refuses rather than drop it.',
        },
        {
          run: 'git pull --rebase',
          output:
            'From /Users/alex/.gitquest/remotes/nova\n' +
            '   bb4978e..c66a2ab  feature/markdown -> origin/feature/markdown\n' +
            'Successfully rebased and updated refs/heads/feature/markdown.',
          note: "Git fetched Samir's commit and replayed your test commit on top of it.",
        },
        {
          run: 'git log --oneline -3',
          output:
            '320e3bd (HEAD -> feature/markdown) test: markdown editor\n' +
            'c66a2ab (origin/feature/markdown) Apply suggestion from code review\n' +
            'bb4978e feat: markdown editor',
          note: 'Your test (new hash 320e3bd) sits on the suggestion. A plain git push now goes through.',
        },
      ],
      remember: 'Someone else can commit to your PR branch on GitHub: pull before you push.',
    },
    {
      kind: 'concept',
      id: 'amend-pr',
      title: 'Amend and force-with-lease',
      body:
        'To answer a review you can push a new commit (easy to re-review) or rewrite your own commits and push the new version (one clean commit per idea). Rewriting is fine on your own PR branch because nobody builds on it; reviewers compare versions with the PR\'s compare link or `git range-diff`.\n\n' +
        'An amend replaces the last commit with a new one, so origin still has the old one and a normal push is rejected. `--force-with-lease` overwrites the branch only if it is still where you last saw it; plain `--force` would also erase a commit a reviewer pushed in the meantime.',
      diagram: {
        kind: 'before-after',
        command: 'git commit -a --amend --no-edit && git push --force-with-lease',
        before: {
          kind: 'graph',
          commits: [
            { id: 'bb4978e', message: 'feat: markdown editor', parents: [], lane: 'pr' },
            { id: 'c66a2ab', message: 'Apply suggestion from code review', parents: ['bb4978e'], lane: 'pr' },
            { id: '320e3bd', message: 'test: markdown editor', parents: ['c66a2ab'], lane: 'pr', refs: ['HEAD → feature/markdown', 'origin/feature/markdown'] },
          ],
          head: '320e3bd',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'bb4978e', message: 'feat: markdown editor', parents: [], lane: 'pr' },
            { id: 'c66a2ab', message: 'Apply suggestion from code review', parents: ['bb4978e'], lane: 'pr' },
            { id: '320e3bd', message: 'test: markdown editor (old)', parents: ['c66a2ab'], lane: 'old', ghost: true },
            { id: '538295f', message: 'test: markdown editor', parents: ['c66a2ab'], lane: 'pr', refs: ['HEAD → feature/markdown', 'origin/feature/markdown'] },
          ],
          head: '538295f',
        },
        caption: 'Same message, new commit with the fixed test name. The old one is replaced on origin too.',
      },
      examples: [
        {
          run: 'git commit -a --amend --no-edit',
          output:
            '[feature/markdown 538295f] test: markdown editor\n' +
            ' Date: Wed Nov 25 14:32:16 2026 +0530\n' +
            ' 1 file changed, 1 insertion(+)\n' +
            ' create mode 100644 editor.test.ts',
          note: "Ines's nit (markdown-gfm in the test name) is folded into the test commit, which gets a new hash.",
        },
        {
          run: 'git status -sb',
          output: '## feature/markdown...origin/feature/markdown [ahead 1, behind 1]',
          note: 'Ahead by the new commit, behind by the old one: the two histories have split.',
        },
        {
          run: 'git push',
          output:
            'To /Users/alex/.gitquest/remotes/nova.git\n' +
            ' ! [rejected]        feature/markdown -> feature/markdown (non-fast-forward)\n' +
            '...',
          note: 'A normal push never removes commits from the server, and this one would remove 320e3bd.',
        },
        {
          run: 'git push --force-with-lease',
          output: 'To /Users/alex/.gitquest/remotes/nova.git\n + 320e3bd...538295f feature/markdown -> feature/markdown (forced update)',
          note: 'The + and "forced update" show the rewrite. It went through because origin was still at 320e3bd, the commit you last fetched.',
        },
      ],
      remember: 'Rewriting your own PR branch: amend, then git push --force-with-lease.',
    },
    {
      kind: 'concept',
      id: 'updating-pr',
      title: 'Update branch and PR conflicts',
      body:
        'When main moves on, GitHub may say the branch is out of date. The Update branch button merges main into your branch on the server (or rebases it, with "Update with rebase"). Locally it is `git fetch` then `git merge origin/main`, then a push. Fetch first: your origin/main only moves when you fetch.\n\n' +
        '"This branch has conflicts" means that merge cannot be automatic. GitHub\'s web editor handles simple text conflicts; for anything bigger, merge locally where you can run the app and tests: resolve each file, `git add` it, commit, push. The PR turns mergeable again.',
      diagram: {
        kind: 'before-after',
        command: 'git fetch && git merge --no-edit origin/main && git push',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'T', message: 'test: markdown editor', parents: ['A'], lane: 'pr', refs: ['HEAD → feature/markdown'] },
            { id: 'V', message: 'chore: version 1.1 (#6)', parents: ['A'], lane: 'main', refs: ['origin/main'] },
          ],
          head: 'T',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'T', message: 'test: markdown editor', parents: ['A'], lane: 'pr' },
            { id: 'V', message: 'chore: version 1.1 (#6)', parents: ['A'], lane: 'main', refs: ['origin/main'] },
            { id: 'U', message: "Merge remote-tracking branch 'origin/main' into feature/markdown", parents: ['T', 'V'], lane: 'pr', refs: ['HEAD → feature/markdown', 'origin/feature/markdown'] },
          ],
          head: 'U',
        },
        caption: "The PR branch now contains Yanis's version 1.1, which is exactly what the Update branch button does.",
      },
      examples: [
        {
          run: 'git fetch',
          output: 'From /Users/alex/.gitquest/remotes/nova\n   3cfbe36..dced5df  main       -> origin/main',
          note: "Yanis's version 1.1 arrives in origin/main. Your branches have not moved.",
        },
        {
          run: 'git merge --no-edit origin/main',
          output: "Merge made by the 'ort' strategy.\n app.ts | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)",
          note: 'Run on feature/markdown, not main: the merge commit brings app.ts 1.1 into the PR. git push then updates the PR.',
        },
        {
          run: 'git merge origin/main',
          output: 'Auto-merging editor.ts\nCONFLICT (content): Merge conflict in editor.ts\nAutomatic merge failed; fix conflicts and then commit the result.',
          note: "Later, after another git fetch: Ines's autosave PR rewrote the same line of editor.ts, so Git stops and asks you.",
        },
        {
          run: 'cat editor.ts',
          output:
            '<<<<<<< HEAD\n' +
            "export const editor = 'markdown-gfm';\n" +
            '=======\n' +
            "export const editor = 'rich-text';\n" +
            'export const autosave = true;\n' +
            '>>>>>>> origin/main',
          note: "Your side, then main's. Keep the markdown-gfm line and the autosave line, delete the markers, then git add editor.ts, git commit --no-edit, git push.",
        },
      ],
      remember: 'Out of date or conflicting: fetch, merge origin/main into the PR branch, resolve, push.',
    },
    {
      kind: 'concept',
      id: 'merge-options',
      title: 'The three merge buttons',
      body:
        'Create a merge commit is `git merge --no-ff`: every PR commit is kept and a merge commit with two parents marks where the PR landed. Squash and merge combines the whole PR into one new commit on main: one commit per PR, ideal for messy small branches. Rebase and merge replays each commit on top of main with new hashes and no merge commit.\n\n' +
        'Repository settings choose which buttons exist; teams usually allow one or two. Auto-merge merges a PR by itself once the required reviews and checks pass.\n\n' +
        'After a squash or rebase merge, your branch\'s own commits are not in main (main has copies), so once origin\'s branch is gone `git branch -d` refuses. Check the PR is merged, then use `-D`.',
      diagram: {
        kind: 'code',
        title: 'PR #7 (commits F1, F2 on feature/markdown), three results on main',
        text:
          'Create a merge commit   A---B-------M      M has two parents: B and F2\n' +
          '                             \\     /\n' +
          '                              F1--F2\n' +
          '\n' +
          'Squash and merge        A---B---S          S = F1 + F2, one new commit\n' +
          '\n' +
          "Rebase and merge        A---B---F1'--F2'   copies, new hashes\n" +
          '\n' +
          'B = feat: autosave (#8), F1 = feat: markdown editor, F2 = test: markdown editor',
      },
      examples: [
        {
          run: 'git pull --ff-only',
          output:
            'Updating 3cfbe36..9622edc\n' +
            'Fast-forward\n' +
            ' app.ts    | 2 +-\n' +
            ' editor.ts | 3 ++-\n' +
            ' 2 files changed, 3 insertions(+), 2 deletions(-)',
          note: "After git switch main: your local main catches up with version 1.1 and Ines's autosave before you merge into it.",
        },
        {
          run: 'git merge --no-ff --no-edit feature/markdown',
          output:
            "Merge made by the 'ort' strategy.\n" +
            ' editor.test.ts | 1 +\n' +
            ' editor.ts      | 2 +-\n' +
            ' 2 files changed, 2 insertions(+), 1 deletion(-)\n' +
            ' create mode 100644 editor.test.ts',
          note: 'feature/markdown already contained main, so a plain merge would only fast-forward. --no-ff records the merge anyway, like the button.',
        },
        {
          run: 'git cat-file -p 895386c | head -3',
          output:
            'tree 0b9913139790a080d241558ac4da6f24039089f4\n' +
            'parent 9622edc6bff111731181ff822d7078dc5e7d41c5\n' +
            'parent 0e30e38565090b548cc65d74befff5fdbbb813cb',
          note: "The merge commit has two parents: main's last commit first, the PR branch second. Parent 1 is what git revert -m 1 goes back to.",
        },
        {
          run: 'git branch -d fix/readme-typo',
          output:
            "error: the branch 'fix/readme-typo' is not fully merged\n" +
            "hint: If you are sure you want to delete it, run 'git branch -D fix/readme-typo'",
          note: "Later, after Lea squash-merged the typo PR and you deleted origin's branch: the squash commit is a copy, so Git cannot see your commit in main. -D is safe once the PR shows Merged.",
        },
      ],
      remember: 'Merge commit keeps, squash combines, rebase copies; squashed branches need -D.',
    },
    {
      kind: 'concept',
      id: 'revert-and-stacks',
      title: 'The Revert button and stacked PRs',
      body:
        'On a merged PR, the Revert button opens a new PR whose single commit undoes the merge, which is `git revert -m 1` on the merge commit. Nothing is rewritten, so work pushed on top of it stays. To bring the feature back later, revert the revert: Git considers the old commits already merged.\n\n' +
        'Stacked PRs split a big change into small dependent ones: PR #12 targets main, PR #13 targets #12\'s branch, so reviewers only see the new part. When #12 is squash-merged, rebase #13 onto main with `git rebase --onto`, and push with a lease. Tools such as Graphite (`gt`), git-town and spr automate the rebasing and retargeting.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: "Merge branch 'pr-11'", parents: [], lane: 'main', refs: ['main'] },
          { id: 'T1', message: 'feat: tags model', parents: ['A'], lane: 'pr12', refs: ['feature/tags-model (PR #12 -> main)'] },
          { id: 'T2', message: 'feat: tags UI', parents: ['T1'], lane: 'pr13', refs: ['HEAD → feature/tags-ui (PR #13 -> feature/tags-model)'] },
        ],
        head: 'T2',
        caption: "PR #13 shows only T2, because its base is PR #12's branch.",
      },
      examples: [
        {
          run: 'git log --oneline -3',
          output:
            'cae9f78 (HEAD -> main, origin/main, origin/HEAD) chore: version 1.2\n' +
            "895386c Merge branch 'feature/markdown'\n" +
            '9622edc feat: autosave (#8)',
          note: "After git pull --ff-only: Yanis's 1.2 is on top of the PR #7 merge, so the merge is HEAD~1. Resetting would erase his work.",
        },
        {
          run: 'git revert --no-edit HEAD~1',
          output: 'error: commit 895386c58c7ca0778d1a9bd6c95f4448d153c60e is a merge but no -m option was given.\nfatal: revert failed',
          note: 'A merge has two parents, so Git needs to know which side to go back to.',
        },
        {
          run: 'git revert -m 1 --no-edit HEAD~1',
          output:
            "[main e88687a] Revert \"Merge branch 'feature/markdown'\"\n" +
            ' Date: Wed Nov 25 14:32:34 2026 +0530\n' +
            ' 2 files changed, 1 insertion(+), 2 deletions(-)\n' +
            ' delete mode 100644 editor.test.ts',
          note: "-m 1 means main's side: the PR's changes are undone in a new commit, version 1.2 stays. git push shares it.",
        },
        {
          run: 'git rebase --onto origin/main feature/tags-model feature/tags-ui',
          output: 'Successfully rebased and updated refs/heads/feature/tags-ui.',
          note: 'After Lea squash-merged PR #12 and you fetched: only the commits after feature/tags-model (the tags UI) are replayed on main. Then git push --force-with-lease.',
        },
      ],
      remember: "Revert button = git revert -m 1 in a reviewed PR; stacked PR = base on the previous PR's branch.",
    },
    {
      kind: 'concept',
      id: 'protection-settings',
      title: 'Protected main, settings and CODEOWNERS',
      body:
        'Branch protection rules, or the newer rulesets that can cover many branches and repositories, can require a PR, approvals, passing checks, an up-to-date branch, linear history or signed commits, and block force pushes. A direct push to main is then rejected with "GH006: Protected branch update failed". This sandbox does not enforce it, so the habit is yours.\n\n' +
        'Repository settings are the house rules for every PR, agents\' included: which merge buttons exist, auto-merge, deleting head branches after merge, the Update branch button. Each checkbox is also an API field: `gh repo edit` sets the common ones from the terminal.\n\n' +
        '`.github/CODEOWNERS` maps paths to owners, who are requested automatically and can be required to approve; for each file the last matching line wins. A merge queue tests each PR combined with main and the PRs ahead of it before merging, so two green PRs cannot break main together.',
      diagram: {
        kind: 'code',
        title: '.github/CODEOWNERS',
        text:
          '*            @nova/core\n' +
          '*.css        @samir\n' +
          'docs/        @ines\n' +
          'sync/        @lea @nova/backend\n' +
          '# a PR touching docs/guide.md requests @ines (last match wins)',
      },
      examples: [
        {
          run: 'git status -sb',
          output: '## main...origin/main [ahead 1]',
          note: 'You committed the README typo fix on main by habit. With protection on, pushing this would be rejected.',
        },
        {
          run: 'git switch -c fix/readme-typo',
          output: "Switched to a new branch 'fix/readme-typo'",
          note: 'A new label on the same commit: the fix now belongs to fix/readme-typo too.',
        },
        {
          run: 'git push -u origin fix/readme-typo',
          output:
            'To /Users/alex/.gitquest/remotes/nova.git\n' +
            ' * [new branch]      fix/readme-typo -> fix/readme-typo\n' +
            "branch 'fix/readme-typo' set up to track 'origin/fix/readme-typo'.",
          note: 'The fix is on origin as a branch, ready for a PR.',
        },
        {
          run: 'git branch -f main origin/main',
          output: "branch 'main' set up to track 'origin/main'.",
          note: 'Moves the main label back to origin/main without touching your files (you are on fix/readme-typo, so main is free to move).',
        },
      ],
      remember: 'Protection decides how code gets into main; CODEOWNERS decides who must look.',
    },
    {
      kind: 'concept',
      id: 'releases-and-more',
      title: 'Releases, Packages, Pages, gists and webhooks',
      body:
        'A GitHub Release is built on a Git tag: notes (GitHub can generate them from merged PRs) plus downloadable files. `git push` does not send tags, so push the tag by name. GitHub Packages hosts container images at `ghcr.io/OWNER/NAME` and npm, Maven, NuGet and RubyGems packages next to the code.\n\n' +
        'GitHub Pages serves a static site at `https://you.github.io/repo/`, from a branch or from an Actions workflow. A gist is a small Git repository of a few files; a secret gist is unlisted, not private, so anyone with the URL can read it. Codespaces is a cloud development machine set up by `.devcontainer/devcontainer.json`; pressing `.` on a repository opens github.dev, an editor without a terminal.\n\n' +
        'A webhook makes GitHub POST a JSON payload to your URL on chosen events (push, pull_request, release), signed in the `X-Hub-Signature-256` header: your server must check that signature before trusting it.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'tag', label: 'tag v1.0', detail: 'annotated, on main', row: 0 },
          { id: 'origin', label: 'origin', detail: 'refs/tags/v1.0', row: 0 },
          { id: 'release', label: 'Release v1.0', detail: 'notes + files on GitHub', row: 0 },
        ],
        edges: [
          { from: 'tag', to: 'origin', label: 'git push origin v1.0' },
          { from: 'origin', to: 'release', label: 'gh release create v1.0' },
        ],
      },
      examples: [
        {
          run: 'git pull --ff-only',
          output:
            'From /Users/alex/.gitquest/remotes/nova\n' +
            '   e88687a..976e6d4  main       -> origin/main\n' +
            'Updating e88687a..976e6d4\n' +
            'Fast-forward\n' +
            ' README.md | 2 +-\n' +
            ' 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: "On main: Lea's squash commit arrives. Tag what was released, so pull first.",
        },
        { run: 'git tag -a v1.0 -m "Nova 1.0"', note: 'Prints nothing. An annotated tag records who tagged, when, and why.' },
        {
          run: 'git push origin v1.0',
          output: 'To /Users/alex/.gitquest/remotes/nova.git\n * [new tag]         v1.0 -> v1.0',
          note: 'Now origin has the tag, and a release can be built on it: gh release create v1.0 --generate-notes.',
        },
        {
          run: 'git push origin --delete fix/readme-typo',
          output: 'To /Users/alex/.gitquest/remotes/nova.git\n - [deleted]         fix/readme-typo',
          note: 'The merged branch is gone from origin. Delete your local copy with git branch -D fix/readme-typo.',
        },
      ],
      remember: 'A release is a pushed tag plus notes and files.',
    },
    {
      kind: 'concept',
      id: 'agent-prs',
      title: "Reviewing an agent's PR locally, and gh",
      body:
        'GitHub keeps every pull request under `refs/pull/<number>/head`, even one from a fork that has no branch on origin. Fetch that ref into a local branch and you have exactly the PR\'s commits on your Mac, where you can run the app and the tests. `gh pr checkout 11` does the same in one step (add `--worktree` to give it its own folder).\n\n' +
        'The Copilot coding agent takes an issue assigned to it, works in its own environment, pushes a `copilot/` branch and opens a PR. Review it like a teammate\'s: protection, required reviews and checks still apply, and a person decides whether to merge.\n\n' +
        'The `gh` command line does most of the website from the terminal, which also makes it the natural tool for agents: create, check out, review and merge PRs, read CI logs, and call any API endpoint with `gh api`.',
      diagram: {
        kind: 'code',
        title: 'gh essentials',
        text:
          'gh auth login / gh auth status\n' +
          'gh pr create --fill --draft --base main\n' +
          'gh pr list | gh pr view 7 | gh pr checkout 11 | gh pr diff 11\n' +
          'gh pr review 11 --approve | --request-changes -b "Add a test"\n' +
          'gh pr checks 11 --watch\n' +
          'gh pr merge 11 --squash --delete-branch --auto\n' +
          'gh run view --log-failed\n' +
          'gh api repos/nova/nova/pulls',
      },
      examples: [
        {
          run: 'git fetch origin pull/11/head:pr-11',
          output: 'From /Users/alex/.gitquest/remotes/nova\n * [new ref]         refs/pull/11/head -> pr-11',
          note: "Nova Bot's PR #11 is now the local branch pr-11, though origin has no branch for it.",
        },
        {
          run: 'git log --oneline main..pr-11',
          output: '5408263 (pr-11) feat: export notes as CSV',
          note: 'Commits in pr-11 that main lacks: exactly one.',
        },
        {
          run: 'git diff --stat main...pr-11',
          output: ' export.test.ts | 1 +\n export.ts      | 1 +\n 2 files changed, 2 insertions(+)',
          note: 'Three dots: what the PR changes since it left main, the same view as Files changed. The test Lea asked for is there.',
        },
        {
          run: 'git merge --no-ff --no-edit pr-11',
          output:
            "Merge made by the 'ort' strategy.\n" +
            ' export.test.ts | 1 +\n' +
            ' export.ts      | 1 +\n' +
            ' 2 files changed, 2 insertions(+)\n' +
            ' create mode 100644 export.test.ts\n' +
            ' create mode 100644 export.ts',
          note: 'On main, after reviewing: one merge commit lands the PR. git push shares it.',
        },
      ],
      remember: 'Agent PRs are still PRs: fetch them, run them, same review, same protection.',
    },
    {
      kind: 'concept',
      id: 'issues-projects',
      title: 'Issues, Projects, Discussions and notifications',
      body:
        'Issues track bugs and tasks. Labels sort them (bug, good first issue), milestones group them toward a release, assignees say who owns them, and sub-issues break a big one into parts. Issue forms in `.github/ISSUE_TEMPLATE/` ask reporters the right questions. `#12` in any comment links issue 12, and closing keywords in a PR close it on merge into the default branch.\n\n' +
        'Projects are tables, boards and roadmaps built from issues and PRs across repositories, with custom fields and automations such as moving an item to Done when its PR merges. Discussions are a forum inside the repository, and a wiki is a set of Markdown pages that is itself a Git repository (`nova.wiki.git`).\n\n' +
        'Notifications follow what you watch, plus threads you open, comment on, are assigned or @mentioned in. Search understands qualifiers: `is:pr is:open review-requested:@me`, `repo:nova/nova is:issue label:bug no:assignee`.',
      diagram: {
        kind: 'code',
        title: 'PR description',
        text: '## Markdown editor\n\nAdds GFM rendering to the editor.\n\nCloses #12\nRelated to #15 (stays open)',
      },
      examples: [
        {
          run: 'gh issue create --title "Markdown tables do not render" --label bug',
          note: 'On real GitHub this opens an issue (say #12) and prints its URL. A PR saying Closes #12 then closes it on merge.',
        },
        { run: 'gh issue list --label bug', note: 'Lists the open issues labelled bug, one line each with number and title.' },
        {
          run: 'gh search prs --review-requested=@me --state=open',
          note: 'Your review queue across repositories: the same query as review-requested:@me is:open in the search box.',
        },
      ],
      remember: 'Closes #N closes the issue when the PR merges into the default branch.',
    },
    {
      kind: 'concept',
      id: 'security',
      title: 'Access and security',
      body:
        'An organization owns repositories instead of a person. Members are grouped into teams, and each team gets a role per repository: Read, Triage, Write, Maintain, Admin; give the least that works. Organizations can require 2FA, and with SAML single sign-on members sign in through the company, so leaving it ends their access. The audit log records who changed what; Insights shows contributors and traffic.\n\n' +
        'Dependabot flags vulnerable dependencies and opens PRs that bump them. Secret scanning finds tokens in your history, and push protection blocks a push that contains one. CodeQL code scanning finds vulnerabilities in the code and annotates PRs. A `SECURITY.md` tells researchers how to report privately.\n\n' +
        'Automation needs credentials, so give each the least power: a fine-grained token limited to one repository and the exact permissions, with an expiry; a GitHub App for integrations; a read-only deploy key for one server. Avoid classic tokens with broad scopes.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'push', label: 'git push', detail: 'contains a token?', row: 0 },
          { id: 'protect', label: 'Push protection', detail: 'blocked before it lands', row: 0 },
          { id: 'pr', label: 'Pull request', detail: 'CodeQL + Dependabot checks', row: 0 },
          { id: 'main', label: 'main', detail: 'secret scanning keeps watching', row: 0 },
        ],
        edges: [
          { from: 'push', to: 'protect' },
          { from: 'protect', to: 'pr', label: 'clean' },
          { from: 'pr', to: 'main', label: 'merge' },
        ],
      },
      examples: [
        { run: 'gh auth status', note: 'Shows which account gh uses and the scopes of its token: check them before handing gh to a script or an agent.' },
        {
          run: 'gh repo edit --enable-secret-scanning --enable-secret-scanning-push-protection',
          note: 'Turns on secret scanning, then push protection, for the current repository (admin only).',
        },
        {
          run: 'gh secret set NOVA_API_KEY',
          note: 'Prompts for the value and stores it as an encrypted Actions secret, so the key never sits in a file or the history.',
        },
      ],
      remember: 'Least role for people, least power for tokens; scan dependencies, secrets and code.',
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Git behind the GitHub buttons',
      rows: [
        { command: 'git switch -c <branch> && git push -u origin <branch>', does: 'Start a PR: a branch on origin with upstream tracking.', example: 'git push -u origin feature/markdown' },
        { command: 'git pull --rebase', does: 'Get commits made on the PR branch on GitHub (suggestions) before pushing.', example: 'git pull --rebase' },
        {
          command: 'git commit --amend && git push --force-with-lease',
          does: "Tidy your own PR branch without clobbering others' pushes.",
          example: 'git commit -a --amend --no-edit && git push --force-with-lease',
          danger: true,
        },
        { command: 'git fetch && git merge origin/main', does: '"Update branch" / resolve PR conflicts locally.', example: 'git merge --no-edit origin/main' },
        { command: 'git remote add upstream <url>', does: 'Track the original repository from a fork.', example: 'git remote add upstream https://git.nova.example/nova.git' },
        { command: 'git merge --no-ff <branch>', does: '"Create a merge commit".', example: 'git merge --no-ff --no-edit feature/markdown' },
        { command: 'git merge --squash <branch> && git commit', does: '"Squash and merge".', example: 'git merge --squash fix/readme-typo && git commit -m "docs: fix README typo (#10)"' },
        { command: 'git rebase main <branch> (then fast-forward)', does: '"Rebase and merge".', example: 'git rebase main feature/tags-ui && git switch main && git merge --ff-only feature/tags-ui' },
        { command: 'git revert -m 1 <merge>', does: '"Revert" on a merged PR.', example: 'git revert -m 1 --no-edit HEAD~1' },
        { command: 'git branch -f main origin/main', does: "Put a local main back on the server's main (not checked out).", example: 'git branch -f main origin/main', danger: true },
        { command: 'git rebase --onto origin/main <old-base> <branch>', does: 'Restack a PR after its base PR was squash-merged.', example: 'git rebase --onto origin/main feature/tags-model feature/tags-ui' },
        { command: 'git fetch origin pull/<n>/head:<branch>', does: 'Fetch any PR, even from a fork, into a local branch.', example: 'git fetch origin pull/11/head:pr-11' },
        { command: 'git tag -a <tag> -m "msg" && git push origin <tag>', does: 'Tag a release and publish the tag.', example: 'git tag -a v1.0 -m "Nova 1.0" && git push origin v1.0' },
        { command: 'git push origin --delete <branch>', does: 'Delete the branch on GitHub.', example: 'git push origin --delete fix/readme-typo' },
        { command: 'git branch -D <branch>', does: 'Delete a squash-merged branch locally (-d refuses).', example: 'git branch -D fix/readme-typo', danger: true },
        { command: 'gh pr create / checkout / review / merge', does: 'Pull requests from the terminal.', example: 'gh pr checkout 11' },
        { command: 'gh repo edit', does: 'Change repository settings from the terminal.', example: 'gh repo edit --enable-squash-merge --enable-merge-commit=false --delete-branch-on-merge' },
        { command: 'gh release create <tag>', does: 'Create a GitHub Release on a pushed tag.', example: 'gh release create v1.0 --generate-notes' },
        { command: 'gh run view --log-failed', does: 'Read why CI failed.', example: 'gh run view --log-failed' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'GitHub mistakes and the way out',
      items: [
        {
          mistake: 'git push prints "! [rejected] feature/markdown -> feature/markdown (fetch first)" after a reviewer used Commit suggestion.',
          fix: 'The server has a commit you lack. git pull --rebase, then git push. Never --force here.',
        },
        {
          mistake: 'Committed to main, and the push is rejected by branch protection (GH006).',
          fix: 'git switch -c fix/readme-typo, git push -u origin fix/readme-typo, open a PR, then git branch -f main origin/main.',
        },
        {
          mistake: '"error: the branch \'fix/readme-typo\' is not fully merged", though the PR was squash-merged.',
          fix: 'Squash wrote a new commit, so Git cannot see the merge. Confirm the PR is merged on GitHub, then git branch -D.',
        },
        {
          mistake: 'Closes #12 in the PR, merged, and the issue is still open.',
          fix: 'Closing keywords only work when the PR targets the default branch. Close it by hand or link it in the Development sidebar.',
        },
        {
          mistake: "Force-pushed a PR branch with --force and erased a teammate's commit.",
          fix: "Always use --force-with-lease. Recover the lost commit from the teammate's clone or the PR timeline, which still lists it.",
        },
        {
          mistake: 'Reverted a merged PR, fixed the branch, merged it again, and most of the feature is still missing.',
          fix: 'Git still sees the old commits as merged. Revert the revert commit first, then merge the fix.',
        },
        {
          mistake: 'Gave a CI script a classic token with full repo scope.',
          fix: 'Use a fine-grained token limited to one repository and the exact permissions, with an expiry, or a GitHub App.',
        },
        {
          mistake: 'Tag v1.0 exists locally but the release page cannot find it.',
          fix: 'git push does not send tags: git push origin v1.0.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-base-compare',
      question: 'You want feature/markdown merged into main. In the PR form, what goes where?',
      options: [
        { id: 'a', text: 'base: feature/markdown, compare: main' },
        { id: 'b', text: 'base: main, compare: feature/markdown' },
        { id: 'c', text: 'base: origin, compare: main' },
        { id: 'd', text: 'Either way works; GitHub detects the direction' },
      ],
      correct: 'b',
      explanation:
        'Base is where the changes go, compare is where they come from. Reversed, the PR would propose merging main into your feature branch.',
    },
    {
      id: 'q-push-rejected',
      question:
        'Samir pressed Commit suggestion on PR #7. You commit your test and git push prints "! [rejected] feature/markdown -> feature/markdown (fetch first)". What next?',
      options: [
        { id: 'a', text: 'git push --force, since it is your branch' },
        { id: 'b', text: 'git pull --rebase, then git push' },
        { id: 'c', text: 'Delete the branch on origin and push it again' },
        { id: 'd', text: 'Open a second PR with your test' },
      ],
      correct: 'b',
      explanation:
        "The suggestion is a real commit on origin's feature/markdown. Pulling with rebase puts your test on top of it, and the push then fast-forwards. A force push would delete Samir's commit.",
    },
    {
      id: 'q-squash-delete',
      question:
        "Lea squash-merged your typo PR and you deleted origin's branch. git branch -d fix/readme-typo prints \"error: the branch 'fix/readme-typo' is not fully merged\". Why?",
      options: [
        { id: 'a', text: 'The branch is still checked out on GitHub' },
        { id: 'b', text: "main holds a new squash commit, not your branch's commit, so Git sees it as unmerged" },
        { id: 'c', text: 'Branches with a / in the name need -D' },
        { id: 'd', text: 'Lea has not pushed the squash commit yet' },
      ],
      correct: 'b',
      explanation:
        'A squash merge copies the changes into one new commit. Your original commit is not an ancestor of main, so -d (which checks exactly that) refuses. After confirming the PR merged, -D is safe.',
    },
    {
      id: 'q-revert-pr',
      question: 'Merged PR #7 (merge commit 895386c) breaks the app, and Yanis already pushed version 1.2 on top. How do you undo PR #7?',
      options: [
        { id: 'a', text: 'git reset --hard 895386c^1 and git push --force' },
        { id: 'b', text: 'git revert -m 1 895386c and git push' },
        { id: 'c', text: 'git revert 895386c and git push' },
        { id: 'd', text: 'Delete the feature/markdown branch on GitHub' },
      ],
      correct: 'b',
      explanation:
        "-m 1 adds a commit that removes what the merge brought while keeping Yanis's 1.2, with a normal push. Without -m Git says the commit is a merge and stops, reset would erase Yanis's commit, and deleting the branch changes nothing in main.",
    },
    {
      id: 'q-secret-gist',
      question: 'To show Lea a config file, you paste it, real API key included, into a secret gist and send her the link. Who can read it?',
      options: [
        { id: 'a', text: 'Only you and Lea, because secret gists are private' },
        { id: 'b', text: 'Anyone who gets the URL: a secret gist is unlisted, not private' },
        { id: 'c', text: 'Only members of your organization' },
        { id: 'd', text: 'Nobody but you until Lea accepts an invitation' },
      ],
      correct: 'b',
      explanation:
        'Secret only keeps the gist out of search and off your profile. The URL is the only lock, and links travel through chats, logs and browser history. Treat the key as leaked and rotate it; share secrets through a password manager or Actions secrets instead.',
    },
    {
      id: 'q-auto-delete',
      question: 'Every merged agent PR leaves its branch on GitHub, and the team wants squash merges only. Where do you fix both, once, for every future PR?',
      options: [
        { id: 'a', text: 'In each PR, by ticking Delete branch and picking Squash before merging' },
        { id: 'b', text: 'In the repository settings (or gh repo edit): allow only squash, and turn on automatic deletion of head branches' },
        { id: 'c', text: 'In AGENTS.md, by asking agents to delete their branches' },
        { id: 'd', text: 'In a branch protection rule on main that requires linear history' },
      ],
      correct: 'b',
      explanation:
        'Allowed merge methods and "Automatically delete head branches" are repository settings, enforced for every merge by people, agents and gh pr merge. Linear history would block merge commits but still allow rebase merges, and an instruction file is only a request.',
    },
    {
      id: 'q-codeowners',
      question: 'CODEOWNERS contains "* @nova/core" then "docs/ @ines". Whose review is requested for a PR that only changes docs/guide.md?',
      options: [
        { id: 'a', text: '@nova/core only' },
        { id: 'b', text: '@ines only, because the last matching line wins' },
        { id: 'c', text: 'Both, because both lines match' },
        { id: 'd', text: 'Nobody: CODEOWNERS ignores folders' },
      ],
      correct: 'b',
      explanation:
        'For each file, the last pattern that matches decides the owners. docs/guide.md matches both lines, and docs/ comes last, so only @ines is requested.',
    },
    {
      id: 'q-least-privilege',
      question: 'A nightly script must read the contents of one private repository. Which credential follows least privilege?',
      options: [
        { id: 'a', text: 'Your classic token with the repo scope' },
        { id: 'b', text: 'A fine-grained token for that one repository with read-only contents and an expiry' },
        { id: 'c', text: 'Your GitHub password in an environment variable' },
        { id: 'd', text: "An organization owner's token" },
      ],
      correct: 'b',
      explanation:
        'A classic repo-scoped token can write to every repository you can access; a fine-grained token can be limited to one repository, one permission and a lifetime. A read-only deploy key or a GitHub App would also be reasonable.',
    },
  ],
  theoryOnly: [
    'repository visibility and templates',
    'repository settings (features, merge buttons, auto-delete head branches) via Settings, gh repo edit and gh api',
    'profile README (user repo named like the username, org .github/profile)',
    'forks vs clones',
    'licenses',
    'draft pull requests and PR templates',
    'closing keywords',
    'review outcomes (Comment, Approve, Request changes)',
    'squash and rebase merge options, allowed merge methods',
    'auto-merge and auto-deleting branches',
    'resolving conflicts in the web editor',
    'stacked PRs and stacking tools (Graphite, git-town, spr)',
    'the Revert button (practised as git revert -m 1)',
    'issues, labels, milestones, templates, sub-issues',
    'Projects, Discussions, wikis and notifications',
    'roles, organizations, teams, required 2FA and SAML SSO',
    'branch protection rules and rulesets (practised only as a rejected push)',
    'CODEOWNERS',
    'merge queue',
    'audit log and insights',
    'Dependabot',
    'secret scanning and push protection',
    'CodeQL code scanning (default setup, PR annotations)',
    'SECURITY.md',
    'deploy keys, GitHub Apps and fine-grained tokens',
    'GitHub Releases',
    'GitHub Packages (ghcr.io) and GitHub Pages',
    'gists (secret means unlisted), Codespaces, github.dev',
    'webhooks and signature checks',
    'search syntax',
    'Copilot coding agent',
    'gh CLI',
  ],
};
