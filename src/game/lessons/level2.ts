/**
 * Lesson 2: Branches and conflicts. Missions: src/game/levels/level2.ts (search branch, which label moves,
 * detached HEAD at v1.0, fast-forward vs three-way, --no-ff, cleanup, conflict by hand, merge --abort).
 * Guide: docs/LESSON-GUIDE.md. Example output comes from running the level's story in a real repo (git 2.50).
 */
import type { Lesson } from '../lesson-model';

export const lesson2: Lesson = {
  levelId: 'branches',
  title: 'Branches, merges and conflicts',
  summary:
    'You will see branches as movable labels on a commit graph, predict whether a merge fast-forwards or creates a merge commit, and resolve or abort a conflict calmly.',
  slides: [
    {
      kind: 'concept',
      id: 'branch-label',
      title: 'A branch is a label',
      body:
        'A branch is not a copy of the project. It is a tiny file in .git/refs/heads/ that holds one commit hash. Creating one writes 41 bytes, which is why branches in Git are instant and cheap.\n\nThe new label starts on the commit you are on. Switching to it attaches HEAD, so your next commit moves that label and leaves main where it was.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['main', 'tag: v1.0'] },
          { id: 'B', message: 'feat: search draft', parents: ['A'], lane: 'search', refs: ['HEAD → search'] },
        ],
        head: 'B',
        caption: 'After git switch -c search and a commit: main still points at the initial commit.',
      },
      remember: 'A branch is a named pointer to one commit, nothing more.',
      examples: [
        {
          run: 'git switch -c search',
          output: "Switched to a new branch 'search'",
          note: 'Creates the label on the current commit and attaches HEAD to it, in one step.',
        },
        { run: 'git add search.ts', note: 'Stages Ines\'s draft. Nothing is printed when staging works.' },
        {
          run: 'git commit -m "feat: search draft"',
          output: '[search b3206f1] feat: search draft\n 1 file changed, 1 insertion(+)\n create mode 100644 search.ts',
          note: 'The brackets name the branch that moved: search, now at b3206f1.',
        },
        {
          run: 'git branch -v',
          output: '  main   1e0f7da Initial commit\n* search b3206f1 feat: search draft',
          note: 'Two labels on two commits. The * marks the branch HEAD is on; main did not move.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'head-moves',
      title: 'Which label moves on commit',
      body:
        'When you commit, Git writes the new commit with the current commit as its parent, then moves the branch HEAD is attached to. Every other branch stays exactly where it was.\n\nUncommitted changes are not on any branch: they travel with you when you switch, as long as the file is the same on both branches. That is how a fix you typed on search can still be committed on main.',
      diagram: {
        kind: 'before-after',
        command: 'git switch main && git commit -am "fix: login crash"',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['main'] },
            { id: 'B', message: 'feat: search draft', parents: ['A'], lane: 'search', refs: ['HEAD → search'] },
          ],
          head: 'B',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'B', message: 'feat: search draft', parents: ['A'], lane: 'search', refs: ['search'] },
            { id: 'C', message: 'fix: login crash', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'C',
        },
        caption: 'Only main moved. The two branches have now diverged from the initial commit.',
      },
      remember: 'Commit moves the branch HEAD points to, and only that one.',
      examples: [
        {
          run: 'git switch main',
          output: "Switched to branch 'main'\nM\tlogin.ts",
          note: 'The M line is your unsaved login.ts fix: it came along, because login.ts is identical on both branches.',
        },
        {
          run: 'git commit -am "fix: login crash"',
          output: '[main 740a2aa] fix: login crash\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'This time main is the label that moves. -a stages tracked files that changed.',
        },
        {
          run: 'git switch -',
          output: "Switched to branch 'search'",
          note: 'The dash means "the branch I was on before", like cd - in the shell.',
        },
        {
          run: 'git log --oneline --all --graph',
          output: '* 740a2aa fix: login crash\n| * b3206f1 feat: search draft\n|/  \n* 1e0f7da Initial commit',
          note: 'Two lines of work growing from the same commit. Neither branch knows about the other yet.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'switch-vs-checkout',
      title: 'switch and restore vs checkout',
      body:
        'For years `git checkout` did two unrelated jobs: moving between branches and overwriting files with another version. A typo could turn one into the other and silently discard work.\n\nGit 2.23 split it: `git switch` only moves HEAD, `git restore` only puts back file contents. checkout still works and fills older docs and scripts, so learn to translate it. The file forms are the dangerous ones: they throw away edits with no undo.',
      diagram: {
        kind: 'code',
        title: 'Old form -> new form',
        text: 'git checkout search          ->  git switch search\ngit checkout -b search       ->  git switch -c search\ngit checkout -               ->  git switch -\ngit checkout v1.0            ->  git switch --detach v1.0\ngit checkout -- app.ts       ->  git restore app.ts\ngit checkout main -- app.ts  ->  git restore --source main app.ts',
      },
      remember: 'switch moves you, restore changes files; checkout does both, so read it twice.',
      examples: [
        {
          run: 'git switch main',
          output:
            'error: Your local changes to the following files would be overwritten by checkout:\n\tsearch.ts\nPlease commit your changes or stash them before you switch branches.\nAborting',
          note: 'You had an unsaved edit to search.ts, and main has no search.ts. Switching would destroy the edit, so Git refuses and changes nothing.',
        },
        {
          run: 'git restore search.ts',
          note: 'Silently throws the edit away and puts back the committed version. No warning, no undo: only do it on purpose.',
        },
        {
          run: 'git checkout main',
          output: "Switched to branch 'main'",
          note: 'The old spelling of git switch main. Same result, same message.',
        },
        {
          run: 'git checkout -',
          output: "Switched to branch 'search'",
          note: 'Old spelling of git switch -. With a file name after it, checkout would instead overwrite that file.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'detached-head',
      title: 'Detached HEAD',
      body:
        'Normally HEAD points to a branch and the branch points to a commit. Switch to a tag or a hash and HEAD points straight at a commit: a detached HEAD. It is a normal, useful state for reproducing an old bug.\n\nYou can commit there, but no branch moves, so the commit is reachable only through HEAD. Leave without labelling it and Git warns "you are leaving 1 commit behind, not connected to any of your branches". Give it a branch before you leave. (If you already left, the reflog in level 4 still finds it.)',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['tag: v1.0'] },
          { id: 'C', message: 'fix: login crash', parents: ['A'], lane: 'main', refs: ['main'] },
          { id: 'R', message: 'test: repro on v1.0', parents: ['A'], lane: 'detached', refs: ['HEAD (detached)'] },
        ],
        head: 'R',
        caption: 'R belongs to no branch. git switch -c v1-repro gives it one.',
      },
      remember: 'Detached HEAD: create a branch before you leave.',
      examples: [
        {
          run: 'git switch --detach v1.0',
          output: 'HEAD is now at 1e0f7da Initial commit',
          note: 'Your files are now exactly as released in v1.0. switch needs --detach to agree to this; git checkout v1.0 does it without asking.',
        },
        { run: 'git add repro.md', note: 'Stage the repro notes as usual.' },
        {
          run: 'git commit -m "test: repro on v1.0"',
          output: '[detached HEAD 10d62e9] test: repro on v1.0\n 1 file changed, 1 insertion(+)\n create mode 100644 repro.md',
          note: '"detached HEAD" where a branch name usually appears: no label moved, only HEAD knows 10d62e9.',
        },
        {
          run: 'git switch -c v1-repro',
          output: "Switched to a new branch 'v1-repro'",
          note: 'The commit now has a branch, so you can switch away safely.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'fast-forward',
      title: 'Merge base and fast-forward',
      body:
        'Every merge starts from the merge base: the most recent commit both branches share.\n\nIf the merge base is main\'s tip itself, main has not moved since the other branch was created. There is nothing to combine, so Git just slides the main label forward. That is a fast-forward: no new commit, and the output says "Fast-forward".',
      diagram: {
        kind: 'before-after',
        command: 'git merge export',
        before: {
          kind: 'graph',
          commits: [
            { id: 'C', message: 'fix: login crash', parents: [], lane: 'main', refs: ['HEAD → main'] },
            { id: 'E', message: 'feat: CSV export', parents: ['C'], lane: 'export', refs: ['export'] },
          ],
          head: 'C',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'C', message: 'fix: login crash', parents: [], lane: 'main' },
            { id: 'E', message: 'feat: CSV export', parents: ['C'], lane: 'main', refs: ['HEAD → main', 'export'] },
          ],
          head: 'E',
        },
        caption: 'The merge base is main\'s own tip, so main just moves to E.',
      },
      remember: 'If main is the merge base, merging only moves the label.',
      examples: [
        {
          run: 'git log --oneline -1 main',
          output: '740a2aa fix: login crash',
          note: 'Where main is now.',
        },
        {
          run: 'git merge-base main export',
          output: '740a2aa78b106fe57f1bed1e96d45e720347c901',
          note: 'The fork point is main\'s own tip (740a2aa). Samir branched from today\'s main, so a fast-forward is possible.',
        },
        {
          run: 'git merge export',
          output: 'Updating 740a2aa..a355463\nFast-forward\n export.ts | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 export.ts',
          note: '"Fast-forward": main just moved to the export tip (a355463). No merge commit was written.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'three-way',
      title: 'Three-way merge and the merge commit',
      body:
        'When both branches have new commits since the merge base, a fast-forward is impossible. Git does a three-way merge: it compares the base with each tip, keeps every change made on either side, and writes a merge commit with two parents.\n\nThe first parent is the branch you were on (main), the second is the branch you merged (search). Following only first parents reads as "one line per thing that landed on main". The default strategy is called ort; you rarely need to name it.',
      diagram: {
        kind: 'before-after',
        command: 'git merge search',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit (merge base)', parents: [], lane: 'main' },
            { id: 'S', message: 'feat: search draft', parents: ['A'], lane: 'search', refs: ['search'] },
            { id: 'L', message: 'fix: login crash', parents: ['A'], lane: 'main' },
            { id: 'E', message: 'feat: CSV export', parents: ['L'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'E',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit (merge base)', parents: [], lane: 'main' },
            { id: 'S', message: 'feat: search draft', parents: ['A'], lane: 'search', refs: ['search'] },
            { id: 'L', message: 'fix: login crash', parents: ['A'], lane: 'main' },
            { id: 'E', message: 'feat: CSV export', parents: ['L'], lane: 'main' },
            { id: 'M', message: "Merge branch 'search'", parents: ['E', 'S'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'M',
        },
        caption: 'M has two parents: E (first, main) and S (second, search).',
      },
      remember: 'Both sides moved: base + ours + theirs -> a merge commit with two parents.',
      examples: [
        {
          run: 'git merge-base main search',
          output: '1e0f7dac72c1aa427ac1fb5e2006265c8a18eaa1',
          note: 'The fork point is the initial commit, not main\'s tip: main gained two commits since search was created.',
        },
        {
          run: 'git merge --ff-only search',
          output:
            "hint: Diverging branches can't be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\n...\nfatal: Not possible to fast-forward, aborting.",
          note: '--ff-only proves it: both sides moved, so sliding the label is impossible. Nothing changed.',
        },
        {
          run: 'git merge --no-edit search',
          output: "Merge made by the 'ort' strategy.\n search.ts | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 search.ts",
          note: 'A real merge commit this time. --no-edit keeps the default message instead of opening an editor.',
        },
        {
          run: 'git log --oneline --graph -5',
          output:
            "*   3c5ec0d Merge branch 'search'\n|\\  \n| * b3206f1 feat: search draft\n* | a355463 feat: CSV export\n* | 740a2aa fix: login crash\n|/  \n* 1e0f7da Initial commit",
          note: 'The two lines join at 3c5ec0d, whose two parents are a355463 (main) and b3206f1 (search).',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'merge-options',
      title: '--no-ff, --ff-only and --squash',
      body:
        '--no-ff writes a merge commit even when a fast-forward was possible. The feature stays visible as one unit in the graph, and one revert of the merge commit undoes the whole feature.\n\n--ff-only is the opposite: fast-forward or nothing. --squash puts all the branch\'s changes in your index as one change and lets you commit them, but records no merge, so Git does not consider the branch merged afterwards. GitHub\'s "Squash and merge" button does the same on the server.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: "Merge branch 'search'", parents: [], lane: 'main' },
          { id: 'D1', message: 'feat: dark colours', parents: ['A'], lane: 'dark-mode' },
          { id: 'D2', message: 'feat: dark mode toggle', parents: ['D1'], lane: 'dark-mode', refs: ['dark-mode'] },
          { id: 'M', message: "Merge branch 'dark-mode'", parents: ['A', 'D2'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'M',
        caption: 'git merge --no-ff dark-mode: a merge commit although main could have fast-forwarded.',
      },
      remember: '--no-ff keeps the bubble, --ff-only refuses one, --squash flattens without merging.',
      examples: [
        {
          run: 'git merge --no-ff --no-edit dark-mode',
          output: "Merge made by the 'ort' strategy.\n app.ts    | 2 +-\n theme.css | 2 +-\n 2 files changed, 2 insertions(+), 2 deletions(-)",
          note: 'A plain merge would have said "Fast-forward". --no-ff forced a merge commit for Ines\'s two commits.',
        },
        {
          run: 'git log --first-parent --oneline main',
          output: "e5a5e5f Merge branch 'dark-mode'\n3c5ec0d Merge branch 'search'\na355463 feat: CSV export\n740a2aa fix: login crash\n1e0f7da Initial commit",
          note: 'Following first parents, dark mode is one line, not two. That is the team rule the merge commit serves.',
        },
        {
          run: 'git merge --squash dark-mode',
          output: 'Updating 3c5ec0d..bf6fc0a\nFast-forward\nSquash commit -- not updating HEAD\n app.ts    | 2 +-\n theme.css | 2 +-\n 2 files changed, 2 insertions(+), 2 deletions(-)',
          note: 'The alternative, from the same starting point: both changes are staged, but main did not move. You finish with one git commit -m "feat: dark mode".',
        },
        {
          run: 'git branch -d dark-mode',
          output:
            "error: the branch 'dark-mode' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D dark-mode'",
          note: 'After that squash commit, Git still sees dark-mode\'s commits as unmerged, because none of them is in main\'s history.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'conflicts-why',
      title: 'Why conflicts happen',
      body:
        'Git merges changes, not files. Lea changed line 1 of README.md on main and Samir changed the same line on redesign. Git cannot pick between them, so it stops and asks you. Changes to different parts of a file merge cleanly.\n\nOther conflict types: one side modified a file the other deleted (modify/delete), or both added a file with the same name (add/add).\n\nIn the file, Git writes both versions between markers. With `git config --global merge.conflictStyle zdiff3` it also shows the base between ||||||| and =======, so you see what each side actually changed.',
      diagram: {
        kind: 'code',
        title: 'README.md during the merge, zdiff3 style',
        text: '<<<<<<< HEAD\n# Nova: fast offline notes.\n||||||| e5a5e5f\n# Nova notes\n=======\n# Nova: notes for small teams.\n>>>>>>> redesign',
      },
      remember: 'Same lines changed on both sides since the base = conflict; markers show ours, base, theirs.',
      examples: [
        {
          run: 'git merge redesign',
          output:
            'Auto-merging README.md\nCONFLICT (content): Merge conflict in README.md\nAuto-merging theme.css\nCONFLICT (content): Merge conflict in theme.css\nAutomatic merge failed; fix conflicts and then commit the result.',
          note: 'Both files were changed on the same line on both sides. The merge is paused, not failed: no commit was made yet.',
        },
        {
          run: 'git status --short',
          output: 'UU README.md\nUU theme.css',
          note: 'UU = both modified. Full git status lists them under "Unmerged paths"; UD and AA mark the modify/delete and add/add cases.',
        },
        {
          run: 'cat README.md',
          output: '<<<<<<< HEAD\n# Nova: fast offline notes.\n=======\n# Nova: notes for small teams.\n>>>>>>> redesign',
          note: 'Top half: HEAD, your main (Lea\'s line). Bottom half: redesign (Samir\'s line). The diagram shows the same file with zdiff3 on.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'resolving',
      title: 'Resolving, or backing out',
      body:
        'For each conflicted file, write the content you want to ship (one side, the other, or a mix) and delete every marker line. git add marks the file resolved. When none are left, finish the merge and Git writes the merge commit.\n\nTo take one whole side of a file, check out --ours (your branch) or --theirs (the branch being merged). During a rebase the two words swap meaning, because there "ours" is the branch you replay onto.\n\nNot the right moment? `git merge --abort` puts files and index back exactly as they were before git merge. The other branch is untouched; merge it again later.',
      remember: 'Markers out, git add, git merge --continue; or git merge --abort.',
      examples: [
        {
          run: 'git checkout --theirs theme.css',
          output: 'Updated 1 path from the index',
          note: 'theme.css is generated by Samir\'s design tool, so you take his version whole instead of mixing lines.',
        },
        {
          run: 'git add README.md theme.css',
          note: 'Run after writing "# Nova: fast offline notes for small teams." in README.md with every marker line deleted. git add is what marks a file resolved.',
        },
        {
          run: 'git merge --continue',
          output: "[main fe53a0a] Merge branch 'redesign'",
          note: 'Opens your editor with the default message; save and close, and the merge commit is written.',
        },
        {
          run: 'git merge --abort',
          note: 'Later, git merge pricing stops on plans.md and the release cannot wait. Abort prints nothing; afterwards git status says "nothing to commit, working tree clean".',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'hard-conflicts',
      title: 'Binary files, lockfiles and rerere',
      body:
        'Binary files (images, PDFs, design files) cannot be merged line by line. Git keeps your version on disk and reports the conflict: pick one side, or redo the change by hand.\n\nGenerated files like package-lock.json conflict often and are pointless to edit. Take one side, run the tool that generates them (`npm install`), and add the result. `git mergetool` opens a visual three-pane tool if you prefer one.\n\nrerere ("reuse recorded resolution") remembers how you resolved a conflict and replays it when the same conflict comes back. Prevention still beats all of this: small branches, merged often, and one agreed formatter.',
      remember: 'Binary: pick a side. Lockfile: pick a side and regenerate. Repeats: rerere.',
      examples: [
        {
          run: 'git merge logo',
          output:
            'warning: Cannot merge binary files: logo.png (HEAD vs. logo)\nAuto-merging logo.png\nCONFLICT (content): Merge conflict in logo.png\nAutomatic merge failed; fix conflicts and then commit the result.',
          note: 'Samir\'s logo branch and Lea on main both changed logo.png. No markers this time: the file on disk is still your version.',
        },
        {
          run: 'git checkout --theirs logo.png',
          output: 'Updated 1 path from the index',
          note: 'Take Samir\'s logo whole, then git add logo.png. The same move works for a lockfile, followed by npm install.',
        },
        {
          run: 'git config --global rerere.enabled true',
          note: 'Turns rerere on for every repository. From now on, each resolution you commit is recorded.',
        },
        {
          run: 'git merge pricing',
          output:
            "Auto-merging plans.md\nCONFLICT (content): Merge conflict in plans.md\nResolved 'plans.md' using previous resolution.\nAutomatic merge failed; fix conflicts and then commit the result.",
          note: 'You had resolved this exact plans.md conflict once before, then redid the merge. rerere wrote your old answer into the file; review it and git add.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'branch-hygiene',
      title: 'Naming, lifetime and cleanup',
      body:
        'Name branches by purpose, in lowercase with dashes, often with a type prefix: feature/offline-sync, fix/login-crash, docs/help-typo.\n\nLong-lived branches (main, sometimes release/2.x) live forever and are protected. Short-lived branches carry one task and should last days, not months: the longer a branch lives, the further it drifts and the bigger its conflicts.\n\nAfter merging, delete the label. -d only deletes branches whose commits are all in the current branch; -D deletes regardless, and the commits then stay findable only through the reflog.',
      remember: 'Short-lived branches, clear names, -d after merging; -D only on purpose.',
      examples: [
        {
          run: 'git branch --merged main',
          output: '  dark-mode\n  export\n* main\n  search',
          note: 'Every commit of these branches is already in main. They are safe to delete.',
        },
        {
          run: 'git branch -d search export dark-mode',
          output: 'Deleted branch search (was b3206f1).\nDeleted branch export (was a355463).\nDeleted branch dark-mode (was bf6fc0a).',
          note: 'Only the labels go. The commits stay in main\'s history.',
        },
        {
          run: 'git branch -d v1-repro',
          output: "error: the branch 'v1-repro' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D v1-repro'",
          note: 'The repro commit was never merged, so -d protects it.',
        },
        {
          run: 'git branch -D v1-repro',
          output: 'Deleted branch v1-repro (was 10d62e9).',
          note: 'Support confirmed the bug, so you delete it on purpose. Note the hash: it is your way back if you change your mind.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'visual-tools',
      title: 'Seeing more: diff viewers and Git UIs',
      body:
        'Everything in this game is plain git in a terminal, and that stays the ground truth. But you will read a lot of diffs, many of them written by agents, and a better viewer helps.\n\ndelta (`brew install git-delta`, then set core.pager to delta) adds syntax colours and word-level highlights: it changes how lines look, not which lines differ. difftastic (`brew install difftastic`, command `difft`) compares the syntax instead of lines, so re-indented code no longer counts as a change. Plain Git does part of that with -w, which ignores whitespace.\n\nTerminal UIs such as tig and lazygit, and desktop apps such as GitHub Desktop or VS Code with GitLens, all run the same Git underneath. When one surprises you, `git status` and `git log --oneline --graph --all` show what really happened.',
      diagram: {
        kind: 'code',
        title: '~/.gitconfig',
        text:
          '[core]\n' +
          '    pager = delta\n' +
          '[interactive]\n' +
          '    diffFilter = delta --color-only   # git add -p in colour too\n' +
          '[delta]\n' +
          '    navigate = true                   # n and N jump between files\n' +
          '    side-by-side = true',
      },
      remember: 'A viewer changes how a diff looks; -w and difftastic change what counts as a change; the history is the same.',
      examples: [
        {
          run: 'git diff --stat',
          output: ' login.ts | 8 ++++----\n 1 file changed, 4 insertions(+), 4 deletions(-)',
          note: 'An agent re-indented login.ts from 2 to 4 spaces and also changed one call. Four changed lines, but which one matters?',
        },
        {
          run: 'git diff -w',
          output:
            'diff --git a/login.ts b/login.ts\n...\n@@ -1,6 +1,6 @@\n export function login(user) {\n     if (!user) {\n-    return guest();\n+        return guestUser();\n     }\n     return user;\n }',
          note: 'With whitespace ignored, only one real change is left: guest() became guestUser().',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Branch and merge commands',
      rows: [
        { command: 'git branch (-v, -vv, -a)', does: 'Lists branches (with tips, upstreams, remote-tracking branches).', example: 'git branch -v' },
        { command: 'git switch -c <name>', does: 'Creates a branch here and moves HEAD onto it.', example: 'git switch -c search' },
        { command: 'git switch <name> / git switch -', does: 'Moves to a branch / back to the previous one.', example: 'git switch main' },
        { command: 'git switch --detach <tag|hash>', does: 'Looks at an old commit without a branch (detached HEAD).', example: 'git switch --detach v1.0' },
        { command: 'git branch -m <new>', does: 'Renames the current branch.', example: 'git branch -m docs/help-typo' },
        { command: 'git merge-base A B', does: 'Prints the common ancestor that a merge starts from.', example: 'git merge-base main search' },
        { command: 'git merge <branch>', does: 'Fast-forwards if possible, otherwise writes a merge commit.', example: 'git merge export' },
        { command: 'git merge --no-ff / --ff-only <branch>', does: 'Always a merge commit / only a fast-forward.', example: 'git merge --no-ff --no-edit dark-mode' },
        { command: 'git merge --squash <branch>', does: 'Stages the branch\'s changes as one; you commit. Not recorded as a merge.', example: 'git merge --squash dark-mode' },
        { command: 'git merge -X ours | theirs <branch>', does: 'Merges normally but resolves conflicting hunks in favour of one side.', example: 'git merge -X ours pricing' },
        { command: 'git merge --continue / --abort', does: 'Finishes a merge after resolving / cancels it and restores the pre-merge state.', example: 'git merge --abort' },
        { command: 'git checkout --ours | --theirs <file>', does: 'During a conflict, takes one side of the whole file (then git add).', example: 'git checkout --theirs theme.css' },
        { command: 'git diff --check', does: 'Flags leftover conflict markers and whitespace errors before you commit.', example: 'git diff --check' },
        { command: 'git branch --merged / --no-merged', does: 'Branches whose commits are / are not all in the current branch.', example: 'git branch --no-merged main' },
        { command: 'git branch -d <name>', does: 'Deletes a merged branch label.', example: 'git branch -d search export dark-mode' },
        { command: 'git branch -D <name>', does: 'Deletes a branch even if unmerged.', example: 'git branch -D v1-repro', danger: true },
        { command: 'git merge -s ours <branch>', does: 'Records a merge but keeps only your side, discarding all their changes.', example: 'git merge -s ours pricing', danger: true },
        { command: 'git diff -w  /  GIT_EXTERNAL_DIFF=difft git diff', does: 'Ignore whitespace changes / compare syntax instead of lines (difftastic).', example: 'git diff -w login.ts' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Branch and merge pitfalls',
      items: [
        {
          mistake: 'You committed on main when you meant to be on your feature branch.',
          fix: 'git branch search (label the commit), then git reset --hard HEAD~1 on main if it is not pushed. Show the branch in your prompt to avoid it.',
        },
        {
          mistake: 'You committed in detached HEAD and switched away; the commit seems gone.',
          fix: 'Git printed its hash when you left. git branch v1-repro 10d62e9 (your hash). Lost the hash? git reflog lists it.',
        },
        {
          mistake: 'git switch refuses: "Your local changes to the following files would be overwritten".',
          fix: 'Commit the work, or git stash, switch, and git stash pop later.',
        },
        {
          mistake: 'You committed a file that still contains <<<<<<< and >>>>>>> lines.',
          fix: 'Fix the file and commit again. Before git add, git diff --check prints "leftover conflict marker" for each one.',
        },
        {
          mistake: 'Halfway through resolving, you are lost and the merge is a mess.',
          fix: 'git merge --abort and start over, maybe with merge.conflictStyle zdiff3 for clearer markers.',
        },
        {
          mistake: 'You used -s ours expecting "prefer my side on conflicts".',
          fix: 'That is -X ours. -s ours throws away every change from the other branch, even ones that did not conflict.',
        },
        {
          mistake: 'You hand-edited a conflicted package-lock.json.',
          fix: 'Take one side (git checkout --ours package-lock.json), run npm install, git add the regenerated file.',
        },
        {
          mistake: 'git branch -d says "not fully merged" after a squash merge.',
          fix: 'A squash merge does not record the branch as merged. Check the changes are on main, then use -D.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-who-moves',
      question: 'HEAD is attached to search. You commit. Which labels move?',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['main', 'tag: v1.0'] },
          { id: 'B', message: 'feat: search draft', parents: ['A'], lane: 'search', refs: ['HEAD → search'] },
        ],
        head: 'B',
      },
      options: [
        { id: 'a', text: 'search and main both move to the new commit.' },
        { id: 'b', text: 'Only search (and HEAD with it).' },
        { id: 'c', text: 'Only HEAD; search stays on B until you push.' },
        { id: 'd', text: 'search moves, and the tag v1.0 follows it.' },
      ],
      correct: 'b',
      explanation:
        'Committing moves the branch HEAD is attached to. main and the tag stay where they are; tags never move on their own.',
    },
    {
      id: 'q-ff',
      question: 'main is at "fix: login crash". Samir created export from there and committed once; main has nothing new. On main you run git merge export. What does Git print?',
      options: [
        { id: 'a', text: "Merge made by the 'ort' strategy." },
        { id: 'b', text: 'Updating 740a2aa..a355463, then Fast-forward.' },
        { id: 'c', text: 'fatal: Not possible to fast-forward, aborting.' },
        { id: 'd', text: 'CONFLICT (content): Merge conflict in export.ts' },
      ],
      correct: 'b',
      explanation:
        'The merge base of main and export is main\'s own tip, so Git fast-forwards: the main label slides to export\'s tip and no merge commit is made. "Merge made by" only appears when both sides have new commits (or with --no-ff).',
    },
    {
      id: 'q-three-way',
      question: 'In this graph you run git merge search on main. What is the result?',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
          { id: 'S', message: 'feat: search draft', parents: ['A'], lane: 'search', refs: ['search'] },
          { id: 'L', message: 'fix: login crash', parents: ['A'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'L',
      },
      options: [
        { id: 'a', text: 'A fast-forward of main to S, losing L.' },
        { id: 'b', text: 'A new commit M with parents L and S; main moves to M, search stays on S.' },
        { id: 'c', text: 'A new commit M on search; main is unchanged.' },
        { id: 'd', text: 'A conflict, always, because both branches changed.' },
      ],
      correct: 'b',
      explanation:
        'Both sides have commits since the base A, so Git combines them in a merge commit on the current branch (main). It conflicts only if both changed the same lines, which is not the case for search.ts and login.ts.',
    },
    {
      id: 'q-detached',
      question: 'After git switch --detach v1.0 and a commit, git status prints "HEAD detached from v1.0". What should you run before switching back to main?',
      options: [
        { id: 'a', text: 'git push' },
        { id: 'b', text: 'git switch -c v1-repro' },
        { id: 'c', text: 'git tag -d v1.0' },
        { id: 'd', text: 'Nothing: the commit is saved on v1.0.' },
      ],
      correct: 'b',
      explanation:
        'In detached HEAD no branch moves, so only HEAD reaches the new commit. Creating a branch there keeps it reachable. Tags never move, so v1.0 still points at the old commit.',
    },
    {
      id: 'q-markers',
      question: 'You run git merge redesign on main and README.md shows a conflict. Which part is Samir\'s version from redesign?',
      diagram: {
        kind: 'code',
        text: '<<<<<<< HEAD\n# Nova: fast offline notes.\n=======\n# Nova: notes for small teams.\n>>>>>>> redesign',
      },
      options: [
        { id: 'a', text: 'The line between <<<<<<< HEAD and =======.' },
        { id: 'b', text: 'The line between ======= and >>>>>>> redesign.' },
        { id: 'c', text: 'Neither: that is the merge base.' },
      ],
      correct: 'b',
      explanation:
        'The top half is HEAD, the branch you are on (main, Lea\'s change). The bottom half is the branch you are merging in. The base only appears, after |||||||, with diff3 or zdiff3.',
    },
    {
      id: 'q-x-vs-s',
      question: 'Merging pricing into main conflicts in plans.md only; pricing also adds a new file team.md. Which command keeps main\'s plans.md and still brings in team.md?',
      options: [
        { id: 'a', text: 'git merge -s ours pricing' },
        { id: 'b', text: 'git merge -X ours pricing' },
        { id: 'c', text: 'git merge --squash pricing' },
        { id: 'd', text: 'git merge --ff-only pricing' },
      ],
      correct: 'b',
      explanation:
        '-X ours resolves only the conflicting hunks in your favour and keeps every other change, so team.md arrives. -s ours ignores the other branch completely. --squash still conflicts, and --ff-only refuses because both sides moved.',
    },
    {
      id: 'q-abort',
      question: 'git merge pricing stopped with "CONFLICT (content): Merge conflict in plans.md" and the release cannot wait. You run git merge --abort. What does git status say next?',
      options: [
        { id: 'a', text: '"You have unmerged paths", until you delete the pricing branch.' },
        { id: 'b', text: '"nothing to commit, working tree clean": files and index are back to before the merge.' },
        { id: 'c', text: '"All conflicts fixed but you are still merging."' },
        { id: 'd', text: 'It lists plans.md as modified, with the markers still in it.' },
      ],
      correct: 'b',
      explanation:
        'Abort cancels the whole merge: no merge commit, no conflict state, files as before. The pricing branch is untouched, so you can merge it again later. (Commit or stash unrelated work before merging, since abort may not be able to keep it.)',
    },
    {
      id: 'q-viewer',
      question: 'An agent re-indented login.ts and changed one call. git diff --stat says 8 lines changed. Which shows you the one real change?',
      options: [
        { id: 'a', text: 'Setting delta as your pager: it highlights the changed words.' },
        { id: 'b', text: 'git diff -w, or difftastic: both ignore layout and leave the real change.' },
        { id: 'c', text: 'git diff --stat again, with a wider terminal.' },
        { id: 'd', text: 'git log -p login.ts: it shows the change commit by commit.' },
      ],
      correct: 'b',
      explanation:
        '-w tells Git to ignore whitespace when comparing, and difftastic compares the parsed code, so pure re-indentation disappears and guest() -> guestUser() stands out. delta only changes how the same lines look, --stat just counts them, and log -p prints the same line diff inside the commit.',
    },
  ],
  theoryOnly: [
    'git branch -a, -v, -vv and branch -m',
    'checkout vs switch + restore',
    'merge --ff-only and merge --squash',
    'Merge strategies (ort, -s ours) and -X ours/theirs',
    'Modify/delete and add/add conflicts',
    'diff3 / zdiff3 conflict style',
    'Merge tools (git mergetool)',
    'Binary file conflicts',
    'Lockfile conflicts',
    'Conflict prevention',
    'rerere',
    'Diff viewers and Git UIs (delta, difftastic, tig, lazygit, GitHub Desktop, VS Code + GitLens)',
    'Branch naming conventions',
    'Long-lived vs short-lived branches',
  ],
};
