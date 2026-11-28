/**
 * Lesson 3: Remotes and syncing. Missions: src/game/levels/level3.ts (push -u, fetch and inspect, pull --ff-only,
 * divergent pull, rejected push, --force-with-lease, prune and delete). Guide: docs/LESSON-GUIDE.md.
 * Example output comes from a real run (git 2.50) with a local bare repo as origin and a second clone as Lea;
 * only the origin path was replaced by the story's URL.
 */
import type { Lesson } from '../lesson-model';

export const lesson3: Lesson = {
  levelId: 'remotes',
  title: 'Remotes and syncing',
  summary:
    'You will understand that a remote is another full copy that only syncs when you ask, read ahead and behind correctly, and know what fetch, pull and push each move, including why a push gets rejected and how to force safely.',
  slides: [
    {
      kind: 'concept',
      id: 'remotes',
      title: 'A remote is a named copy',
      body:
        'A remote is a short name for the URL of another copy of the repository. When you clone, Git names the source origin. In the Nova repo, origin is https://git.nova.example/nova.git (in GitQuest, a folder on your Mac playing the part of GitHub).\n\nYou and Lea never talk directly. Each of you has a full copy, and work moves only when someone pushes to origin or fetches from it.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'you', label: 'Your Mac', detail: 'main, feature/offline, origin/main', row: 0 },
          { id: 'origin', label: 'origin', detail: 'git.nova.example/nova.git', row: 0 },
          { id: 'lea', label: "Lea's Mac", detail: 'her own clone', row: 0 },
        ],
        edges: [
          { from: 'you', to: 'origin', label: 'git push' },
          { from: 'origin', to: 'you', label: 'git fetch / pull' },
          { from: 'lea', to: 'origin', label: 'git push' },
          { from: 'origin', to: 'lea', label: 'git fetch / pull' },
        ],
        caption: 'Everything goes through origin, and only on request.',
      },
      remember: 'origin is just a name for a URL; nothing syncs until you fetch, pull or push.',
      examples: [
        {
          run: 'git remote -v',
          output: 'origin\thttps://git.nova.example/nova.git (fetch)\norigin\thttps://git.nova.example/nova.git (push)',
          note: 'One remote, named origin. Fetch and push can use different URLs, but usually they are the same.',
        },
        {
          run: 'git branch -a',
          output: '* main\n  remotes/origin/main',
          note: 'Your own main, plus remotes/origin/main: your copy of what origin had at the last contact.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'remote-tracking',
      title: 'Remote-tracking branches',
      body:
        'origin/main is a remote-tracking branch: a read-only bookmark in your repository that records where main was on origin the last time you talked to it. Only fetch, pull and push move it.\n\nIt is a memory, not a live view. If Samir pushed five minutes ago and you have not fetched since, origin/main still shows the old commit.\n\nYou never commit on origin/feature/offline. Switching to feature/offline when only the remote-tracking branch exists creates a local branch from it, already tracking it.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
          { id: 'B', message: 'docs: sync interval', parents: ['A'], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
          { id: 'C', message: 'docs: roadmap (Samir, not fetched)', parents: ['B'], lane: 'main', ghost: true },
        ],
        head: 'B',
        caption: 'Samir pushed C, but your origin/main will not know until you fetch.',
      },
      remember: 'origin/main = what the server had at your last fetch, not what it has now.',
      examples: [
        {
          run: 'git fetch',
          output: 'From https://git.nova.example/nova\n * [new branch]      feature/offline -> origin/feature/offline',
          note: 'On Lea\'s laptop, the evening you pushed feature/offline. Her repository learns the branch exists.',
        },
        {
          run: 'git branch -a',
          output: '* main\n  remotes/origin/HEAD -> origin/main\n  remotes/origin/feature/offline\n  remotes/origin/main',
          note: 'She has a bookmark for it, but no local feature/offline yet.',
        },
        {
          run: 'git switch feature/offline',
          output: "Switched to a new branch 'feature/offline'\nbranch 'feature/offline' set up to track 'origin/feature/offline'.",
          note: 'Git creates her local branch from origin/feature/offline and sets it as the upstream, so she can review and push back.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'upstream',
      title: 'Upstream: which remote branch is yours',
      body:
        'A local branch can have an upstream: the remote-tracking branch it syncs with. With an upstream, a plain `git pull` and `git push` know where to go, and `git status` can compare you with it.\n\nA new branch has none, so its first plain push fails. Push it once with -u and Git records the upstream. `git config --global push.autoSetupRemote true` makes a plain push do that for new branches. In commands, @{u} means "my upstream": `git log @{u}..` lists what you would push.',
      remember: 'First push of a branch: git push -u origin feature/offline.',
      examples: [
        {
          run: 'git push',
          output:
            "fatal: The current branch feature/offline has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin feature/offline\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.",
          note: 'feature/offline exists only on your Mac, and Git will not guess where it should go.',
        },
        {
          run: 'git push -u origin feature/offline',
          output:
            "To https://git.nova.example/nova.git\n * [new branch]      feature/offline -> feature/offline\nbranch 'feature/offline' set up to track 'origin/feature/offline'.",
          note: 'One command does both jobs: "[new branch]" means it is on origin now, and the last line records the upstream.',
        },
        {
          run: 'git branch -vv',
          output: '* feature/offline 8959f7f [origin/feature/offline] feat: offline queue\n  main            67cd1d0 [origin/main] Initial commit',
          note: 'The brackets show each branch\'s upstream. No "ahead" or "behind": both match what you last saw on origin.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'ahead-behind',
      title: 'Ahead, behind, diverged',
      body:
        'git status compares your branch with its upstream. Ahead: you have commits origin/main lacks (push them). Behind: origin/main has commits you lack (pull them). Diverged: both sides moved.\n\nThe comparison is against your local origin/main, so it is only as fresh as your last fetch. git status never contacts the server. Fetch first, then believe what it says.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'docs: roadmap', parents: [], lane: 'main' },
          { id: 'I', message: 'docs: ideas (Ines)', parents: ['A'], lane: 'origin', refs: ['origin/main'] },
          { id: 'S', message: 'feat: sync v2 (you)', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'S',
        caption: 'Ahead 1 (S), behind 1 (I): main and origin/main have diverged.',
      },
      remember: 'main..origin/main = coming in; origin/main..main = going out. Fetch first.',
      examples: [
        {
          run: 'git status',
          output: "On branch main\nYour branch is ahead of 'origin/main' by 1 commit.\n  (use \"git push\" to publish your local commits)\n\nnothing to commit, working tree clean",
          note: 'You committed sync v2. Ines has already pushed her ideas list, but your origin/main does not know yet, so status only sees your side.',
        },
        {
          run: 'git fetch',
          output: 'From https://git.nova.example/nova\n   a9cbb80..2051a51  main       -> origin/main',
          note: 'origin/main moves to Ines\'s commit 2051a51. Your main is untouched.',
        },
        {
          run: 'git status',
          output:
            "On branch main\nYour branch and 'origin/main' have diverged,\nand have 1 and 1 different commits each, respectively.\n  (use \"git pull\" if you want to integrate the remote branch with yours)\n\nnothing to commit, working tree clean",
          note: 'Same repository, new knowledge: "1 and 1" means one commit only you have, one only the server has.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'fetch',
      title: 'Fetch: download, change nothing',
      body:
        '`git fetch` downloads the commits you do not have and moves your remote-tracking branches (origin/main, origin/feature/offline). It never touches your own branches, your index or your files, so it is always safe: fetch whenever you want to know the truth.\n\nAfter fetching you decide what to do: read the new commits, then merge or rebase them into your branch.',
      diagram: {
        kind: 'before-after',
        command: 'git fetch',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
          ],
          head: 'A',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['HEAD → main'] },
            { id: 'B', message: 'docs: sync interval (Lea)', parents: ['A'], lane: 'origin', refs: ['origin/main'] },
          ],
          head: 'A',
        },
        caption: 'Only origin/main moved. Your main is behind 1 and untouched.',
      },
      remember: 'Fetch is always safe: it only updates origin/*.',
      examples: [
        {
          run: 'git status',
          output: "On branch main\nYour branch is up to date with 'origin/main'.\n\nnothing to commit, working tree clean",
          note: 'Lea says she pushed to main, yet status says "up to date". It is comparing with old news.',
        },
        {
          run: 'git fetch',
          output: 'From https://git.nova.example/nova\n   67cd1d0..d614d36  main       -> origin/main',
          note: 'origin/main moved from 67cd1d0 to d614d36. Read the arrow: the server\'s main lands in your origin/main, not in your main.',
        },
        {
          run: 'git status',
          output:
            "On branch main\nYour branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.\n  (use \"git pull\" to update your local branch)\n\nnothing to commit, working tree clean",
          note: 'Now status tells the truth: behind by 1, and no local commits in the way.',
        },
        {
          run: 'git log --oneline main..origin/main',
          output: 'd614d36 docs: sync interval',
          note: 'main..origin/main = commits on origin/main that main lacks. This is exactly what a pull would bring in.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'pull',
      title: 'Pull = fetch + integrate',
      body:
        '`git pull` runs git fetch, then integrates your upstream (origin/main) into your current branch. By default that integration is a merge.\n\nIf you have no local commits, the merge is a fast-forward: main simply moves to origin/main and no commit is created. `git pull --ff-only` insists on that and refuses anything else, which makes it the safe way to catch up.',
      diagram: {
        kind: 'before-after',
        command: 'git pull --ff-only',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['HEAD → main'] },
            { id: 'B', message: 'docs: sync interval (fetched)', parents: ['A'], lane: 'origin', refs: ['origin/main'] },
            { id: 'C', message: 'docs: roadmap (on the server)', parents: ['B'], lane: 'origin', ghost: true },
          ],
          head: 'A',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'B', message: 'docs: sync interval', parents: ['A'], lane: 'main' },
            { id: 'C', message: 'docs: roadmap', parents: ['B'], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
          ],
          head: 'C',
        },
        caption: 'Fetch brings C and moves origin/main; the fast-forward moves main.',
      },
      remember: 'git pull --ff-only: catch up, never create a surprise merge.',
      examples: [
        {
          run: 'git pull --ff-only',
          output:
            'From https://git.nova.example/nova\n   d614d36..a9cbb80  main       -> origin/main\nUpdating 67cd1d0..a9cbb80\nFast-forward\n notes.md   | 1 +\n roadmap.md | 1 +\n 2 files changed, 2 insertions(+)\n create mode 100644 roadmap.md',
          note: 'Two parts: the "From" lines are the fetch (Samir\'s roadmap arrives), "Fast-forward" is main moving to a9cbb80. Lea\'s commit and Samir\'s both came in.',
        },
        {
          run: 'git log --oneline -3',
          output: 'a9cbb80 docs: roadmap\nd614d36 docs: sync interval\n67cd1d0 Initial commit',
          note: 'A straight line, no merge commit: main now matches origin/main exactly.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'divergent',
      title: 'Divergent branches: choose merge or rebase',
      body:
        'When both main and origin/main have new commits, a fast-forward is impossible. A plain git pull without a configured preference stops here and asks you to choose.\n\nRebase replays your local commits on top of origin/main: a straight line of history, and your commits get new hashes (fine, since they were never pushed). Merge creates a merge commit joining the two lines. Both keep everyone\'s work.\n\nRecord your default once with `git config --global pull.rebase true` (rebase) or `false` (merge). Many teams prefer rebase for local, unpushed work.',
      diagram: {
        kind: 'before-after',
        command: 'git pull --rebase',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'docs: roadmap', parents: [], lane: 'main' },
            { id: 'I', message: 'docs: ideas (Ines)', parents: ['A'], lane: 'origin', refs: ['origin/main'] },
            { id: 'S', message: 'feat: sync v2', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'S',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'docs: roadmap', parents: [], lane: 'main' },
            { id: 'I', message: 'docs: ideas (Ines)', parents: ['A'], lane: 'main', refs: ['origin/main'] },
            { id: 'S', message: 'feat: sync v2 (old copy)', parents: ['A'], lane: 'old', ghost: true },
            { id: "S'", message: 'feat: sync v2', parents: ['I'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: "S'",
        },
        caption: "Your commit is replayed on top of Ines's as S' (new hash). Now you are ahead 1, ready to push.",
      },
      remember: 'Divergent? Pick --rebase or --no-rebase, or set pull.rebase once.',
      examples: [
        {
          run: 'git pull',
          output:
            'hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint:\nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\n...\nfatal: Need to specify how to reconcile divergent branches.',
          note: 'Nothing changed: Git fetched, saw "1 and 1 different commits", and refuses to guess.',
        },
        {
          run: 'git pull --rebase',
          output: 'Successfully rebased and updated refs/heads/main.',
          note: 'Your sync v2 commit was replayed on top of Ines\'s ideas commit.',
        },
        {
          run: 'git log --oneline --graph -4',
          output: '* e25bef4 feat: sync v2\n* 2051a51 docs: ideas\n* a9cbb80 docs: roadmap\n* d614d36 docs: sync interval',
          note: 'A straight line with your commit last. It has a new hash, e25bef4, because its parent changed.',
        },
        {
          run: 'git push',
          output: 'To https://git.nova.example/nova.git\n   2051a51..e25bef4  main -> main',
          note: 'The server\'s main moves forward from Ines\'s commit to yours: a fast-forward, so it is accepted.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'push',
      title: 'Push, and why it gets rejected',
      body:
        '`git push` uploads your commits and asks origin to move its branch to your tip. The server accepts only a fast-forward: its current tip must already be in your history. Otherwise accepting would delete commits it has and you do not.\n\n"(fetch first)" means the server has commits you have never downloaded; "(non-fast-forward)" means you fetched them but have not integrated them. The cure is the same: pull (rebase or merge), then push again.\n\nTags are not sent by a plain git push. Push them by name, or all at once with --tags.',
      remember: 'Rejected push: pull, then push. Never --force on a shared branch.',
      examples: [
        {
          run: 'git push',
          output:
            "To https://git.nova.example/nova.git\n ! [rejected]        main -> main (fetch first)\nerror: failed to push some refs to 'https://git.nova.example/nova.git'\nhint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again.",
          note: 'Yanis pushed the team list a minute before your sync v3. Nothing was sent; your work is safe on your Mac.',
        },
        {
          run: 'git pull --rebase',
          output: 'Successfully rebased and updated refs/heads/main.',
          note: 'Fetches Yanis\'s commit and replays sync v3 on top of it.',
        },
        {
          run: 'git push',
          output: 'To https://git.nova.example/nova.git\n   6cf5949..620da03  main -> main',
          note: 'Accepted: 6cf5949 (Yanis) is now in your history, so moving to 620da03 is a fast-forward for the server.',
        },
        {
          run: 'git push origin v1.0',
          output: 'To https://git.nova.example/nova.git\n * [new tag]         v1.0 -> v1.0',
          note: 'After git tag v1.0, a plain git push said "Everything up-to-date" and sent no tag. Naming it sends it.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'force',
      title: '--force-with-lease vs --force',
      body:
        'Amending or rebasing a commit you already pushed gives it a new hash. The server\'s tip is no longer in your history, so a normal push is rejected and you need a force push: "replace your branch with mine".\n\n`git push --force` does that unconditionally. If Lea pushed to the branch in the meantime, her commit vanishes from the server without a word. `--force-with-lease` first checks that the server still points where your origin/feature/offline says, and refuses with "(stale info)" if someone pushed since your last fetch.\n\nThe lease is your last fetch, so do not just fetch and force again: look at what arrived, put it on top of your work, then push with the lease. Only force branches that are yours; never main.',
      diagram: {
        kind: 'before-after',
        command: 'git push --force   (what you want to avoid)',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'Q', message: 'feat: offline queue (old)', parents: ['A'], lane: 'origin' },
            { id: 'D', message: 'docs: offline mode (Lea)', parents: ['Q'], lane: 'origin', refs: ['server: feature/offline'] },
            { id: "Q'", message: 'feat: offline queue with test', parents: ['A'], lane: 'mine', refs: ['HEAD → feature/offline'] },
          ],
          head: "Q'",
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'Q', message: 'feat: offline queue (old)', parents: ['A'], lane: 'origin', ghost: true },
            { id: 'D', message: 'docs: offline mode (Lea, lost)', parents: ['Q'], lane: 'origin', ghost: true },
            { id: "Q'", message: 'feat: offline queue with test', parents: ['A'], lane: 'mine', refs: ['HEAD → feature/offline', 'server: feature/offline'] },
          ],
          head: "Q'",
        },
        caption: '--force-with-lease would have refused here, because D was never fetched.',
      },
      remember: 'Rewrite only your own branches, and force with --force-with-lease.',
      examples: [
        {
          run: 'git push --force-with-lease',
          output:
            "To https://git.nova.example/nova.git\n ! [rejected]        feature/offline -> feature/offline (stale info)\nerror: failed to push some refs to 'https://git.nova.example/nova.git'",
          note: 'You amended the commit, so a force is needed. The lease saw that the server moved since your last fetch and protected whatever is there.',
        },
        {
          run: 'git fetch',
          output: 'From https://git.nova.example/nova\n   8959f7f..b9be297  feature/offline -> origin/feature/offline',
          note: 'There it is: b9be297. git log feature/offline..origin/feature/offline shows it is Lea\'s "docs: offline mode", on top of your old commit.',
        },
        {
          run: 'git cherry-pick origin/feature/offline',
          output:
            '[feature/offline 9b5c02f] docs: offline mode\n Author: Lea <lea@nova.dev>\n Date: Wed Nov 25 14:31:27 2026 +0530\n 1 file changed, 1 insertion(+)\n create mode 100644 offline.md',
          note: 'Copies Lea\'s commit on top of your amended one. She stays the author.',
        },
        {
          run: 'git push --force-with-lease',
          output: 'To https://git.nova.example/nova.git\n + b9be297...9b5c02f feature/offline -> feature/offline (forced update)',
          note: 'The + and "(forced update)" mark a rewrite. The server was still at b9be297, as last fetched, so the lease allowed it, and offline.md survives.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'cleanup',
      title: 'Pruning and deleting remote branches',
      body:
        'When a branch is deleted on the server, say after its pull request was merged, your origin/spike/search stays on your Mac forever: a plain fetch never deletes anything. Fetch with --prune to drop those stale bookmarks, or set `git config --global fetch.prune true` once.\n\nDeleting a branch on the server is a push of a deletion. Your local label is separate: deleting one never deletes the other.',
      remember: 'fetch --prune cleans your view; push --delete cleans the server.',
      examples: [
        {
          run: 'git switch main',
          output: "Switched to branch 'main'\nYour branch is up to date with 'origin/main'.",
          note: 'You cannot delete the branch you are on, so leave feature/offline first.',
        },
        {
          run: 'git fetch --prune',
          output:
            'From https://git.nova.example/nova\n - [deleted]         (none)     -> origin/spike/search\n   620da03..0293d21  main       -> origin/main',
          note: 'Samir deleted spike/search on the server, so your bookmark goes too. main moved because Lea merged feature/offline there.',
        },
        {
          run: 'git branch -d feature/offline',
          output:
            "warning: deleting branch 'feature/offline' that has been merged to\n         'refs/remotes/origin/feature/offline', but not yet merged to HEAD\nDeleted branch feature/offline (was 9b5c02f).",
          note: 'Allowed, because every commit is on origin/feature/offline. The warning only says your local main has not pulled Lea\'s merge yet.',
        },
        {
          run: 'git push origin --delete feature/offline',
          output: 'To https://git.nova.example/nova.git\n - [deleted]         feature/offline',
          note: 'Now the branch is gone from the server too, and your origin/feature/offline with it.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'fork',
      title: 'Keeping a fork in sync',
      body:
        'A fork is your own server-side copy of someone else\'s repository. You push to your fork (origin) and open pull requests to the original (upstream). The original keeps moving, and your fork does not follow by itself.\n\nAdd the original once as a second remote. To catch up, fast-forward your main from upstream and push that to your fork. Keep your own work on branches, so main can always fast-forward. GitHub\'s "Sync fork" button does the server half for you; you still pull it to your Mac.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'up', label: 'upstream', detail: 'nova/notes (original)', row: 0 },
          { id: 'mac', label: 'Your Mac', detail: 'main', row: 1 },
          { id: 'fork', label: 'origin', detail: 'alex-martin/notes (your fork)', row: 0 },
        ],
        edges: [
          { from: 'up', to: 'mac', label: 'git pull --ff-only upstream main' },
          { from: 'mac', to: 'fork', label: 'git push origin main' },
          { from: 'fork', to: 'up', label: 'pull request' },
        ],
      },
      remember: 'Fetch upstream, fast-forward main, push to origin.',
      examples: [
        {
          run: 'git remote add upstream https://github.com/nova/notes.git',
          note: 'Done once per clone. Prints nothing; git remote -v now lists origin and upstream.',
        },
        {
          run: 'git fetch upstream',
          output: 'From https://github.com/nova/notes\n * [new branch]      main       -> upstream/main',
          note: 'A second set of bookmarks appears: upstream/main, next to origin/main.',
        },
        {
          run: 'git pull --ff-only upstream main',
          output:
            'From https://github.com/nova/notes\n * branch            main       -> FETCH_HEAD\nUpdating 0293d21..2477ae5\nFast-forward\n notes.md | 1 +\n 1 file changed, 1 insertion(+)',
          note: 'Your main catches up with the original project. --ff-only guarantees no surprise merge.',
        },
        {
          run: 'git push origin main',
          output: 'To https://github.com/alex-martin/notes.git\n   0293d21..2477ae5  main -> main',
          note: 'Your fork now matches the original too.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'auth',
      title: 'When the server says no: authentication',
      body:
        'SSH remotes (git@github.com:...) failing with "Permission denied (publickey)" mean the server did not accept any key you offered. `ssh -T git@github.com` tests the key alone and should greet you by username. If not, check the key exists (`ls ~/.ssh`), is loaded (`ssh-add -l`), and that the .pub file is added to your account.\n\nHTTPS remotes failing with "Authentication failed" usually mean a wrong, expired or revoked token, often an old one still stored in the Keychain. "Repository not found" on a private repo often means the token cannot see it. Prefer fine-grained tokens (chosen repositories and permissions) over classic ones (broad scopes), and give every token an expiry.\n\nTwo GitHub accounts on one Mac? Give each its own SSH key and a host alias in ~/.ssh/config, then use the alias in the work remotes\' URLs.',
      diagram: {
        kind: 'code',
        title: '~/.ssh/config: two accounts',
        text: 'Host github.com\n    IdentityFile ~/.ssh/id_ed25519          # personal\n\nHost github-nova\n    HostName github.com\n    IdentityFile ~/.ssh/id_ed25519_nova     # work\n    IdentitiesOnly yes',
      },
      remember: 'publickey: test with ssh -T. Authentication failed: fix the token in the Keychain.',
      examples: [
        {
          run: 'git remote -v',
          output: 'origin\thttps://git.nova.example/nova.git (fetch)\norigin\thttps://git.nova.example/nova.git (push)',
          note: 'The URL tells you which kind of login applies: https:// uses a token, git@host: uses an SSH key.',
        },
        {
          run: 'git remote set-url origin git@github-nova:nova/notes.git',
          note: 'Switches origin to SSH through the github-nova alias, so your work key is used. Prints nothing; history and branches are untouched.',
        },
        {
          run: 'git remote -v',
          output: 'origin\tgit@github-nova:nova/notes.git (fetch)\norigin\tgit@github-nova:nova/notes.git (push)',
          note: 'Next, ssh -T git@github-nova should greet your work account by name before you try to push.',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Remote commands',
      rows: [
        { command: 'git remote -v', does: 'Lists remotes and their URLs.', example: 'git remote -v' },
        { command: 'git remote add | set-url | rename | remove', does: 'Adds a remote, changes its URL, renames or removes it.', example: 'git remote add upstream https://github.com/nova/notes.git' },
        { command: 'git fetch (--all, --prune)', does: 'Downloads commits and updates origin/*; never touches your branches.', example: 'git fetch --prune' },
        { command: 'git status / git branch -vv', does: 'Ahead and behind compared with the upstream (as of your last fetch).', example: 'git branch -vv' },
        { command: 'git log main..origin/main', does: 'Commits on the server that you do not have yet.', example: 'git log --oneline main..origin/main' },
        { command: 'git diff main origin/main', does: 'Content difference between your main and the server\'s, as last fetched.', example: 'git diff main origin/main' },
        { command: 'git pull --ff-only', does: 'Fetch, then fast-forward only; refuses if you have local commits.', example: 'git pull --ff-only' },
        { command: 'git pull --rebase / --no-rebase', does: 'Fetch, then replay your commits on top / create a merge commit.', example: 'git pull --rebase' },
        { command: 'git config --global pull.rebase true', does: 'Makes plain git pull rebase instead of asking.', example: 'git config --global pull.rebase true' },
        { command: 'git push -u origin <branch>', does: 'First push of a branch; sets its upstream.', example: 'git push -u origin feature/offline' },
        { command: 'git push', does: 'Sends commits; rejected unless it fast-forwards the server branch.', example: 'git push' },
        { command: 'git push --force-with-lease', does: 'Overwrites the server branch only if it is where you last saw it.', example: 'git push --force-with-lease', danger: true },
        { command: 'git push --force', does: 'Overwrites the server branch unconditionally, deleting others\' commits.', example: 'git push --force origin feature/offline', danger: true },
        { command: 'git push origin --delete <branch>', does: 'Deletes a branch on the server.', example: 'git push origin --delete feature/offline', danger: true },
        { command: 'git push origin v1.0 / --tags', does: 'Pushes one tag / all tags (git push alone sends none).', example: 'git push origin v1.0' },
        { command: 'ssh -T git@github.com', does: 'Tests SSH authentication without Git.', example: 'ssh -T git@github-nova' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Syncing pitfalls',
      items: [
        {
          mistake: 'git status said "up to date", yet a teammate pushed an hour ago.',
          fix: 'Status compares with origin/main as of your last fetch. git fetch first, then read status.',
        },
        {
          mistake: 'Push rejected, so you ran git push --force.',
          fix: 'That deleted the commits you did not have. If it was a shared branch, tell the team now; the lost commits are still in their clones. Next time: git pull --rebase, then git push.',
        },
        {
          mistake: 'git pull stops with "Need to specify how to reconcile divergent branches".',
          fix: 'Choose: git pull --rebase or git pull --no-rebase, and set pull.rebase in your global config so it stops asking.',
        },
        {
          mistake: 'Your branch list is full of origin/... branches that no longer exist on the server.',
          fix: 'git fetch --prune, and git config --global fetch.prune true.',
        },
        {
          mistake: '"The current branch feature/offline has no upstream branch" on git push.',
          fix: 'git push -u origin feature/offline once (or set push.autoSetupRemote true).',
        },
        {
          mistake: 'You rebased a branch others already pulled, and force-pushed it.',
          fix: 'Their copies now diverge from yours. Only rewrite branches nobody else builds on; on shared branches, add new commits or use git revert.',
        },
        {
          mistake: 'Permission denied (publickey).',
          fix: 'ssh -T git@github.com to test; ssh-add your key; add the .pub to your account; or switch the remote to HTTPS with git remote set-url.',
        },
        {
          mistake: 'You want your main to match the server exactly and throw away local junk.',
          fix: 'git fetch, then git reset --hard origin/main. This deletes your unpushed commits and changes on that branch: make a backup branch first.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-fetch-moves',
      question: 'git fetch prints "67cd1d0..d614d36  main -> origin/main". What changed in your repository?',
      options: [
        { id: 'a', text: 'main and origin/main both moved to d614d36.' },
        { id: 'b', text: 'Only origin/main moved to d614d36; main and your files are untouched.' },
        { id: 'c', text: 'Your files were updated, but main did not move.' },
        { id: 'd', text: 'Nothing yet: the commits arrive at your next git status.' },
      ],
      correct: 'b',
      explanation:
        'Read the arrow: the server\'s main was copied into your origin/main. Fetch moves remote-tracking branches only. Integrating them into main is a separate step: merge, rebase or pull.',
    },
    {
      id: 'q-stale-status',
      question: 'git status says "Your branch is up to date with \'origin/main\'". Samir pushed ten minutes ago and you have not fetched since. Is your main up to date with the server?',
      options: [
        { id: 'a', text: 'Yes: git status asks the server every time.' },
        { id: 'b', text: 'Not necessarily: status compares with your local origin/main, which is from your last fetch.' },
        { id: 'c', text: 'No: status would have said "behind" automatically.' },
      ],
      correct: 'b',
      explanation:
        'git status never contacts the server. It compares main with origin/main as recorded at your last fetch. Fetch first, then status tells the truth.',
    },
    {
      id: 'q-rejected',
      question: 'Your push is rejected with "! [rejected] main -> main (fetch first)". Why, and what do you do?',
      options: [
        { id: 'a', text: 'Your token expired: log in again.' },
        { id: 'b', text: 'The server has commits you do not have; pull (rebase or merge), then push.' },
        { id: 'c', text: 'main is protected: push with --force.' },
        { id: 'd', text: 'You have uncommitted changes: commit them first.' },
      ],
      correct: 'b',
      explanation:
        'A push must fast-forward the server branch. Someone pushed first, so your main does not contain the server tip. Integrate their commits, then push. An auth problem would say "Authentication failed" or "Permission denied" instead.',
    },
    {
      id: 'q-diverged',
      question: 'Your main and origin/main look like this. What does git pull --ff-only do?',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'docs: roadmap', parents: [], lane: 'main' },
          { id: 'I', message: 'docs: ideas (Ines)', parents: ['A'], lane: 'origin', refs: ['origin/main'] },
          { id: 'S', message: 'feat: sync v2', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'S',
      },
      options: [
        { id: 'a', text: 'Moves main to I and drops S.' },
        { id: 'b', text: 'Fetches, then refuses with "Not possible to fast-forward": main is unchanged.' },
        { id: 'c', text: 'Replays S on top of I.' },
        { id: 'd', text: 'Creates a merge commit joining S and I.' },
      ],
      correct: 'b',
      explanation:
        'Both sides have a commit the other lacks, so a fast-forward is impossible and --ff-only stops without changing main. git pull --rebase would give the straight line A-I-S\', and --no-rebase a merge commit.',
    },
    {
      id: 'q-lease',
      question: 'You amended a pushed commit on feature/offline. Unknown to you, Lea pushed a commit to that branch since your last fetch. What does git push --force-with-lease do?',
      options: [
        { id: 'a', text: 'Overwrites the branch and Lea\'s commit is lost.' },
        { id: 'b', text: 'Refuses with "(stale info)", because the server is not where your origin/feature/offline says.' },
        { id: 'c', text: 'Merges Lea\'s commit automatically and pushes.' },
        { id: 'd', text: 'Pushes your commit next to Lea\'s on a new branch.' },
      ],
      correct: 'b',
      explanation:
        'The lease is "the server still points where I last saw it". Lea moved it, so the push is refused. Fetch, look at her commit, put it on top of yours, then push with the lease again.',
    },
    {
      id: 'q-prune',
      question: 'Samir deleted spike/search on the server yesterday. You run a plain git fetch. What happens to your origin/spike/search?',
      options: [
        { id: 'a', text: 'It is deleted automatically.' },
        { id: 'b', text: 'It stays, unless you fetch with --prune or have fetch.prune set.' },
        { id: 'c', text: 'It turns into a local branch.' },
        { id: 'd', text: 'git fetch fails until you delete it.' },
      ],
      correct: 'b',
      explanation:
        'A plain fetch only adds and updates. With --prune, the output shows " - [deleted] (none) -> origin/spike/search" and the bookmark is gone.',
    },
    {
      id: 'q-upstream',
      question: 'You created feature/offline locally and committed. Which command publishes it so that later a plain git pull on it works?',
      options: [
        { id: 'a', text: 'git push' },
        { id: 'b', text: 'git push -u origin feature/offline' },
        { id: 'c', text: 'git fetch origin feature/offline' },
        { id: 'd', text: 'git remote add feature/offline origin' },
      ],
      correct: 'b',
      explanation:
        'A new branch has no upstream, so a plain git push fails with "has no upstream branch" (unless push.autoSetupRemote is set). -u pushes and records origin/feature/offline as the upstream that pull and status use.',
    },
    {
      id: 'q-auth',
      question: 'git push to git@github.com:nova/notes.git prints "Permission denied (publickey)". What is the most useful first step?',
      options: [
        { id: 'a', text: 'git pull --rebase' },
        { id: 'b', text: 'ssh -T git@github.com' },
        { id: 'c', text: 'git config user.email with your GitHub email' },
        { id: 'd', text: 'git push --force' },
      ],
      correct: 'b',
      explanation:
        'This is an SSH authentication failure, not a history problem. ssh -T tests the key alone and tells you which account (if any) GitHub recognised. user.email only labels commits and is never used to log in.',
    },
  ],
  theoryOnly: [
    'remote add / set-url / rename / remove, and the upstream remote',
    'git fetch --all and remote update',
    'pull.rebase and pull.ff configuration',
    'git diff against origin/main',
    'Plain git push --force',
    'Pushing tags',
    'Syncing a fork',
    'Permission denied (publickey) and ssh -T',
    'HTTPS authentication failures and tokens',
    'Fine-grained vs classic personal access tokens',
    'Multiple accounts on one machine',
  ],
};
