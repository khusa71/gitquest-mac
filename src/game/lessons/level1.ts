/**
 * Lesson 1: Foundations. Missions: src/game/levels/level1.ts (three areas, snapshot, -am trap, diffs,
 * .gitignore, rm --cached, mv, log/show, commit messages, add -p). Guide: docs/LESSON-GUIDE.md.
 * Example output: real git 2.50.1 runs of the mission story in a temp repo (hashes and dates will differ).
 */
import type { Lesson } from '../lesson-model';

export const lesson1: Lesson = {
  levelId: 'foundations',
  title: 'Foundations: snapshots, the index and history',
  summary:
    'You will understand what a repository stores, how a file travels from your disk through the index into a commit, and how to read status, diffs and history before you commit.',
  slides: [
    {
      kind: 'concept',
      id: 'repository',
      title: 'A repository is a folder plus .git',
      body:
        'The Nova project is an ordinary folder of files. What makes it a repository is the hidden .git folder at its top: the entire history (every version of every file, compressed), the branches, HEAD, the index and the repository config.\n\nThe files you see and edit are the working directory: one version of the project laid out on disk for you to work on. Delete the working files and Git can restore them; delete .git and the history is gone.\n\n`git init` starts a new, empty history in the current folder. `git clone` copies an existing repository, history included, into a new folder.',
      diagram: {
        kind: 'code',
        title: 'nova/',
        text: 'nova/\n  a.txt  b.txt  app.ts  bug.txt   <- working directory\n  .git/\n    HEAD          which branch you are on\n    config        this repo\'s settings (--local)\n    index         the next commit, being prepared\n    objects/      every file version, tree and commit\n    refs/heads/   one small file per branch',
      },
      remember: 'Your files are a workspace; .git is the project\'s memory.',
      examples: [
        {
          run: 'cd .. && git init demo && cd demo',
          output: 'Initialized empty Git repository in /Users/alex/GitQuest/demo/.git/',
          note: 'A brand-new repository next to Nova. The folder is now a repository: everything Git knows will live in its .git folder.',
        },
        {
          run: 'touch a.txt b.txt && git status',
          output:
            'On branch main\n\nNo commits yet\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\ta.txt\n\tb.txt\n\nnothing added to commit but untracked files present (use "git add" to track)',
          note: 'Git sees the two new files but tracks neither yet. "Untracked" means not part of any commit.',
        },
        {
          run: 'git add . && git commit -m "Initial commit"',
          output:
            '[main (root-commit) 6e23f94] Initial commit\n 2 files changed, 0 insertions(+), 0 deletions(-)\n create mode 100644 a.txt\n create mode 100644 b.txt',
          note: 'The first commit. "root-commit" means it has no parent; 6e23f94 is the start of its hash (yours will differ).',
        },
        {
          run: 'cd ../nova',
          note: 'Back to the Nova repo, where the rest of the lesson runs.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'three-areas',
      title: 'The three areas',
      body:
        'Git keeps every tracked file in up to three versions. The working directory is what is on disk. The index (also called the staging area) is the next commit being prepared. HEAD is the last commit.\n\n`git add` copies a file from disk into the index. `git commit` turns the index, exactly as it is, into a new commit. Nothing on disk that you did not add goes in.\n\nThat is how you ship the sync fix in a.txt now and keep the half-done idea list in b.txt for later. `git add -p` goes one step further and stages only some of the changes inside a file.',
      diagram: {
        kind: 'areas',
        files: [
          { path: 'a.txt', disk: 'Sync: local + offline cache.', index: 'Sync: local + offline cache.', head: 'Sync: local only.' },
          { path: 'b.txt', disk: 'Ideas: sharing, dark mode, PDF export.', index: 'Ideas: dark mode, PDF export.', head: 'Ideas: dark mode, PDF export.' },
        ],
        caption: 'After git add a.txt: the next commit gets the new a.txt and the unchanged b.txt.',
      },
      remember: 'A commit photographs the index, not your disk.',
      examples: [
        {
          run: 'git status',
          output:
            'On branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   a.txt\n\tmodified:   b.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")',
          note: 'Both files changed on disk, and neither is staged yet: the index still matches HEAD.',
        },
        {
          run: 'git add a.txt',
          note: 'Prints nothing. The new a.txt is now in the index; b.txt is not.',
        },
        {
          run: 'git status -s',
          output: 'M  a.txt\n M b.txt',
          note: 'Left column is the index, right column the disk. a.txt is staged, b.txt is modified but not staged.',
        },
        {
          run: 'git commit -m "Add offline cache to sync"',
          output: '[main 54992ae] Add offline cache to sync\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: '"1 file changed": only a.txt went in. b.txt is still modified on disk, waiting for the next release.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'snapshots',
      title: 'Commits are snapshots',
      body:
        'Many tools store a file\'s first version and then a list of changes. Git stores something simpler: each commit is a snapshot of the whole project, plus the hash of its parent, the author, the date and the message.\n\nThat is cheap because each file version is stored once, under a name computed from its content. If app.ts did not change between two commits, both snapshots point to the same stored copy. Diffs are not stored at all: Git computes them by comparing two snapshots, which is why any two commits can be compared.\n\nA commit\'s own hash is computed from all of its content. Change one byte, the message or the parent, and you get a different commit. Any unambiguous prefix of the hash, like 54992ae, works in commands.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
          { id: 'B', message: 'Add offline cache to sync', parents: ['A'], lane: 'main' },
          { id: 'C', message: 'Add sharing to the ideas list', parents: ['B'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'C',
        caption: 'Each commit is a full snapshot. B changed only a.txt, so it reuses the stored app.ts, b.txt and bug.txt.',
      },
      remember: 'A commit is a photo of the whole project; a diff is computed by comparing two photos.',
      examples: [
        {
          run: 'git ls-tree HEAD~1',
          output:
            '100644 blob ce26091142e196e97fc8efe56001262060869beb\ta.txt\n100644 blob 626799f0f85326a8c1fc522db584e86cdfccd51f\tapp.ts\n100644 blob 40813e5ffb74087abe745f74d08bdbd9e0068641\tb.txt\n100644 blob 93b44a29bb87b5292d9d1c1201870d850f9247f8\tbug.txt',
          note: 'The snapshot of the initial commit: every file, each with the hash of its content.',
        },
        {
          run: 'git ls-tree HEAD',
          output:
            '100644 blob bb5e3114646c77059ad8976f10d10b907ec99fd2\ta.txt\n100644 blob 626799f0f85326a8c1fc522db584e86cdfccd51f\tapp.ts\n100644 blob 40813e5ffb74087abe745f74d08bdbd9e0068641\tb.txt\n100644 blob 93b44a29bb87b5292d9d1c1201870d850f9247f8\tbug.txt',
          note: 'The new commit lists all four files again, but only a.txt has a new hash. The other three are the same stored copies.',
        },
        {
          run: 'git cat-file -p HEAD',
          output:
            'tree e0eae804c47787d9c9e1c76eb5e8ef4158915921\nparent 72807c7922c301084823bb6941776b640c026feb\nauthor Alex Martin <alex@nova.dev> 1795597198 +0530\ncommitter Alex Martin <alex@nova.dev> 1795597198 +0530\n\nAdd offline cache to sync',
          note: 'A whole commit: its snapshot (tree), its parent, who and when, and the message. Nothing else.',
        },
        {
          run: 'git log --oneline',
          output: '54992ae (HEAD -> main) Add offline cache to sync\n72807c7 Initial commit',
          note: 'The short hashes you will type every day. git show 54992ae works as well as the full 40 characters.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'frozen-index',
      title: 'What you staged is what you commit',
      body:
        'Staging copies the file at that moment. If you edit app.ts again after `git add`, the index still holds the version you added, and status lists the file twice: staged and not staged.\n\nCommitting now records the staged version and leaves the newer one on disk. If you want the newer one in the commit, run `git add` again first.',
      diagram: {
        kind: 'before-after',
        command: 'git commit -m "Bump app.ts to v2"',
        before: { kind: 'areas', files: [{ path: 'app.ts', disk: 'v3', index: 'v2', head: 'v1' }] },
        after: { kind: 'areas', files: [{ path: 'app.ts', disk: 'v3', index: 'v2', head: 'v2' }] },
        caption: 'The commit takes v2 from the index; v3 stays on disk, still unstaged.',
      },
      remember: 'Only git add updates the index.',
      examples: [
        {
          run: 'echo "v2" > app.ts && git add app.ts && echo "v3" > app.ts',
          note: 'Stage v2, then keep editing: the disk now says v3, the index still says v2.',
        },
        {
          run: 'git status -s',
          output: 'MM app.ts',
          note: 'Two M: a staged change (v1 to v2) and a further change on disk that is not staged (v2 to v3).',
        },
        {
          run: 'git commit -m "Bump app.ts to v2"',
          output: '[main 9bd214b] Bump app.ts to v2\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'The commit is made from the index, so it records v2.',
        },
        {
          run: 'git show HEAD:app.ts',
          output: 'v2',
          note: 'Proof: the committed app.ts is v2. git status -s now prints " M app.ts": v3 is still on disk, unstaged.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'file-states',
      title: 'File states and git commit -a',
      body:
        'Every file is in one of these states. Untracked: on disk, never added. Unmodified: same as HEAD. Modified: changed on disk, not staged. Staged: the index holds a version different from HEAD. Ignored: matched by .gitignore, so Git pretends it is not there.\n\n`git commit -a` stages every change to files Git already tracks, then commits. It never picks up an untracked file: a new file always needs `git add`.\n\nRead `git status` before every add and every commit. It is free and it prevents most mistakes.',
      diagram: {
        kind: 'code',
        title: 'Reading git status -s',
        text: 'M  a.txt        staged, nothing more on disk\n M b.txt        modified, not staged\nMM app.ts       staged, and changed again on disk\nA  notes.txt    new file, staged\nR  a.txt -> sync.txt   rename, staged\n?? TODO.txt     untracked\n!! dist/        ignored (only shown with --ignored)',
      },
      remember: 'Left column = index, right column = disk; -a never adds untracked files.',
      examples: [
        {
          run: 'git status',
          output:
            'On branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   README.md\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tnotes.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")',
          note: 'README.md is tracked and modified; notes.txt is brand new. Two different states.',
        },
        {
          run: 'git commit -am "Add start command to README"',
          output: '[main 7d49a84] Add start command to README\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: '"1 file changed": -a staged the tracked README.md and skipped notes.txt.',
        },
        {
          run: 'git status -s',
          output: '?? notes.txt',
          note: 'The new file is still untracked. This is the -am trap.',
        },
        {
          run: 'git add notes.txt && git commit -m "Add meeting notes"',
          output: '[main d4c4c41] Add meeting notes\n 1 file changed, 1 insertion(+)\n create mode 100644 notes.txt',
          note: '"create mode" marks a file that enters history for the first time. The working directory is clean again.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'diffs',
      title: 'Reading a diff',
      body:
        'Each diff compares two of the three areas. `git diff` compares the disk with the index: what you changed but have not staged. `git diff --staged` (same as --cached) compares the index with HEAD: exactly what the next commit will contain. `git diff HEAD` compares the disk with the last commit, both together.\n\nIn the output, --- a/ is the before side and +++ b/ the after side. A hunk starts with @@ -line,count +line,count @@. Lines starting with - are removed, + added, a space means unchanged context.',
      remember: 'git diff = not staged yet; git diff --staged = what you are about to commit.',
      examples: [
        {
          run: 'git diff',
          output:
            'diff --git a/bug.txt b/bug.txt\nindex 93b44a2..d6a3f9f 100644\n--- a/bug.txt\n+++ b/bug.txt\n@@ -1 +1 @@\n-export function login(req) { return db.find(req.user); }\n+const DEBUG = true; export function login(req) { console.log(req); return db.find(req.user); }',
          note: 'Samir staged app.ts, so plain git diff shows only the unstaged change: someone left debug code in bug.txt.',
        },
        {
          run: 'git diff --staged',
          output: 'diff --git a/app.ts b/app.ts\nindex 29ef827..85d7a2f 100644\n--- a/app.ts\n+++ b/app.ts\n@@ -1 +1 @@\n-v3\n+v4: retry offline sync',
          note: 'Exactly what git commit will record: the sync retry, and nothing from bug.txt.',
        },
        {
          run: 'git diff --word-diff bug.txt',
          output:
            'diff --git a/bug.txt b/bug.txt\nindex 93b44a2..d6a3f9f 100644\n--- a/bug.txt\n+++ b/bug.txt\n@@ -1 +1 @@\n{+const DEBUG = true;+} export function login(req) { {+console.log(req);+} return db.find(req.user); }',
          note: 'On a long line, --word-diff marks only what changed: {+added+} and [-removed-].',
        },
        {
          run: 'git diff HEAD --stat',
          output: ' app.ts  | 2 +-\n bug.txt | 2 +-\n 2 files changed, 2 insertions(+), 2 deletions(-)',
          note: 'Disk against the last commit, staged or not, summarised per file. --name-only would list just the names.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'gitignore',
      title: '.gitignore',
      body:
        'A .gitignore lists patterns, one per line, for files Git should not see: *.log matches any log file, dist/ a folder, /build only at the top level, # starts a comment, and ! makes an exception. Commit it, so the whole team gets the rules.\n\nOne catch with exceptions: Git does not look inside an ignored folder. With logs/ ignored, !logs/keep.log does nothing; write logs/* and then !logs/keep.log.\n\nIgnoring only affects untracked files: a file that is already committed stays tracked. Patterns that are only yours, like .DS_Store, go in .git/info/exclude (one repo) or ~/.config/git/ignore (every repo).',
      diagram: {
        kind: 'code',
        title: '.gitignore',
        text: '# build output\ndist/\n# secrets\n.env\n# logs, except one\nlogs/*\n!logs/keep.log',
      },
      remember: 'Ignore build output and secrets before the first git add.',
      examples: [
        {
          run: 'git status -s',
          output: '?? .env\n?? dist/',
          note: 'The build left dist/ behind and Yanis handed you a .env with the API key. One git add . would commit both.',
        },
        {
          run: 'printf "dist/\\n.env\\n" > .gitignore',
          note: 'Write the two rules into .gitignore at the top of the repo.',
        },
        {
          run: 'git status -s',
          output: '?? .gitignore',
          note: 'dist/ and .env have vanished from status. Only the new rule file shows, and it should be committed.',
        },
        {
          run: 'git check-ignore -v .env dist/app.js',
          output: '.gitignore:2:.env\t.env\n.gitignore:1:dist/\tdist/app.js',
          note: 'File, line number and pattern that ignore each path: the way to debug "why is this file invisible?".',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'rm',
      title: 'Removing, and untracking',
      body:
        '`git rm` deletes a file from disk and stages the deletion, so the next commit removes it from the project. If the file has unstaged changes, Git refuses unless you add -f, so you do not lose work by accident.\n\n`git rm --cached` removes the file from the index only. It stays on your disk, becomes untracked, and the next commit stops tracking it. Pair it with a .gitignore line, or `git add .` brings it straight back.\n\nNeither rewrites the past: the file is still in older commits. A committed secret must be rotated.',
      diagram: {
        kind: 'before-after',
        command: 'git rm --cached .env',
        before: { kind: 'areas', files: [{ path: '.env', disk: 'API_KEY=nova-dev-4242', index: 'API_KEY=nova-dev-4242', head: 'API_KEY=nova-dev-4242' }] },
        after: { kind: 'areas', files: [{ path: '.env', disk: 'API_KEY=nova-dev-4242', index: null, head: 'API_KEY=nova-dev-4242' }] },
        caption: 'Gone from the index (the next commit), still on disk, still in the old commits.',
      },
      remember: 'git rm deletes; git rm --cached only stops tracking.',
      examples: [
        {
          run: 'git rm TODO.txt',
          output: "rm 'TODO.txt'",
          note: 'Deleted from disk and from the index. The team moved the todo list to the issue tracker.',
        },
        {
          run: 'git rm --cached .env',
          output: "rm '.env'",
          note: 'Same message, different effect: .env is out of the index but still on your disk, so the app keeps running.',
        },
        {
          run: 'git status -s',
          output: 'D  .env\nD  TODO.txt',
          note: 'Both deletions are staged. .env does not come back as ?? because .gitignore now ignores it.',
        },
        {
          run: 'git commit -m "chore: stop tracking .env, drop TODO"',
          output: '[main eff3223] chore: stop tracking .env, drop TODO\n 2 files changed, 2 deletions(-)\n delete mode 100644 .env\n delete mode 100644 TODO.txt',
          note: 'From this commit on, neither file is in the project. ls still shows .env on disk.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'mv',
      title: 'Renames are detected, not stored',
      body:
        'Git never records "renamed". `git mv a.txt sync.txt` is a plain mv plus staging both paths: one path disappears, another appears.\n\nWhen Git shows you the change, it notices that the new file has the same or similar content (50% or more by default) and reports a rename. So renaming in Finder and then running `git add -A` gives exactly the same result as `git mv`.\n\nTo follow one file\'s history across a rename, use `git log --follow -- sync.txt`.',
      remember: 'A rename is a delete plus an add that Git recognises by content.',
      examples: [
        {
          run: 'git mv a.txt sync.txt',
          note: 'Prints nothing. a.txt is renamed on disk and both sides are staged.',
        },
        {
          run: 'git mv b.txt ideas.txt',
          note: 'Same for the idea list.',
        },
        {
          run: 'git status -s',
          output: 'R  b.txt -> ideas.txt\nR  a.txt -> sync.txt',
          note: 'R in the index column: Git matched each deleted path to a new one with the same content.',
        },
        {
          run: 'git commit -m "docs: rename notes files"',
          output: '[main 0a96700] docs: rename notes files\n 2 files changed, 0 insertions(+), 0 deletions(-)\n rename b.txt => ideas.txt (100%)\n rename a.txt => sync.txt (100%)',
          note: '100% means the content is identical. Edit a file while renaming it and you would see a lower similarity.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'log-show',
      title: 'Exploring history',
      body:
        '`git log` lists commits from HEAD backwards. --oneline gives one line each, -n 5 keeps the last five, --graph draws branches and merges, and --all includes every branch, not just the current one.\n\nFilters narrow it down: --author=Ines, --since="2 weeks ago", and anything after -- is a path, so only commits that changed that path are kept.\n\n`git show` opens one commit: its message and its diff (--stat for just the file list). `git show HEAD~1:app.ts` prints a file as it was in that commit.',
      remember: 'git log to find the commit, git show to open it.',
      examples: [
        {
          run: 'git log --oneline -n 5',
          output:
            '81f2b60 (HEAD -> main) fix(sync): resolve conflicts by timestamp\n0a96700 docs: rename notes files\neff3223 chore: stop tracking .env, drop TODO\nc80700b chore: add env and todo list\nd7428ef chore: ignore build output and .env',
          note: 'The five newest commits, newest first. The top one is Ines\'s sync fix from this morning.',
        },
        {
          run: 'git log --oneline -- app.ts',
          output:
            '81f2b60 (HEAD -> main) fix(sync): resolve conflicts by timestamp\n546d879 fix(sync): retry offline sync\nf9135c4 Bump app.ts to v3\n9bd214b Bump app.ts to v2\n72807c7 Initial commit',
          note: 'Only the commits that changed app.ts. The renames and the .env cleanup are filtered out.',
        },
        {
          run: 'git show --stat HEAD',
          output:
            'commit 81f2b60f150cb19df54a14b56f627aa188732e45 (HEAD -> main)\nAuthor: Ines Bouvet <ines@nova.dev>\nDate:   Wed Nov 25 14:30:25 2026 +0530\n\n    fix(sync): resolve conflicts by timestamp\n\n app.ts | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'Who, when, why, and which files. Drop --stat to see the full diff.',
        },
        {
          run: 'git show HEAD~1:app.ts',
          output: 'v4: retry offline sync',
          note: 'app.ts as it was one commit earlier, without touching your working files.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'commit-messages',
      title: 'Commit messages, and getting help',
      body:
        'The first line is the subject: 50 characters or less, imperative ("Add offline queue", "Fix login crash"), no final period. git log --oneline and GitHub show only that line.\n\nAfter a blank line comes the body: why the change was needed and anything surprising. The diff already says what changed. Each -m adds a paragraph, and `git commit` without -m opens your editor. Many teams add a type prefix such as feat: or fix:.\n\nWhen you forget a flag, `git commit -h` prints a short summary in the terminal and `git help commit` opens the full manual.',
      diagram: {
        kind: 'code',
        title: 'A good message',
        text: 'Queue offline edits and replay them\n\nEdits made offline were lost on restart. Keep them in a\nqueue and replay them once the app is back online.',
      },
      remember: 'The diff says what changed; the message says why.',
      examples: [
        {
          run: 'git commit -m "Queue offline edits and replay them" -m "Edits made offline were lost on restart. Keep them in a queue and replay them once the app is back online."',
          output: '[main 4349cd2] Queue offline edits and replay them\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'The first -m is the subject, the second the body. Git puts the blank line between them.',
        },
        {
          run: 'git log -1',
          output:
            'commit 4349cd21f04937bf98c71529a2bef9fef2b5bfb9 (HEAD -> main)\nAuthor: Alex Martin <alex@nova.dev>\nDate:   Wed Nov 25 14:30:25 2026 +0530\n\n    Queue offline edits and replay them\n    \n    Edits made offline were lost on restart. Keep them in a queue and replay them once the app is back online.',
          note: 'The full message, subject and body. This is where a teammate finds the reason months from now.',
        },
        {
          run: 'git commit -h',
          output:
            'usage: git commit [-a | --interactive | --patch] [-s] [-v] [-u[<mode>]] [--amend]\n                  [--dry-run] [(-c | -C | --squash) <commit> | --fixup [(amend|reword):]<commit>]\n                  [-F <file> | -m <msg>] [--reset-author] [--allow-empty]\n...',
          note: 'A quick reminder of the options, right in the terminal. git help commit opens the full manual page.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'head-local-remote',
      title: 'HEAD, and local vs remote',
      body:
        'HEAD means "where you are now". Usually it points to a branch (main), and the branch points to its latest commit. Committing moves that branch forward and HEAD comes along. HEAD~1 is the commit before.\n\nEverything in this level happens in your local repository. A remote is another copy of the repository, usually on a server, with a name: origin. Your Mac also keeps origin/main, a note of where main was on origin the last time you talked to it.\n\nNothing syncs by itself. A commit stays on your Mac until you push it, and teammates\' commits stay on origin until you fetch or pull. Level 3 is all about that.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'fix(sync): resolve conflicts by timestamp', parents: [], lane: 'main' },
          { id: 'B', message: 'Queue offline edits and replay them', parents: ['A'], lane: 'main', refs: ['origin/main'] },
          { id: 'C', message: 'Add sync retry to meeting notes', parents: ['B'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'C',
        caption: 'C exists only on your Mac: origin/main shows the server still at B.',
      },
      remember: 'HEAD is where you are; origin/main is what you last saw on the server.',
      examples: [
        {
          run: 'git commit -am "Add sync retry to meeting notes"',
          output: '[main 830d691] Add sync retry to meeting notes\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'In a clone of Nova that has an origin: a new commit, made entirely on your Mac.',
        },
        {
          run: 'git status',
          output:
            'On branch main\nYour branch is ahead of \'origin/main\' by 1 commit.\n  (use "git push" to publish your local commits)\n\nnothing to commit, working tree clean',
          note: 'Git compares main with origin/main. Nobody else can see the new commit until you push.',
        },
        {
          run: 'git log --oneline -n 3',
          output:
            '830d691 (HEAD -> main) Add sync retry to meeting notes\n4349cd2 (origin/main, origin/HEAD) Queue offline edits and replay them\n81f2b60 fix(sync): resolve conflicts by timestamp',
          note: 'HEAD -> main is where you are; origin/main is one commit behind, exactly as in the diagram.',
        },
        {
          run: 'git rev-parse --short HEAD~1',
          output: '4349cd2',
          note: 'HEAD~1 names the commit before HEAD. It works anywhere a commit is expected: git show HEAD~1.',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Everyday commands',
      rows: [
        { command: 'git init / git clone <url>', does: 'Create an empty repository here / copy a whole repository with its history.', example: 'git clone https://github.com/nova/notes.git' },
        { command: 'git status (-s)', does: 'Shows the state of every changed file (short: index column, disk column).', example: 'git status -s' },
        { command: 'git add <file> / git add .', does: 'Copies a file / everything under this folder from disk into the index.', example: 'git add a.txt' },
        { command: 'git add -p', does: 'Walks through each change and asks y/n: stage only some hunks of a file.', example: 'git add -p notes.ts' },
        { command: 'git commit -m "msg"', does: 'Turns the index into a commit. Two -m make subject and body.', example: 'git commit -m "Add offline cache to sync"' },
        { command: 'git commit -am "msg"', does: 'Stages changes to tracked files, then commits. Skips untracked files.', example: 'git commit -am "Add start command to README"' },
        { command: 'git diff / git diff --staged', does: 'Disk vs index / index vs last commit.', example: 'git diff --staged' },
        { command: 'git diff --stat / --name-only / --word-diff', does: 'Summary per file / file names only / word-level changes.', example: 'git diff --word-diff bug.txt' },
        { command: 'git log --oneline --graph --all -n 5', does: 'Compact history of every branch, last five commits.', example: 'git log --oneline --graph --all -n 5' },
        { command: 'git log --author --since -- <path>', does: 'Filters history by author, date and path.', example: 'git log --oneline --author=Ines --since="2 weeks ago" -- app.ts' },
        { command: 'git show <commit> (--stat)', does: 'Message and diff of one commit (or its file list).', example: 'git show --stat HEAD' },
        { command: 'git show <commit>:<path>', does: 'Prints a file as it was in that commit.', example: 'git show HEAD~1:app.ts' },
        { command: 'git rm <file>', does: 'Deletes the file and stages the deletion.', example: 'git rm TODO.txt', danger: true },
        { command: 'git rm --cached <file>', does: 'Stops tracking a file, keeps it on disk.', example: 'git rm --cached .env' },
        { command: 'git mv <old> <new>', does: 'Renames on disk and stages the rename.', example: 'git mv a.txt sync.txt' },
        { command: 'git restore <file>', does: 'Throws away unstaged changes to a file (no undo).', example: 'git restore bug.txt', danger: true },
        { command: 'git check-ignore -v <path>', does: 'Shows which ignore rule matches a path.', example: 'git check-ignore -v .env' },
        { command: 'git help <cmd> / git <cmd> -h', does: 'Full manual / short option list.', example: 'git commit -h' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Foundation pitfalls',
      items: [
        {
          mistake: 'You edited a file after git add and committed: the commit has the old version.',
          fix: 'The index froze the version you added. git add the file again before committing (git status -s shows MM when this is about to happen).',
        },
        {
          mistake: 'git commit -am did not include your new file.',
          fix: '-a only stages files Git already tracks. git add the new file, then commit (or git commit --amend to add it to the last commit).',
        },
        {
          mistake: 'git add . staged .env, node_modules or build output.',
          fix: 'git restore --staged .env to unstage, add the pattern to .gitignore, and read git status before every commit.',
        },
        {
          mistake: 'You added .env to .gitignore but git status still shows " M .env".',
          fix: 'It is already tracked, and ignore rules only hide untracked files. git rm --cached .env, commit, and the rule takes over.',
        },
        {
          mistake: 'A secret (.env) was committed.',
          fix: 'git rm --cached stops tracking it, but it stays in past commits: rotate the key now. Rewriting history comes later.',
        },
        {
          mistake: 'git rm app.ts stops with "error: the following file has local modifications".',
          fix: 'Git protects unsaved work. Commit or restore the change first, use --cached to keep the file on disk, or -f if you really want it gone.',
        },
        {
          mistake: 'git diff shows nothing, yet git status says there are changes.',
          fix: 'They are staged. Use git diff --staged to see them.',
        },
        {
          mistake: 'A message like "stuff" or "wip" that nobody will understand in a month.',
          fix: 'If it is not pushed yet, git commit --amend rewrites it. Next time: imperative subject, blank line, the why.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-commit-index',
      question: 'With these three versions of each file, you run git commit -m "Add offline cache to sync". What does the new commit contain?',
      diagram: {
        kind: 'areas',
        files: [
          { path: 'a.txt', disk: 'Sync: local + offline cache.', index: 'Sync: local + offline cache.', head: 'Sync: local only.' },
          { path: 'b.txt', disk: 'Ideas: sharing, dark mode, PDF export.', index: 'Ideas: dark mode, PDF export.', head: 'Ideas: dark mode, PDF export.' },
        ],
      },
      options: [
        { id: 'a', text: 'The new a.txt and the new b.txt: a commit saves the files on disk.' },
        { id: 'b', text: 'The new a.txt and the old b.txt ("Ideas: dark mode, PDF export.").' },
        { id: 'c', text: 'Only a.txt: unstaged files are left out of the snapshot.' },
        { id: 'd', text: 'Nothing: you must stage b.txt too.' },
      ],
      correct: 'b',
      explanation:
        'The commit is a snapshot of the whole index. The index holds the new a.txt (added) and the old b.txt (unchanged since the last commit), so the snapshot has both files. The new b.txt stays on disk as an unstaged change.',
    },
    {
      id: 'q-mm',
      question: 'You staged app.ts, then edited it again. What does git status -s print?',
      options: [
        { id: 'a', text: 'M  app.ts' },
        { id: 'b', text: 'MM app.ts' },
        { id: 'c', text: ' M app.ts' },
        { id: 'd', text: 'UU app.ts' },
      ],
      correct: 'b',
      explanation:
        'Left column: index vs HEAD (M = staged change). Right column: disk vs index (M = a further change not staged yet). UU would be a merge conflict.',
    },
    {
      id: 'q-am',
      question: 'git status -s prints " M README.md" and "?? notes.txt". You run git commit -am "docs". What does git status -s print now?',
      options: [
        { id: 'a', text: 'Nothing: the working directory is clean.' },
        { id: 'b', text: '?? notes.txt' },
        { id: 'c', text: 'A  notes.txt' },
        { id: 'd', text: ' M README.md' },
      ],
      correct: 'b',
      explanation: '-a stages modifications and deletions of files Git already tracks. README.md went into the commit; notes.txt is untracked, so it is still there and needs an explicit git add.',
    },
    {
      id: 'q-diff-staged',
      question: 'git status -s prints "M  app.ts" and " M bug.txt". What does git diff (no options) show?',
      options: [
        { id: 'a', text: 'The change in bug.txt only.' },
        { id: 'b', text: 'The change in app.ts only.' },
        { id: 'c', text: 'Both changes.' },
        { id: 'd', text: 'Nothing until you commit.' },
      ],
      correct: 'a',
      explanation:
        'git diff compares disk with the index, so it shows only what is not staged: bug.txt. The staged app.ts change shows with git diff --staged, and git diff HEAD shows both.',
    },
    {
      id: 'q-ignore-tracked',
      question: '.env was committed last week. Today you add .env to .gitignore, commit it, and edit .env. What does git status -s print?',
      options: [
        { id: 'a', text: 'Nothing: .env is ignored now.' },
        { id: 'b', text: ' M .env' },
        { id: 'c', text: '!! .env' },
        { id: 'd', text: '?? .env' },
      ],
      correct: 'b',
      explanation:
        '.gitignore only hides untracked files. A tracked file keeps being tracked, so its changes still show, until you run git rm --cached .env and commit.',
    },
    {
      id: 'q-negation',
      question: 'Your .gitignore has two lines: logs/ and then !logs/keep.log. Does git add . pick up logs/keep.log?',
      options: [
        { id: 'a', text: 'Yes: the ! exception wins because it comes later.' },
        { id: 'b', text: 'No: Git does not look inside an ignored folder, so the exception never applies.' },
        { id: 'c', text: 'Only if you run git add -f logs.' },
        { id: 'd', text: 'Git reports an error for contradictory rules.' },
      ],
      correct: 'b',
      explanation:
        'Excluding the folder logs/ stops Git from listing anything inside it, so a later exception for a file in it has no effect. Write logs/* (the files, not the folder) followed by !logs/keep.log.',
    },
    {
      id: 'q-rename',
      question: 'You rename a.txt to sync.txt in Finder (content unchanged), then run git add -A. What does git status -s print?',
      options: [
        { id: 'a', text: 'R  a.txt -> sync.txt' },
        { id: 'b', text: 'D  a.txt, and ?? sync.txt' },
        { id: 'c', text: 'An error: renames must be done with git mv.' },
        { id: 'd', text: 'D  a.txt and A  sync.txt, which Git can never link.' },
      ],
      correct: 'a',
      explanation:
        'Git does not record renames; it detects them. With the deletion and the new file both staged and the content identical, status reports a rename, exactly as git mv would.',
    },
    {
      id: 'q-hash',
      question: 'You fix a typo in the message of your last commit (nothing else). What happens to its hash?',
      options: [
        { id: 'a', text: 'It stays the same: the files did not change.' },
        { id: 'b', text: 'It changes: the message is part of what the hash is computed from.' },
        { id: 'c', text: 'Only the short hash changes.' },
      ],
      correct: 'b',
      explanation:
        'git cat-file -p shows what a commit is made of: tree, parent, author, committer and message. The hash covers all of it, so any change produces a new commit with a new hash, which is why rewriting pushed commits causes trouble.',
    },
  ],
  theoryOnly: [
    'Repository and the .git folder',
    'git init and git clone',
    'Commit anatomy and long vs short hashes',
    'HEAD, and local vs remote',
    'git diff HEAD, git diff <branch>, --name-only, --word-diff',
    'git log --graph --all, --author, --since, --follow',
    '.gitignore negation, per-folder files and templates',
    'core.excludesFile and .git/info/exclude',
    'git help and -h',
  ],
};
