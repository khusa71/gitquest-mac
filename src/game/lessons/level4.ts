import type { Lesson } from '../lesson-model';

/** Level 4 lesson: undo and recovery. Missions: src/game/levels/level4.ts. */
export const lesson4: Lesson = {
  levelId: 'undo',
  title: 'Undo and recovery',
  summary:
    'You will know which mistakes Git can undo and which it cannot, and pick the right tool for each: restore, stash, amend, reset, revert or the reflog.',
  slides: [
    {
      kind: 'concept',
      id: 'what-can-be-recovered',
      title: 'What Git can and cannot bring back',
      body:
        'Undoing in Git comes down to one question: did Git ever store this version? An edit that only lives in your editor is just bytes on disk. Once something overwrites it, no Git command can bring it back.\n\n' +
        'Staged content is safer: `git add` wrote a copy into `.git/objects`. Committed work is the safest of all: commands that seem to delete commits only move labels, and the reflog remembers where those labels were for weeks.\n\n' +
        'Once work is pushed and others have pulled it, the question changes. You can still undo it, but you must not rewrite history other people already have.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'disk', label: 'Edits on disk', detail: 'never added: gone once overwritten', row: 0 },
          { id: 'index', label: 'Staged', detail: 'a copy exists in .git/objects', row: 0 },
          { id: 'commit', label: 'Committed', detail: 'the reflog remembers it for weeks', row: 0 },
          { id: 'pushed', label: 'Pushed and pulled', detail: 'others have it: revert, do not rewrite', row: 0 },
        ],
        edges: [
          { from: 'disk', to: 'index', label: 'git add' },
          { from: 'index', to: 'commit', label: 'git commit' },
          { from: 'commit', to: 'pushed', label: 'git push' },
        ],
        caption: 'The further right your work is, the easier it is to recover, and the more careful you must be about rewriting it.',
      },
      remember: 'Commit early and Git can almost always save you; never-added edits have no safety net.',
      examples: [
        {
          run: 'git status --short',
          output: ' M editor.ts\n M sync.ts',
          note: 'Nova Bot edited two files overnight. The M in the right-hand column means "changed on disk, not staged": Git holds no copy of either edit.',
        },
        {
          run: 'git diff sync.ts',
          output:
            'diff --git a/sync.ts b/sync.ts\nindex d8a3876..aa8e7c6 100644\n--- a/sync.ts\n+++ b/sync.ts\n@@ -1 +1 @@\n-Sync v1: local only.\n+Sync BOT rewrite: every call blocks the UI.',
          note: 'The minus line is the version Git has stored. The plus line exists only in your folder, so discarding it is final. Always read the diff before you throw anything away.',
        },
        {
          run: 'git reflog -3',
          output:
            'df8753e HEAD@{0}: commit (amend): feat: dark theme\nf4bcb17 HEAD@{1}: commit: feat: dakr theme\n36da67b HEAD@{2}: commit (initial): Initial commit',
          note: 'Later in the level, after an amend: the replaced commit f4bcb17 is still listed. Anything that was committed leaves a trail like this.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'restore',
      title: 'restore: copy a version back into place',
      body:
        '`git restore` copies a file from one area into another. Plain `git restore sync.ts` copies the index version onto disk, which throws your unstaged edits away for good. Name exact files: `git restore .` wipes every unstaged change in the folder.\n\n' +
        '`git restore --staged` copies the HEAD version into the index. It undoes a `git add` and leaves the file on disk untouched, so nothing is lost. `--source=HEAD~2` takes a file from any older commit instead.\n\n' +
        '`git clean` handles the other kind of mess: untracked files. They were never in Git, so deleting them is final; always look with `-n` before you use `-f`.',
      diagram: {
        kind: 'before-after',
        command: 'git restore --staged search.ts',
        before: {
          kind: 'areas',
          files: [
            { path: 'editor.ts', disk: 'v2 dark', index: 'v2 dark', head: 'v1 light' },
            { path: 'search.ts', disk: 'WIP regex', index: 'WIP regex', head: 'v1 exact' },
          ],
        },
        after: {
          kind: 'areas',
          files: [
            { path: 'editor.ts', disk: 'v2 dark', index: 'v2 dark', head: 'v1 light' },
            { path: 'search.ts', disk: 'WIP regex', index: 'v1 exact', head: 'v1 exact' },
          ],
        },
        caption: 'Only the index changed: the half-done regex is still on disk, just no longer part of the next commit.',
      },
      remember: 'restore = copy back. Plain: index to disk (destructive). --staged: HEAD to index (safe).',
      examples: [
        {
          run: 'git restore sync.ts && git status --short',
          output: ' M editor.ts',
          note: 'sync.ts is back to "Sync v1: local only." and the bot rewrite is gone for good. The editor.ts improvement was not named, so it stays.',
        },
        {
          run: 'git add . && git status --short',
          output: 'A  debug.log\nM  editor.ts\nM  search.ts',
          note: 'Letters in the left-hand column are staged. git add . swept the debug log and the half-done search into the next commit along with editor.ts.',
        },
        {
          run: 'git restore --staged search.ts debug.log && git status --short',
          output: 'M  editor.ts\n M search.ts\n?? debug.log',
          note: 'search.ts moved to the right-hand column (changed, not staged) and debug.log is untracked again. Both files are untouched on disk.',
        },
        {
          run: 'git clean -n',
          output: 'Would remove debug.log',
          note: 'A dry run: it lists the untracked files git clean -f would delete, and deletes nothing.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'stash',
      title: 'The stash: a shelf for unfinished work',
      body:
        'Git refuses to switch branches when your uncommitted changes would be overwritten. The stash solves that: it saves your changes (staged and unstaged) as a special commit on a stack, then resets your files to HEAD.\n\n' +
        'New, untracked files are not saved unless you add `-u`. Give each entry a name with `-m` so you can tell them apart in the list.\n\n' +
        '`git stash pop` re-applies the newest entry and drops it; `git stash apply` re-applies it and keeps it. If pop hits a conflict, the entry is kept so nothing is lost.',
      remember: 'stash push -u to park, stash pop to resume; untracked files need -u.',
      examples: [
        {
          run: 'git switch release',
          output:
            'error: Your local changes to the following files would be overwritten by checkout:\n\teditor.ts\nPlease commit your changes or stash them before you switch branches.\nerror: The following untracked working tree files would be overwritten by checkout:\n\tCHANGELOG.md\nPlease move or remove them before you switch branches.\nAborting',
          note: 'Your half-done auto theme (editor.ts) and your new CHANGELOG.md would be overwritten by release\'s versions, so Git stops.',
        },
        {
          run: 'git stash push -u -m "wip: auto theme"',
          output: 'Saved working directory and index state On main: wip: auto theme',
          note: 'Both changes are on the shelf and the folder is clean. Without -u, CHANGELOG.md would have stayed behind.',
        },
        {
          run: 'git stash list',
          output: 'stash@{0}: On main: wip: auto theme',
          note: 'After switching to release, committing VERSION 1.0.1 and switching back to main: your entry is waiting at stash@{0}, the top of the stack.',
        },
        {
          run: 'git stash pop',
          output:
            "On branch main\nYour branch is up to date with 'origin/main'.\n...\n\tmodified:   editor.ts\n...\nUntracked files:\n...\n\tCHANGELOG.md\n...\nDropped refs/stash@{0} (ebfd5de150be62c277855ff3c952adc9825ef34f)",
          note: 'Both changes are back exactly as they were, and the entry was dropped. Note the hash on the last line: it is how you would find the entry again if you dropped it by mistake.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'amend',
      title: 'amend: replace the last commit',
      body:
        'Commits never change. `git commit --amend` builds a brand-new commit from the current index (with a new message if you give one), gives it the same parent as the old one, and moves the branch to it. The old commit is not edited, just abandoned.\n\n' +
        'That is why the hash changes. Amend freely until you push. After a push, your local branch and origin disagree, and you would need a force push: fine on your own pull request branch, not on a shared one.',
      diagram: {
        kind: 'before-after',
        command: 'git add theme.css && git commit --amend -m "feat: dark theme"',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'B', message: 'feat: dakr theme', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'B',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'B', message: 'feat: dakr theme', parents: ['A'], lane: 'main', ghost: true },
            { id: "B'", message: 'feat: dark theme', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: "B'",
        },
        caption: "B' replaces B and also contains theme.css. B still exists in the reflog, but no branch points to it.",
      },
      remember: 'amend = a new last commit with a new hash; fine before you push.',
      examples: [
        {
          run: 'git commit -m "feat: dakr theme"',
          output: '[main f4bcb17] feat: dakr theme\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'Two problems: a typo in the message, and "1 file changed" means only editor.ts went in. theme.css is still untracked.',
        },
        {
          run: 'git add theme.css && git commit --amend -m "feat: dark theme"',
          output:
            '[main df8753e] feat: dark theme\n Date: Wed Nov 25 14:30:36 2026 +0530\n 2 files changed, 2 insertions(+), 1 deletion(-)\n create mode 100644 theme.css',
          note: 'A new hash, df8753e, with both files and the right message. The Date line is the original author date, which amend keeps.',
        },
        {
          run: 'git log --oneline -2',
          output: 'df8753e feat: dark theme\n36da67b Initial commit',
          note: 'The typo commit is gone from the log, and the new one sits directly on Initial commit: replaced, not stacked on top.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'reset-moves',
      title: 'reset moves the branch label',
      body:
        'A branch is a label on a commit. `git reset` moves the current branch label (and HEAD with it) to another commit. `HEAD~1` means "the parent of HEAD", so `git reset --hard HEAD~1` steps back one commit.\n\n' +
        'The commits after the new position are not deleted. No branch reaches them any more, so `git log` stops showing them, but the reflog still does.\n\n' +
        'That is the backup habit: before a risky reset, `git branch backup` costs nothing and makes the reset fully reversible.',
      diagram: {
        kind: 'before-after',
        command: 'git branch backup && git reset --hard HEAD~1',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'feat: offline sync', parents: [], lane: 'main' },
            { id: 'B', message: 'feat: fuzzy search', parents: ['A'], lane: 'main' },
            { id: 'X', message: 'bot: rewrite search with a regex engine', parents: ['B'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'X',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'feat: offline sync', parents: [], lane: 'main' },
            { id: 'B', message: 'feat: fuzzy search', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
            { id: 'X', message: 'bot: rewrite search with a regex engine', parents: ['B'], lane: 'backup', refs: ['backup'] },
          ],
          head: 'B',
        },
        caption: 'main moved back to B. X is untouched, and the backup branch keeps it easy to find.',
      },
      remember: 'reset moves a label; put a backup branch on anything you might want again.',
      examples: [
        {
          run: 'git log --oneline -3',
          output: '7785972 bot: rewrite search with a regex engine\n8f08ae9 feat: fuzzy search\nac67860 feat: offline sync',
          note: 'Nova Bot committed its regex rewrite on top of your work. Nothing is pushed yet, so moving main back is safe.',
        },
        {
          run: 'git branch backup',
          note: 'Prints nothing. A second label now sits on 7785972, so the reset below can always be undone.',
        },
        {
          run: 'git reset --hard HEAD~1',
          output: 'HEAD is now at 8f08ae9 feat: fuzzy search',
          note: 'main moved back one commit, and --hard made the folder match: experiment.ts is gone from disk and git status is clean.',
        },
        {
          run: 'git log --oneline -1 backup',
          output: '7785972 bot: rewrite search with a regex engine',
          note: 'The bot commit still exists, untouched, on backup. git reset --hard backup would bring main back to it.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'reset-modes',
      title: 'soft, mixed, hard: what happens to your files',
      body:
        'Every reset moves the branch. The mode decides whether the index and the disk follow it.\n\n' +
        '`--soft` moves only the branch: the undone commit\'s changes stay staged, ready to be committed again. `--mixed` (the default) also resets the index, so the changes are on disk but unstaged. `--hard` resets the disk too.\n\n' +
        '`--hard` is the only mode that can destroy work, and only the uncommitted part. Run `git status` before it, and commit or stash anything you want to keep.',
      diagram: {
        kind: 'code',
        title: 'The last commit changed sync.ts from v1 to v2. From there:',
        text:
          '                          branch   index   disk\n' +
          'git reset --soft  HEAD~1   back     v2      v2    change kept, staged\n' +
          'git reset --mixed HEAD~1   back     v1      v2    change kept, unstaged\n' +
          'git reset --hard  HEAD~1   back     v1      v1    change gone from disk',
      },
      remember: 'soft = branch only, mixed = branch + index, hard = branch + index + disk.',
      examples: [
        {
          run: 'git reset --soft HEAD~1 && git status --short',
          output: 'M  search.ts\nM  sync.ts',
          note: 'The commit "feat: offline sync and fuzzy search" is undone, and both changes are still staged (left-hand column), as if you were just about to commit.',
        },
        {
          run: 'git restore --staged search.ts && git status --short',
          output: ' M search.ts\nM  sync.ts',
          note: 'Now only sync.ts is staged. The next commit will contain the sync change and nothing else.',
        },
        {
          run: 'git commit -m "feat: offline sync" && git commit -am "feat: fuzzy search"',
          output:
            '[main ac67860] feat: offline sync\n 1 file changed, 1 insertion(+), 1 deletion(-)\n[main 8f08ae9] feat: fuzzy search\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'Two commits of one file each. Either one can now be reverted without touching the other.',
        },
        {
          run: 'git reset HEAD~1',
          output: 'Unstaged changes after reset:\nM\tsearch.ts\nM\tsync.ts',
          note: 'The same start with the default --mixed mode instead: both changes are kept but unstaged, so you would git add sync.ts before the first commit.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'revert',
      title: 'revert: undo by adding the opposite',
      body:
        '`git revert` computes the inverse of a commit and records it as a new commit on top. Lines it added are removed, lines it removed come back. History only grows, so everyone who already pulled the bad commit can pull the fix normally.\n\n' +
        'The bad commit stays visible in the log, followed by "Revert ...". That is a feature: the history tells the truth about what happened. To bring the change back later, revert the revert.',
      diagram: {
        kind: 'before-after',
        command: 'git revert --no-edit HEAD',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'feat: fuzzy search', parents: [], lane: 'main' },
            { id: 'H', message: 'perf: sync every millisecond', parents: ['A'], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
          ],
          head: 'H',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'feat: fuzzy search', parents: [], lane: 'main' },
            { id: 'H', message: 'perf: sync every millisecond', parents: ['A'], lane: 'main', refs: ['origin/main'] },
            { id: 'R', message: 'Revert "perf: sync every millisecond"', parents: ['H'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'R',
        },
        caption: 'R is a normal new commit, so a plain git push works: origin/main is simply behind.',
      },
      remember: 'revert = a new commit that cancels an old one; safe on shared branches.',
      examples: [
        {
          run: 'git log --oneline -2',
          output: '5e28eb0 perf: sync every millisecond\n8f08ae9 feat: fuzzy search',
          note: 'Lea\'s "hotfix" is on origin, and Samir, Ines and you have all pulled it.',
        },
        {
          run: 'git revert --no-edit HEAD',
          output: '[main 2c7d2d0] Revert "perf: sync every millisecond"\n Date: Wed Nov 25 14:30:36 2026 +0530\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'A new commit that puts sync.ts back to "Sync v2: offline cache." --no-edit accepts the default message instead of opening the editor.',
        },
        {
          run: 'git log --oneline -3',
          output: '2c7d2d0 Revert "perf: sync every millisecond"\n5e28eb0 perf: sync every millisecond\n8f08ae9 feat: fuzzy search',
          note: 'Lea\'s commit is still there, followed by its undo. Nothing anyone already has was changed.',
        },
        {
          run: 'git push',
          output: 'To https://git.nova.example/nova.git\n   5e28eb0..2c7d2d0  main -> main',
          note: 'A plain push works: 5e28eb0..2c7d2d0 is a fast-forward, because the revert only added a commit.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'revert-merge',
      title: 'Reverting a merge needs -m 1',
      body:
        'A merge commit has two parents, so "undo this commit" is ambiguous: undo it relative to which side? Git refuses until you say which parent is the mainline. `-m 1` means "keep parent 1 (the branch you merged into, usually main) and remove everything the merged branch brought in".\n\n' +
        'This is what the Revert button on a merged pull request does. One trap: Git still considers that branch merged. If you fix the branch and merge it again, only the new commits come in. To bring the whole feature back, revert the revert first.',
      diagram: {
        kind: 'before-after',
        command: 'git revert -m 1 --no-edit HEAD',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Revert "perf: sync every millisecond"', parents: [], lane: 'main' },
            { id: 'F', message: 'feat: export notes to Markdown', parents: ['A'], lane: 'feature' },
            { id: 'M', message: "Merge branch 'feature/export'", parents: ['A', 'F'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'M',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Revert "perf: sync every millisecond"', parents: [], lane: 'main' },
            { id: 'F', message: 'feat: export notes to Markdown', parents: ['A'], lane: 'feature' },
            { id: 'M', message: "Merge branch 'feature/export'", parents: ['A', 'F'], lane: 'main' },
            { id: 'R', message: "Revert \"Merge branch 'feature/export'\"", parents: ['M'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'R',
        },
        caption: 'R has the same files as A: the export feature is gone from main, and nothing was rewritten.',
      },
      remember: 'Revert a merge with -m 1: keep main\'s side, drop what the branch brought.',
      examples: [
        {
          run: 'git merge --no-ff feature/export -m "Merge branch \'feature/export\'"',
          output: "Merge made by the 'ort' strategy.\n export.ts | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 export.ts",
          note: 'Suppose the export feature was merged into main and turns out not to be ready.',
        },
        {
          run: 'git revert --no-edit HEAD',
          output: 'error: commit 30c9b42ea6f50e5e327f7fdef49b11fe9ce34497 is a merge but no -m option was given.\nfatal: revert failed',
          note: 'Git will not guess which side of the merge to keep.',
        },
        {
          run: 'git revert -m 1 --no-edit HEAD',
          output: "[main e335756] Revert \"Merge branch 'feature/export'\"\n Date: Wed Nov 25 14:30:53 2026 +0530\n 1 file changed, 1 deletion(-)\n delete mode 100644 export.ts",
          note: 'Parent 1 is main, so everything feature/export brought in is removed: here, export.ts.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'golden-rule',
      title: 'reset or revert: the golden rule',
      body:
        'Both undo commits, in opposite ways. reset rewrites history: the branch points somewhere else and the commits disappear from it. revert adds history: a new commit cancels the old one.\n\n' +
        'The golden rule: never rewrite commits that other people already have. Reset a pushed branch and your next push is rejected; forcing it makes teammates\' history disagree with the server. Not pushed yet: reset or amend. Already shared: revert.\n\n' +
        'One reset is always safe for you: `git reset --hard origin/main` makes your local main match the server again. It drops your local commits and edits on that branch, so put a backup branch on them first if in doubt.',
      diagram: {
        kind: 'code',
        title: 'Which undo?',
        text:
          'Edits not staged, want them gone      git restore sync.ts\n' +
          'Staged by mistake                     git restore --staged search.ts\n' +
          'Last commit wrong, not pushed         git commit --amend\n' +
          'Last commits wrong, not pushed        git reset --soft HEAD~1  (or --hard)\n' +
          'Commit already pushed and pulled      git revert HEAD\n' +
          'Merged branch must go                 git revert -m 1 HEAD\n' +
          'Local main is a mess, match server    git fetch && git reset --hard origin/main',
      },
      remember: 'Not pushed: reset or amend. Pushed: revert.',
      examples: [
        {
          run: 'git reset --hard HEAD~1',
          output: 'HEAD is now at 8f08ae9 feat: fuzzy search',
          note: 'The wrong tool: trying to drop Lea\'s pushed "perf: sync every millisecond" commit with a reset instead of a revert.',
        },
        {
          run: 'git status -sb',
          output: '## main...origin/main [behind 1]',
          note: 'Your main now lacks a commit the server has. To Git, it looks like you are simply out of date.',
        },
        {
          run: 'git push',
          output:
            "To https://git.nova.example/nova.git\n ! [rejected]        main -> main (non-fast-forward)\nerror: failed to push some refs to 'https://git.nova.example/nova.git'\nhint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. ...",
          note: 'Rejected, as it should be. Forcing it would remove the commit from the server while everyone else still has it.',
        },
        {
          run: 'git reset --hard origin/main',
          output: 'HEAD is now at 5e28eb0 perf: sync every millisecond',
          note: 'Back in step with the server. From here, git revert --no-edit HEAD is the right undo.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'reflog',
      title: 'The reflog: HEAD\'s diary',
      body:
        'Every time HEAD moves (commit, reset, switch, merge, rebase, amend), Git writes a line in the reflog. `HEAD@{0}` is where HEAD is now, `HEAD@{1}` where it was one move ago, and so on.\n\n' +
        'So after a bad `reset --hard`, the "lost" commits are a line or two down. Put a branch on them and they are back. Git also keeps `ORIG_HEAD`, the position before the last reset, merge or rebase.\n\n' +
        'The reflog is local to your machine and is never pushed. Entries for unreachable commits expire after 30 days by default.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'R', message: 'Revert "perf: sync every millisecond"', parents: [], lane: 'main', refs: ['HEAD → main', 'HEAD@{0}'] },
          { id: 'T', message: 'feat: auto theme', parents: ['R'], lane: 'lost', refs: ['HEAD@{2}'], ghost: true },
          { id: 'C', message: 'feat: offline cache', parents: ['T'], lane: 'lost', refs: ['HEAD@{1}', 'ORIG_HEAD'], ghost: true },
        ],
        head: 'R',
        caption: 'After the bot\'s reset --hard HEAD~2: no branch reaches T and C, but the reflog and ORIG_HEAD still name them.',
      },
      remember: 'Lost a commit? git reflog, then put a branch on it.',
      examples: [
        {
          run: 'git log --oneline -2',
          output: '2c7d2d0 Revert "perf: sync every millisecond"\n5e28eb0 perf: sync every millisecond',
          note: 'After Nova Bot ran git reset --hard HEAD~2: your auto theme and offline cache commits are no longer in the log.',
        },
        {
          run: 'git reflog -4',
          output:
            '2c7d2d0 HEAD@{0}: reset: moving to HEAD~2\nae246bf HEAD@{1}: commit: feat: offline cache\n9e8e577 HEAD@{2}: commit: feat: auto theme\n2c7d2d0 HEAD@{3}: checkout: moving from release to main',
          note: 'Read it bottom to top: two commits, then the reset. HEAD@{1} is where HEAD was just before the reset, the tip of the lost work.',
        },
        {
          run: 'git branch rescue HEAD@{1} && git log --oneline -3 rescue',
          output: 'ae246bf feat: offline cache\n9e8e577 feat: auto theme\n2c7d2d0 Revert "perf: sync every millisecond"',
          note: 'Both commits are on a branch again, with their original hashes. git reset --hard HEAD@{1} would have moved main back instead.',
        },
        {
          run: 'git log --oneline -1 ORIG_HEAD',
          output: 'ae246bf feat: offline cache',
          note: 'ORIG_HEAD points at the same commit, because the reset saved its starting position there. It is replaced by the next reset, merge or rebase.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'rescue',
      title: 'Rescuing deleted branches and dropped stashes',
      body:
        'A deleted branch is just a removed label: the commits are still there, and `git branch -D` even prints the hash it pointed to. If that line has scrolled away, the reflog still shows the commits you made on the branch.\n\n' +
        'A dropped or popped stash leaves no reflog entry at all. `git fsck --unreachable` lists the commits no ref points to, and stash commits are easy to spot by their message.\n\n' +
        'Both rescues work only until garbage collection prunes the objects, weeks later by default. The cheapest insurance is still a backup branch before anything that rewrites.',
      remember: 'Labels and stash entries can be rebuilt from a hash; keep the hash or a backup branch.',
      examples: [
        {
          run: 'git reflog -3',
          output:
            '2c7d2d0 HEAD@{0}: checkout: moving from feature/export to main\n2086c69 HEAD@{1}: commit: feat: export notes to Markdown\n2c7d2d0 HEAD@{2}: checkout: moving from main to feature/export',
          note: 'Nova Bot ran git branch -D feature/export, which printed "Deleted branch feature/export (was 2086c69)." The reflog still shows your export commit at HEAD@{1}.',
        },
        {
          run: 'git branch feature/export HEAD@{1} && git log --oneline -2 feature/export',
          output: '2086c69 feat: export notes to Markdown\n2c7d2d0 Revert "perf: sync every millisecond"',
          note: 'The branch is back on the same commit. git branch feature/export 2086c69 would do exactly the same.',
        },
        {
          run: 'git fsck --unreachable | grep commit',
          output:
            'unreachable commit 8530f5718a7780d5334fca37d045d9288d7c59e5\nunreachable commit 94c98cbc648a70e227d37db388eb7958c915845e\nunreachable commit ebfd5de150be62c277855ff3c952adc9825ef34f',
          note: 'Commits nothing points to any more. These three are the "wip: auto theme" stash you popped earlier: a stash is stored as up to three commits.',
        },
        {
          run: 'git show -s --oneline ebfd5de',
          output: 'ebfd5de On main: wip: auto theme',
          note: 'That is the stash entry itself (the same hash pop printed). git stash apply ebfd5de would bring its changes back.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'secrets',
      title: 'Secrets: rotate first, then clean',
      body:
        'Never commit secrets (API keys, tokens, passwords, .env files). Once a secret is in a commit, deleting the file in a later commit does not help: every earlier commit, every clone and every fork still contains it. Treat a pushed secret as public.\n\n' +
        'Step one is always to revoke and rotate the key at the provider. Then stop tracking the file and ignore it, and take it out of history: amend if it is only in the last commit, or `git filter-repo` for older history. Both need a force push.\n\n' +
        'Prevention beats cleanup: a pre-commit secret scanner such as gitleaks stops the commit on your machine (level 6 sets one up), and GitHub push protection blocks pushes that contain recognised secrets.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'leak', label: 'Secret pushed', detail: 'assume it is public', row: 0 },
          { id: 'rotate', label: 'Rotate the key', detail: 'at the provider, first', row: 0 },
          { id: 'untrack', label: 'Stop tracking', detail: 'git rm --cached + .gitignore', row: 0 },
          { id: 'rewrite', label: 'Clean history', detail: 'amend or filter-repo, force push', row: 1 },
          { id: 'prevent', label: 'Prevent', detail: 'pre-commit scanner + push protection', row: 1 },
        ],
        edges: [
          { from: 'leak', to: 'rotate', label: '1' },
          { from: 'rotate', to: 'untrack', label: '2' },
          { from: 'untrack', to: 'rewrite', label: '3' },
          { from: 'rewrite', to: 'prevent', label: '4' },
        ],
      },
      remember: 'A pushed secret is burned: rotate it, then clean up.',
      examples: [
        {
          run: 'git rm --cached .env',
          output: "rm '.env'",
          note: 'Nova Bot committed and pushed .env with "feat: server config". Lea already rotated the key. This removes .env from the index only; the file stays on your disk.',
        },
        {
          run: 'echo ".env" >> .gitignore && git add .gitignore && git status --short',
          output: 'D  .env\nA  .gitignore',
          note: 'The next commit will drop .env and add a .gitignore that keeps it out from now on.',
        },
        {
          run: 'git commit --amend -m "feat: server config" -m "Removed .env from history. The leaked key was rotated."',
          output:
            '[main 0a07432] feat: server config\n Author: Nova Bot <bot@nova.dev>\n Date: Wed Nov 25 14:30:37 2026 +0530\n 2 files changed, 2 insertions(+)\n create mode 100644 .gitignore\n create mode 100644 config.ts',
          note: 'The bot commit is replaced by one that never contained .env. The second -m adds a body explaining why.',
        },
        {
          run: 'git push --force-with-lease',
          output: 'To https://git.nova.example/nova.git\n + 8113975...0a07432 main -> main (forced update)',
          note: 'The + and "forced update" mean origin\'s main was replaced. --force-with-lease would have refused if someone had pushed in the meantime.',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Undo commands',
      rows: [
        { command: 'git restore <file>', does: 'Copy the index version onto disk: discards unstaged edits for good.', example: 'git restore sync.ts', danger: true },
        { command: 'git restore --staged <file>', does: 'Unstage: copy HEAD into the index, disk untouched.', example: 'git restore --staged search.ts debug.log' },
        { command: 'git restore --source=<commit> <file>', does: 'Bring back a file as it was in any commit (disk only by default).', example: 'git restore --source=HEAD~2 sync.ts' },
        { command: 'git clean -n / git clean -fd', does: 'List / delete untracked files and folders. -x also deletes ignored files.', example: 'git clean -n', danger: true },
        { command: 'git stash push -u -m "msg"', does: 'Park all changes, including new files, under a name.', example: 'git stash push -u -m "wip: auto theme"' },
        { command: 'git stash push --keep-index', does: 'Stash everything but keep the staged part in place.', example: 'git stash push --keep-index -m "unstaged search work"' },
        { command: 'git stash list / show -p stash@{1}', does: 'See the stash stack / the content of one entry.', example: 'git stash show -p stash@{0}' },
        { command: 'git stash pop / apply', does: 'Re-apply the newest entry and drop it / keep it.', example: 'git stash pop' },
        { command: 'git stash drop / clear', does: 'Delete one entry / all entries.', example: 'git stash drop stash@{1}', danger: true },
        { command: 'git stash branch <name>', does: 'New branch from where you stashed, with the entry applied.', example: 'git stash branch feature/auto-theme' },
        { command: 'git commit --amend [--no-edit]', does: 'Replace the last commit with the index (+ new message). New hash.', example: 'git commit --amend -m "feat: dark theme"' },
        { command: 'git reset --soft HEAD~1', does: 'Undo the last commit, keep its changes staged.', example: 'git reset --soft HEAD~1' },
        { command: 'git reset [--mixed] HEAD~1', does: 'Undo the last commit, keep its changes unstaged.', example: 'git reset HEAD~1' },
        { command: 'git reset --hard <commit>', does: 'Move the branch and make index and disk match it.', example: 'git branch backup && git reset --hard HEAD~1', danger: true },
        { command: 'git reset --hard origin/main', does: 'Make local main match the server; drops local commits and edits.', example: 'git fetch && git reset --hard origin/main', danger: true },
        { command: 'git revert <commit>', does: 'New commit that cancels an old one; safe on shared history.', example: 'git revert --no-edit HEAD' },
        { command: 'git revert -m 1 <merge>', does: 'Undo a whole merged branch, keeping the mainline.', example: 'git revert -m 1 --no-edit HEAD' },
        { command: 'git reflog', does: 'Every position HEAD has had, newest first.', example: 'git reflog -4' },
        { command: 'git branch rescue HEAD@{1}', does: 'Put a branch on a commit found in the reflog.', example: 'git branch feature/export HEAD@{1}' },
        { command: 'git reset --hard ORIG_HEAD', does: 'Go back to before the last reset, merge or rebase.', example: 'git reset --hard ORIG_HEAD', danger: true },
        { command: 'git fsck --unreachable', does: 'List objects no ref points to (dropped stashes, lost commits).', example: 'git fsck --unreachable | grep commit' },
        { command: 'git rm --cached <file>', does: 'Stop tracking a file but keep it on disk.', example: 'git rm --cached .env' },
        { command: 'git filter-repo --path <f> --invert-paths', does: 'Remove a file from all history (rewrites every commit; separate tool).', example: 'git filter-repo --path .env --invert-paths', danger: true },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Undo mistakes and the way out',
      items: [
        {
          mistake: 'Running git restore . or git reset --hard to "clean up" with unsaved edits you still wanted.',
          fix: 'Those edits were never in Git and are gone. Next time run git status and git diff first, or git stash before experimenting.',
        },
        {
          mistake: 'Running git clean -fd without looking, deleting new files you had not added yet.',
          fix: 'Always run git clean -n first. Untracked files cannot be recovered by Git; check your editor\'s local history or backups.',
        },
        {
          mistake: 'Reset or amend on a commit that was already pushed, then the push is rejected.',
          fix: 'Do not force it on a shared branch. git reset --hard origin/main (or ORIG_HEAD) to get back, then use git revert instead.',
        },
        {
          mistake: 'Committed to the wrong branch.',
          fix: 'git branch feature/export (labels the commit), then git reset --hard HEAD~1 on the wrong branch, then git switch feature/export.',
        },
        {
          mistake: 'git revert on a merge commit fails with "is a merge but no -m option was given".',
          fix: 'Add -m 1 to keep the main side: git revert -m 1 HEAD.',
        },
        {
          mistake: 'git stash, switch branch, and the new file is still there (or is lost later).',
          fix: 'Untracked files are not stashed by default. Use git stash push -u.',
        },
        {
          mistake: 'Commits vanished after a reset, rebase or bot "cleanup".',
          fix: 'git reflog, find the line before the damage, git branch rescue HEAD@{1} (with the right number).',
        },
        {
          mistake: 'Committed .env and deleted it in the next commit, thinking that fixes it.',
          fix: 'It is still in history. Rotate the secret now, git rm --cached .env, add it to .gitignore, and rewrite the commits that contain it.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-restore-source',
      question: 'app.ts is v1 in the last commit, v2 in the index and v3 on disk. You run git restore app.ts. What is on disk now?',
      diagram: { kind: 'areas', files: [{ path: 'app.ts', disk: 'v3', index: 'v2', head: 'v1' }] },
      options: [
        { id: 'a', text: 'v1, the committed version' },
        { id: 'b', text: 'v2, the staged version' },
        { id: 'c', text: 'v3, nothing changes because the file is staged' },
        { id: 'd', text: 'The file is deleted' },
      ],
      correct: 'b',
      explanation:
        'Without --source, git restore copies from the index onto disk. v3 is lost, v2 stays staged. To get v1 you would need git restore --source=HEAD --staged --worktree app.ts.',
    },
    {
      id: 'q-soft',
      question: 'Your last commit is "feat: offline sync and fuzzy search". You run git reset --soft HEAD~1 && git status --short. What does it print?',
      options: [
        { id: 'a', text: 'Nothing: --soft threw the changes away' },
        { id: 'b', text: ' M search.ts and  M sync.ts (changed, not staged)' },
        { id: 'c', text: 'M  search.ts and M  sync.ts (staged)' },
        { id: 'd', text: '?? search.ts and ?? sync.ts (untracked)' },
      ],
      correct: 'c',
      explanation:
        '--soft moves only the branch. Index and disk keep the commit\'s content, so both files show as staged (letter in the left-hand column). Unstaged would be --mixed; a clean status would be --hard.',
    },
    {
      id: 'q-shared',
      question: 'Lea pushed "perf: sync every millisecond" an hour ago and Samir and Ines already pulled it. What is the right way to undo it?',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'feat: fuzzy search', parents: [], lane: 'main' },
          { id: 'H', message: 'perf: sync every millisecond', parents: ['A'], lane: 'main', refs: ['HEAD → main', 'origin/main'] },
        ],
        head: 'H',
      },
      options: [
        { id: 'a', text: 'git reset --hard HEAD~1, then git push --force' },
        { id: 'b', text: 'git revert HEAD, then git push' },
        { id: 'c', text: 'git commit --amend, then git push' },
        { id: 'd', text: 'git restore --source=HEAD~1 sync.ts, then git push' },
      ],
      correct: 'b',
      explanation:
        'The commit is shared, so history must only move forward: revert adds a commit that cancels it and pushes normally. Reset or amend rewrite history teammates already have and need a force push. Restore only changes your file; nothing is committed, so the push sends nothing.',
    },
    {
      id: 'q-reflog',
      question: 'Nova Bot ran git reset --hard HEAD~2. git reflog prints the lines below. Which command puts "feat: offline cache" and "feat: auto theme" back on a branch?',
      diagram: {
        kind: 'code',
        text:
          '2c7d2d0 HEAD@{0}: reset: moving to HEAD~2\nae246bf HEAD@{1}: commit: feat: offline cache\n9e8e577 HEAD@{2}: commit: feat: auto theme\n2c7d2d0 HEAD@{3}: checkout: moving from release to main',
      },
      options: [
        { id: 'a', text: 'git branch rescue HEAD@{0}' },
        { id: 'b', text: 'git branch rescue HEAD@{1}' },
        { id: 'c', text: 'git branch rescue HEAD@{2}' },
        { id: 'd', text: 'git stash pop' },
      ],
      correct: 'b',
      explanation:
        'HEAD@{1} (ae246bf) is the offline cache commit, whose parent is the auto theme commit, so a branch there brings both back. HEAD@{0} is where the reset left you, and HEAD@{2} would only recover the auto theme.',
    },
    {
      id: 'q-stash-u',
      question: 'You ran git stash with a modified editor.ts and a new, never-added CHANGELOG.md, then switched to a branch that has no CHANGELOG.md. What do you see there?',
      options: [
        { id: 'a', text: 'A clean folder: both changes are stashed' },
        { id: 'b', text: 'CHANGELOG.md is still there; only editor.ts was stashed' },
        { id: 'c', text: 'editor.ts is still modified; only CHANGELOG.md was stashed' },
        { id: 'd', text: 'git refuses to stash because of the untracked file' },
      ],
      correct: 'b',
      explanation:
        'A plain stash saves changes to tracked files only. Untracked files stay on disk and follow you to the other branch. git stash push -u includes them.',
    },
    {
      id: 'q-revert-merge',
      question: "HEAD is the merge commit \"Merge branch 'feature/export'\". What does git revert -m 1 --no-edit HEAD do?",
      options: [
        { id: 'a', text: 'Deletes the merge commit from main' },
        { id: 'b', text: 'Adds a commit that removes what feature/export brought in, keeping main\'s side' },
        { id: 'c', text: 'Adds a commit that removes main\'s changes and keeps feature/export\'s' },
        { id: 'd', text: 'Moves main back to its first parent' },
      ],
      correct: 'b',
      explanation:
        'Parent 1 of a merge is the branch you were on (main). -m 1 tells revert to treat it as the mainline, so the new commit cancels everything the branch introduced (here, export.ts is deleted). Nothing is deleted from history or moved.',
    },
    {
      id: 'q-lost-forever',
      question: 'Which of these can Git NOT recover?',
      options: [
        { id: 'a', text: 'A branch deleted with git branch -D yesterday' },
        { id: 'b', text: 'A stash entry you dropped by mistake' },
        { id: 'c', text: 'Commits removed with git reset --hard' },
        { id: 'd', text: 'Edits you never added, discarded with git restore' },
      ],
      correct: 'd',
      explanation:
        'Branches, stash entries and commits are objects Git stored, so the reflog or fsck can find them until garbage collection. Edits that were never added were never stored, so once restore overwrote them, they are gone.',
    },
    {
      id: 'q-secret',
      question: 'You pushed a commit containing a live API key. What should happen first?',
      options: [
        { id: 'a', text: 'Delete the key from the file and push a new commit' },
        { id: 'b', text: 'Amend the commit without .env and force-push' },
        { id: 'c', text: 'Revoke and rotate the key at the provider' },
        { id: 'd', text: 'Make the repository private' },
      ],
      correct: 'c',
      explanation:
        'Once pushed, the key may already be copied by clones, forks, caches or bots. Only rotating it makes the leaked value useless. Removing it from the file or the history comes after, and hiding the repo does not un-leak it.',
    },
  ],
  theoryOnly: [
    'git restore --source',
    'git clean -n / -fd',
    'stash --keep-index, list, show, apply, drop, clear, stash branch',
    'git reset --mixed',
    'reverting merges with -m 1',
    'git reset --hard origin/main',
    'ORIG_HEAD',
    'recovering a deleted branch',
    'recovering a dropped stash with git fsck --unreachable',
    'git rm --cached for committed files',
    'filter-repo / BFG and rotating secrets',
    'pre-commit secret scanners and push protection',
  ],
};
