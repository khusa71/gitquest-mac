import type { Lesson } from '../lesson-model';

/** Level 6 lesson: advanced features and internals. Missions: src/game/levels/level6.ts. */
export const lesson6: Lesson = {
  levelId: 'advanced',
  title: 'Advanced and internals',
  summary:
    'You will see how Git stores everything as hashed objects, and use the tools built on top of that: worktrees, hooks, attributes, submodules, large-repo options, signing, trailers and notes.',
  slides: [
    {
      kind: 'concept',
      id: 'objects',
      title: 'Four kinds of objects',
      body:
        'Everything Git stores lives in `.git/objects`, named by the hash of its content. A blob is the full content of one file, with no name and no history. A tree is a folder listing: names, modes and the hashes of blobs and subtrees. A commit points to one tree (the whole snapshot), its parents, the author and the message. An annotated tag points to a commit with a tagger and a message.\n\n' +
        'Because the name comes from the content, identical files are stored once, and changing one byte changes the blob hash, then the tree hash, then the commit hash. That chain is why history cannot be edited silently.\n\n' +
        'Lea saved her manifesto with `git hash-object -w draft.md` and then deleted the file. The blob is still in the object store, whole, and you can read it by its hash.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'commit', label: 'commit 19acdb0', detail: 'tree f9d009f, parent 4c04beb, "chore: normalize line endings"', row: 0 },
          { id: 'tree', label: 'tree f9d009f', detail: '.gitattributes, README.md, app.ts, editor.ts, sync.ts', row: 0 },
          { id: 'app', label: 'blob e7ccd0b', detail: 'app.ts, the whole file', row: 0 },
          { id: 'sync', label: 'blob de985c5', detail: 'sync.ts, the whole file', row: 1 },
          { id: 'draft', label: 'blob d1f56ed', detail: "Lea's draft: no tree points to it yet", row: 1 },
        ],
        edges: [
          { from: 'commit', to: 'tree' },
          { from: 'tree', to: 'app' },
          { from: 'tree', to: 'sync' },
        ],
        caption: 'A commit is a snapshot: one tree of full files, not a list of differences.',
      },
      examples: [
        { run: 'git cat-file -t d1f56ed', output: 'blob', note: 'Seven characters of the hash are enough. The object is a blob: file content, nothing else.' },
        {
          run: 'git cat-file -p d1f56ed',
          output: 'Nova manifesto: your notes stay on your Mac. Sync is optional, export is always free.',
          note: 'The whole file, not a diff. There is no file name in it: names live in trees.',
        },
        {
          run: 'git cat-file -p HEAD',
          output:
            'tree f9d009fbad1344ed359ca5a9b93fdc5f2359b1ac\n' +
            'parent 4c04bebb9b0507a869b1d5ba02d65001ff59a90d\n' +
            'author Alex Martin <alex@nova.dev> 1795597247 +0530\n' +
            'committer Alex Martin <alex@nova.dev> 1795597247 +0530\n\n' +
            'chore: normalize line endings',
          note: 'A commit is a few lines of text: one tree for the snapshot, the parent commit, who and when, then the message.',
        },
        {
          run: 'git ls-tree HEAD',
          output:
            '100644 blob 6313b56c57848efce05faa7aa7e901ccfc2886ea\t.gitattributes\n' +
            '100644 blob d5330bece6cc7fefbee80edc1e5ae18b48f63ea2\tREADME.md\n' +
            '100644 blob e7ccd0bb65a0ca51ca65704e39978a88fe6b06f1\tapp.ts\n' +
            '100644 blob 6fd771a11b074752d1109732bc904986acbbdf78\teditor.ts\n' +
            '100644 blob de985c5807461692ad0a19ce7564822587058d59\tsync.ts',
          note: 'The root tree of HEAD: mode, type, hash and name per file. draft.md is not listed, so restore it with git cat-file -p d1f56ed > draft.md and commit it.',
        },
      ],
      remember: 'blob = file content, tree = folder, commit = snapshot + parents, all named by hash.',
    },
    {
      kind: 'concept',
      id: 'refs-and-index',
      title: 'Refs, HEAD and the index file',
      body:
        'Objects never change; refs are the movable part. A branch is a ref such as `refs/heads/main` that holds one commit hash. `.git/HEAD` usually holds `ref: refs/heads/main`, which is how Git knows your current branch; in detached HEAD it holds a hash directly. Tags live under `refs/tags`, remote-tracking branches under `refs/remotes/origin`.\n\n' +
        'Refs may be loose files under `.git/refs` or lines in `.git/packed-refs` after garbage collection, so ask Git instead of reading files: `git show-ref` and `git rev-parse` work in every case.\n\n' +
        'The index is a binary file, `.git/index`: every tracked path with its mode and blob hash (plus timestamps so `git status` can skip unchanged files). It is the next commit\'s tree, waiting.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'head', label: 'HEAD', detail: 'ref: refs/heads/main', row: 0 },
          { id: 'main', label: 'refs/heads/main', detail: '79ee960', row: 0 },
          { id: 'commit', label: 'commit 79ee960', detail: 'docs: restore the manifesto draft', row: 0 },
          { id: 'hotfix', label: 'refs/heads/hotfix', detail: '6b3cde1 fix: app title', row: 1 },
          { id: 'index', label: '.git/index', detail: '6 paths with blob hashes: the next tree', row: 1 },
        ],
        edges: [
          { from: 'head', to: 'main' },
          { from: 'main', to: 'commit' },
        ],
      },
      examples: [
        { run: 'cat .git/HEAD', output: 'ref: refs/heads/main', note: 'HEAD does not hold a hash, it names a branch. Committing moves main, and HEAD follows.' },
        {
          run: 'git show-ref',
          output: '6b3cde11cebcafa42904a326631ffe52ead3cd8a refs/heads/hotfix\n79ee96065e1bbc31041b7d3e942b2047d4d46d52 refs/heads/main',
          note: 'Each branch is one line: a commit hash and a name. The hotfix branch from the worktree mission is still here.',
        },
        {
          run: 'git ls-files -s',
          output:
            '100644 6313b56c57848efce05faa7aa7e901ccfc2886ea 0\t.gitattributes\n' +
            '100644 d5330bece6cc7fefbee80edc1e5ae18b48f63ea2 0\tREADME.md\n' +
            '100644 e7ccd0bb65a0ca51ca65704e39978a88fe6b06f1 0\tapp.ts\n' +
            '100644 d1f56edc3f083e3a8b4f8087e8bcc16ccaad213c 0\tdraft.md\n' +
            '100644 6fd771a11b074752d1109732bc904986acbbdf78 0\teditor.ts\n' +
            '100644 de985c5807461692ad0a19ce7564822587058d59 0\tsync.ts',
          note: 'The index after restoring the draft: draft.md points to the very blob d1f56ed Lea saved. The 0 is the stage number; during a conflict you see 1, 2 and 3.',
        },
      ],
      remember: 'Objects never change; refs are names that point at them; the index is the next tree.',
    },
    {
      kind: 'concept',
      id: 'packs',
      title: 'Packfiles, garbage collection and hashes',
      body:
        'New objects are written loose, one compressed file each, such as `.git/objects/d1/f56edc...`. From time to time Git packs them into one `.pack` file, storing similar objects as deltas. So the model is full snapshots while the disk holds compressed deltas: you get both clarity and small repositories.\n\n' +
        'An object that no ref or reflog entry reaches is dangling. `git gc` deletes such objects only after a grace period (two weeks by default), which is what makes reflog and `git fsck` rescues possible. For big repositories `git maintenance start` schedules this in the background.\n\n' +
        'Hashes are SHA-1 today, hardened against the known collision attack. Git also supports SHA-256 repositories (`git init --object-format=sha256`), but hosting support is still catching up, so nearly every repository you meet is SHA-1.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'loose', label: 'Loose objects', detail: '.git/objects/d1/f56edc...', row: 0 },
          { id: 'pack', label: 'Packfile', detail: '.pack + .idx, deltas', row: 0 },
          { id: 'dangling', label: 'Dangling objects', detail: 'kept during the grace period', row: 1 },
          { id: 'pruned', label: 'Pruned', detail: 'gone for good', row: 1 },
        ],
        edges: [
          { from: 'loose', to: 'pack', label: 'git gc' },
          { from: 'dangling', to: 'pruned', label: 'git gc after expiry' },
        ],
      },
      examples: [
        {
          run: 'git fsck --dangling',
          output: 'dangling blob d1f56edc3f083e3a8b4f8087e8bcc16ccaad213c',
          note: "Before the restore, Lea's draft is dangling: nothing points to it. A later gc would delete it, so recover such things soon.",
        },
        {
          run: 'git count-objects -vH',
          output: 'count: 22\nsize: 88.00 KiB\nin-pack: 0\npacks: 0\nsize-pack: 0 bytes\nprune-packable: 0\ngarbage: 0\nsize-garbage: 0 bytes',
          note: 'Every object is still loose: 22 small files taking 88 KiB.',
        },
        { run: 'git gc', note: 'Prints nothing here. It packs objects and refs, and prunes only what is unreachable and past the grace period.' },
        {
          run: 'git count-objects -vH',
          output: 'count: 0\nsize: 0 bytes\nin-pack: 24\npacks: 1\nsize-pack: 3.66 KiB\nprune-packable: 0\ngarbage: 0\nsize-garbage: 0 bytes',
          note: 'One pack of 3.66 KiB now holds all 24 objects (the restore commit added two). The refs moved into .git/packed-refs too, yet git show-ref lists them as before.',
        },
      ],
      remember: 'Snapshots in the model, deltas on disk; gc only deletes what nothing can reach.',
    },
    {
      kind: 'concept',
      id: 'worktrees',
      title: 'Worktrees: one repository, several folders',
      body:
        'A worktree is a second folder attached to the same repository, with its own branch checked out. Each worktree has its own HEAD, index and files; all of them share the objects, branches, tags, stash and config. A commit made in one is instantly visible from the others.\n\n' +
        'A branch can be checked out in only one worktree at a time, and untracked files such as `.env` or `node_modules` are not copied into the new folder. Removing a worktree deletes the folder; the branch and its commits stay.\n\n' +
        'Compared with the alternatives: stash parks work in the one folder you have, and a second clone duplicates every object and needs push and fetch to sync. A worktree is a second desk on the same repository, ideal for an urgent fix.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'git', label: 'nova/.git', detail: 'shared objects, branches, stash', row: 0 },
          { id: 'main', label: 'nova/', detail: 'main, editor.ts half done', row: 0 },
          { id: 'hot', label: 'nova-hotfix/', detail: 'hotfix, app.ts title fix', row: 1 },
        ],
        edges: [
          { from: 'git', to: 'main', label: 'main worktree' },
          { from: 'git', to: 'hot', label: 'git worktree add' },
        ],
        caption: 'The WIP in nova/ is never touched while you fix and commit in nova-hotfix/.',
      },
      examples: [
        {
          run: 'git worktree add ../nova-hotfix -b hotfix',
          output: "Preparing worktree (new branch 'hotfix')\nHEAD is now at cb716b0 Initial commit",
          note: 'A new folder next to nova, on a new branch hotfix started from your current commit. Your editor.ts WIP stays where it is.',
        },
        {
          run: 'git worktree list',
          output: '/Users/alex/GitQuest/nova         cb716b0 [main]\n/Users/alex/GitQuest/nova-hotfix  cb716b0 [hotfix]',
          note: 'Two folders, one repository, each on its own branch.',
        },
        {
          run: 'git -C ../nova-hotfix commit -am "fix: app title"',
          output: '[hotfix 6b3cde1] fix: app title\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'After fixing app.ts in ../nova-hotfix, -C runs the commit in that folder. The commit lands on hotfix, not main.',
        },
        {
          run: 'git worktree remove ../nova-hotfix',
          note: 'Prints nothing. The folder is gone, git branch -v still shows hotfix at 6b3cde1, and git status --short in nova still shows your editor.ts change.',
        },
      ],
      remember: 'Need another branch right now? A worktree, not a stash or a second clone.',
    },
    {
      kind: 'concept',
      id: 'hooks',
      title: 'Hooks and secret scanners',
      body:
        'A hook is an executable file in `.git/hooks` named after an event: `pre-commit` runs before a commit is made, `commit-msg` can check the message, `pre-push` runs before a push. A non-zero exit from a pre- hook cancels the operation. The file needs the exact event name (no `.sample`) and `chmod +x`.\n\n' +
        '`.git/hooks` is never committed or cloned. Teams commit a folder and point Git at it with `git config core.hooksPath .githooks`, or use a hook manager (the pre-commit framework, Husky, lefthook) so everyone runs the same checks.\n\n' +
        'A grep only catches words you thought of. Secret scanners such as gitleaks and trufflehog know hundreds of token formats: list gitleaks in `.pre-commit-config.yaml`, run `pre-commit install` once, and every commit is scanned. Scan old history with `gitleaks git`, and rotate any real hit first.\n\n' +
        'Hooks guard your machine, not the repository: `git commit --no-verify` skips them. Enforce on the server instead: the same scanner in CI, pre-receive hooks on a self-hosted server, and on GitHub rulesets and push protection.',
      diagram: {
        kind: 'code',
        title: '.git/hooks/pre-commit (chmod +x)',
        text:
          '#!/bin/sh\n' +
          "if git diff --cached -U0 | grep '^+' | grep -qE 'TODO|API_KEY'; then\n" +
          "  echo 'pre-commit: remove the TODO or API_KEY before committing.' >&2\n" +
          '  exit 1\n' +
          'fi',
      },
      examples: [
        {
          run: "git diff --cached -U0 | grep '^+'",
          output: "+++ b/sync.ts\n+export const sync = () => queue.flush();\n+// TODO: drop the debug key\n+export const API_KEY = 'sk-live-4242';",
          note: 'The lines the hook inspects: only what is staged and added. Two of them are what it must stop.',
        },
        {
          run: 'git commit -m "feat(sync): flush the offline queue"',
          output: 'pre-commit: remove the TODO or API_KEY before committing.',
          note: 'The hook exited 1, so no commit was made. git log is unchanged and sync.ts is still staged.',
        },
        {
          run: 'git hook run pre-commit',
          output: 'pre-commit: remove the TODO or API_KEY before committing.',
          note: 'Runs the hook on its own, without trying to commit: a quick way to test it.',
        },
        {
          run: 'git commit -m "feat(sync): flush the offline queue"',
          output: '[main 4c04beb] feat(sync): flush the offline queue\n 1 file changed, 1 insertion(+)\n create mode 100644 sync.ts',
          note: 'After deleting the two lines and running git add sync.ts again, the hook passes and the clean file is committed.',
        },
      ],
      remember: 'Hooks guard your machine; CI and the server guard the repository.',
    },
    {
      kind: 'concept',
      id: 'attributes',
      title: '.gitattributes and the file system',
      body:
        '`.gitattributes` is committed, so its rules apply to every clone. `* text=auto eol=lf` stores text with LF in the repository and writes LF on every OS, which ends the "every line changed" diffs caused by CRLF editors. Other common lines: `*.png binary`, `package-lock.json -diff`, `*.psd filter=lfs diff=lfs merge=lfs -text`.\n\n' +
        'macOS disks are case-insensitive by default, Linux is not: `Editor.ts` and `editor.ts` are one file on your Mac and two in CI. Rename case with `git mv` so Git records it.\n\n' +
        'Git tracks one permission only, the executable bit (mode 100755 or 100644). Symlinks are stored as a small blob holding the target path (mode 120000).',
      diagram: {
        kind: 'code',
        title: '.gitattributes',
        text: '* text=auto eol=lf\n*.bat text eol=crlf\n*.png binary\npackage-lock.json -diff\n*.psd filter=lfs diff=lfs merge=lfs -text',
      },
      examples: [
        {
          run: 'git ls-files --eol sync.ts',
          output: 'i/crlf  w/crlf  attr/                 \tsync.ts',
          note: 'Say Yanis had already committed sync.ts with CRLF: i/ is the index, w/ your folder, attr/ the rules (none yet).',
        },
        { run: 'echo "* text=auto eol=lf" > .gitattributes', note: 'One rule for every file: detect text, store LF, write LF.' },
        {
          run: 'git add --renormalize .',
          note: 'Prints nothing. It re-stages tracked files through the new rule, so the CRLF copy of sync.ts is staged again with LF.',
        },
        {
          run: 'git status --short',
          output: 'M  sync.ts\n?? .gitattributes',
          note: 'sync.ts now differs only by its line endings. Commit it together with .gitattributes, and the CRLF diffs stop for everyone.',
        },
      ],
      remember: 'Per-machine config is a wish; a committed .gitattributes is a rule.',
    },
    {
      kind: 'concept',
      id: 'config',
      title: 'Config worth setting once',
      body:
        'Config has levels: `--global` (your user file) applies to every repository, and a repository\'s own `.git/config` (the default, local level) overrides it. `--show-scope` tells you where a value comes from.\n\n' +
        'A handful of settings remove daily friction: pull rebases instead of merging, fetch prunes deleted remote branches, rerere remembers how you resolved a conflict and reapplies it when the same conflict comes back, and the histogram diff is more readable for moved code.',
      diagram: {
        kind: 'code',
        title: '~/.gitconfig',
        text:
          '[pull]\n    rebase = true            # pull = fetch + rebase\n' +
          '[fetch]\n    prune = true             # drop deleted remote branches\n' +
          '[rerere]\n    enabled = true           # reuse recorded conflict resolutions\n' +
          '[diff]\n    algorithm = histogram\n' +
          '[merge]\n    conflictStyle = zdiff3   # show the base version in conflicts\n' +
          '[push]\n    autoSetupRemote = true   # first push sets the upstream',
      },
      examples: [
        { run: 'git config --global pull.rebase true', note: 'Prints nothing. Every repository on this Mac now rebases on pull, unless it says otherwise.' },
        { run: 'git config --global rerere.enabled true', note: 'Prints nothing. From now on Git records each conflict resolution you commit.' },
        {
          run: 'git config --show-scope --get-regexp "^(pull|fetch|rerere)"',
          output: 'global\tpull.rebase true\nglobal\tfetch.prune true\nglobal\trerere.enabled true',
          note: 'All three come from the global file (fetch.prune was set the same way).',
        },
        {
          run: 'git config --show-scope --get pull.rebase',
          output: 'local\tfalse',
          note: 'After git config pull.rebase false inside nova, the local value wins for this repository only.',
        },
      ],
      remember: 'Configure the defaults once instead of typing flags forever.',
    },
    {
      kind: 'concept',
      id: 'submodules',
      title: 'Submodules, subtrees and monorepos',
      body:
        'A submodule is another repository mounted at a path. The parent records the URL in `.gitmodules` and, in its tree, a gitlink: one exact commit of the other repository (mode 160000). The parent never stores the icon files themselves. A plain `git add` of a nested repository stores only the gitlink, with no URL, and Git warns about an embedded repository.\n\n' +
        'Teammates clone with `--recurse-submodules`, or run `git submodule update --init --recursive` after a normal clone. To move to newer icons, update inside icons/ and commit the new pointer in the parent. Since git 2.38.1, a submodule from a local path or `file://` URL is refused unless you allow it for one command with `git -c protocol.file.allow=always`.\n\n' +
        'A subtree (`git subtree add --prefix=icons`) copies the other project\'s files into your history instead: nothing extra for cloners, but syncing back is manual. A monorepo keeps many projects in one repository and relies on CODEOWNERS, sparse-checkout and path-filtered CI.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'nova', label: 'nova repo', detail: '.gitmodules: icons -> https://git.nova.example/icons.git', row: 0 },
          { id: 'link', label: 'gitlink icons', detail: 'mode 160000, commit 4f46e8c', row: 0 },
          { id: 'icons', label: 'icons repo', detail: 'its own history: "Icon set v1"', row: 0 },
        ],
        edges: [
          { from: 'nova', to: 'link', label: 'tree entry' },
          { from: 'link', to: 'icons', label: 'exact commit' },
        ],
      },
      examples: [
        { run: 'git status --short', output: '?? icons/', note: "Lea's cloned icon set is just an untracked folder to nova." },
        {
          run: 'git submodule add https://git.nova.example/icons.git icons',
          output: "Adding existing repo at 'icons' to the index",
          note: 'icons/ already holds a repository, so nothing is downloaded: Git stages .gitmodules with the URL and the pointer.',
        },
        {
          run: 'git commit -m "chore: add icons submodule"',
          output: '[main 058c817] chore: add icons submodule\n 2 files changed, 4 insertions(+)\n create mode 100644 .gitmodules\n create mode 160000 icons',
          note: 'Mode 160000 is the gitlink: icons is recorded as a commit, not as files.',
        },
        {
          run: 'git ls-tree HEAD icons',
          output: '160000 commit 4f46e8cfb92675085ee93708665d641530d2eb98\ticons',
          note: 'The tree entry names one commit of the icons repository. Everyone who clones nova gets exactly that version.',
        },
      ],
      remember: 'A submodule is a pointer to one commit of another repo, plus its URL.',
    },
    {
      kind: 'concept',
      id: 'big-repos',
      title: 'Big repositories',
      body:
        'A shallow clone (`--depth 1`) fetches only recent commits: fast for CI, but log, blame and merge-base stop at the cut. A partial clone (`--filter=blob:none`) fetches every commit and tree but downloads file contents only when a checkout needs them, so history commands still work.\n\n' +
        'Sparse-checkout limits which folders appear on disk, such as `git sparse-checkout set apps/web` in a monorepo. Combined with a partial clone, you download and see only the part you work on.\n\n' +
        'Git LFS keeps large binaries out of the object store: `git lfs track "*.psd"` writes an attribute, the repository stores a small pointer file, and the content lives on the LFS server. Plain history would keep every version of a big file forever.',
      examples: [
        {
          run: 'git clone --depth 1 "file://$PWD" ../nova-ci',
          output: "Cloning into '../nova-ci'...",
          note: 'A CI-style clone of Nova with only the latest commit, next to the repo. The file:// URL makes Git clone the way it would from a server (a plain path ignores --depth).',
        },
        {
          run: 'git -C ../nova-ci log --oneline',
          output: '058c817 (grafted, HEAD -> main, origin/main, origin/HEAD) chore: add icons submodule',
          note: 'One commit, marked grafted: Git knows history continues but does not have it. blame and log stop here.',
        },
        { run: 'git -C ../nova-ci fetch --unshallow', note: 'Prints nothing here. It downloads the rest of the history.' },
        {
          run: 'git -C ../nova-ci log --oneline',
          output:
            '058c817 (HEAD -> main, origin/main, origin/HEAD) chore: add icons submodule\n' +
            '148e4b3 fix(tags): sort with localeCompare\n' +
            '5cb0d77 feat(tags): sort note tags\n' +
            '...\n' +
            'cb716b0 Initial commit',
          note: 'The graft is gone and the full history is back, down to the initial commit.',
        },
      ],
      remember: 'Shallow cuts history, partial defers contents, sparse hides folders, LFS moves binaries out.',
    },
    {
      kind: 'concept',
      id: 'signing-trailers',
      title: 'Signing, trailers and .mailmap',
      body:
        'Anyone can set user.name to "Lea". A signature proves a commit came from a key you hold. With SSH keys: `git config gpg.format ssh`, `git config user.signingkey ~/.ssh/id_ed25519.pub`, then `git commit -S` (or `commit.gpgsign true`). Upload the key to GitHub as a signing key and your commits show Verified; vigilant mode also flags unsigned commits that claim to be yours.\n\n' +
        'Trailers are `Key: value` lines in the last paragraph of a message, read by tools as data. `git commit -s` adds `Signed-off-by:`, a statement that you may contribute the code (the DCO), not a cryptographic signature. GitHub reads `Co-authored-by:` to credit a pair partner.\n\n' +
        'A committed `.mailmap` maps old names and emails to one identity, so `git shortlog` and `git blame` stop listing the same person twice.',
      diagram: {
        kind: 'code',
        title: '.mailmap',
        text: 'Ines Bouvet <ines@nova.dev> <ines.b@old-mail.example>\nSamir Haddad <samir@nova.dev> Samir <samir@laptop.local>',
      },
      examples: [
        {
          run: 'git commit -s -m "feat(tags): sort note tags" -m "Co-authored-by: Ines Bouvet <ines@nova.dev>"',
          output: '[main 5cb0d77] feat(tags): sort note tags\n 1 file changed, 1 insertion(+)\n create mode 100644 tags.ts',
          note: 'The second -m makes a new paragraph, the trailer block. -s appends your Signed-off-by to it.',
        },
        {
          run: 'git log -1 --format=%B',
          output: 'feat(tags): sort note tags\n\nCo-authored-by: Ines Bouvet <ines@nova.dev>\nSigned-off-by: Alex Martin <alex@nova.dev>',
          note: 'Both trailers sit at the end of the message, where GitHub and other tools look for them.',
        },
        {
          run: 'git commit -S -m "fix(tags): sort with localeCompare"',
          output: '[main 148e4b3] fix(tags): sort with localeCompare\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'Capital -S signs with the SSH key from user.signingkey. The output looks the same; the signature is inside the commit.',
        },
        {
          run: 'git log --format="%h %G? %s" -2',
          output: '148e4b3 G fix(tags): sort with localeCompare\n5cb0d77 N feat(tags): sort note tags',
          note: 'G = good signature, N = no signature. The Signed-off-by line did not sign anything.',
        },
      ],
      remember: 'Signed (-S, key) proves identity; Signed-off-by (-s, text) is only a statement.',
    },
    {
      kind: 'concept',
      id: 'rare-tools',
      title: 'Notes, patches and other rare tools',
      body:
        'A note attaches text to a commit without changing its hash. Notes live in their own ref, `refs/notes/commits`, and are not pushed unless you push that ref: `git push origin refs/notes/commits`.\n\n' +
        'Commits can also travel without a remote. `git format-patch` writes commits as `.patch` files that `git am` applies with the original author (`git apply` applies a plain diff without committing). `git bundle` packs a repository into one file you can clone from. `git archive` exports a snapshot without `.git`.\n\n' +
        '`git replace` makes Git show one object in place of another locally, mostly for history surgery. `git switch --orphan gh-pages` starts a branch with no parent and an empty folder, for content that shares no history with main.',
      diagram: {
        kind: 'flow',
        nodes: [
          { id: 'main', label: 'main', detail: 'ca7779d perf(search): query the index', row: 0 },
          { id: 'notes', label: 'refs/notes/commits', detail: 'its own history of notes', row: 1 },
          { id: 'note', label: 'note', detail: 'QA: passed on macOS 15', row: 1 },
        ],
        edges: [
          { from: 'notes', to: 'note' },
          { from: 'note', to: 'main', label: 'annotates' },
        ],
        caption: 'The note points at the commit; the commit knows nothing about it, so its hash stays ca7779d.',
      },
      examples: [
        { run: 'git notes add -m "QA: passed on macOS 15" HEAD', note: "Prints nothing. Samir's commit was ca7779d before, and git rev-parse --short HEAD still prints ca7779d." },
        {
          run: 'git log --oneline --notes -1',
          output: 'ca7779d (HEAD -> main) perf(search): query the index\nNotes:\n    QA: passed on macOS 15',
          note: "The note shows under the message. Everyone who already has ca7779d keeps the same commit; only those who fetch the notes ref see Ines's QA result.",
        },
        {
          run: 'git format-patch -1 HEAD',
          output: '0001-perf-search-query-the-index.patch',
          note: 'The last commit as an email-style file. Someone without access to origin can apply it with git am 0001-perf-search-query-the-index.patch.',
        },
        { run: 'git bundle create nova.bundle --all', note: 'Prints nothing. nova.bundle holds every branch; git clone nova.bundle nova-copy works offline.' },
      ],
      remember: 'Notes annotate without rewriting; patches and bundles move commits without a remote.',
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'Advanced commands',
      rows: [
        { command: 'git cat-file -t / -p <hash>', does: 'Type / content of any object.', example: 'git cat-file -p d1f56ed' },
        { command: 'git ls-tree HEAD', does: 'List the root tree of a commit.', example: 'git ls-tree HEAD draft.md' },
        { command: 'git hash-object -w <file>', does: 'Store a file as a blob and print its hash.', example: 'git hash-object -w draft.md' },
        { command: 'git ls-files -s / --eol', does: 'Show the index: mode, blob hash, path / line endings.', example: 'git ls-files --eol sync.ts' },
        { command: 'git show-ref / git rev-parse', does: 'List refs / resolve a name to a hash, wherever refs are stored.', example: 'git rev-parse main' },
        { command: 'git fsck --dangling', does: 'List objects nothing points to.', example: 'git fsck --dangling' },
        { command: 'git count-objects -vH', does: 'Loose and packed object sizes.', example: 'git count-objects -vH' },
        { command: 'git gc / git maintenance start', does: 'Pack objects and prune unreachable ones / schedule it.', example: 'git maintenance start' },
        { command: 'git worktree add <path> -b <branch>', does: 'New folder with a new branch, same repository.', example: 'git worktree add ../nova-hotfix -b hotfix' },
        { command: 'git worktree list / remove / prune / lock', does: 'Manage worktrees.', example: 'git worktree remove ../nova-hotfix' },
        { command: 'chmod +x .git/hooks/pre-commit', does: 'Activate a hook.', example: 'chmod +x .git/hooks/pre-commit' },
        { command: 'git hook run <hook>', does: 'Run a hook by hand to test it.', example: 'git hook run pre-commit' },
        { command: 'git config core.hooksPath <dir>', does: 'Use a committed hooks folder.', example: 'git config core.hooksPath .githooks' },
        { command: 'git commit --no-verify', does: 'Skip pre-commit and commit-msg hooks.', example: 'git commit --no-verify -m "wip: sync"', danger: true },
        { command: 'git check-attr <attr> -- <file>', does: 'Which .gitattributes rules apply to a file.', example: 'git check-attr text eol -- sync.ts' },
        { command: 'git add --renormalize .', does: 'Re-apply .gitattributes line endings to tracked files.', example: 'git add --renormalize .' },
        { command: 'git mv <old> <new>', does: 'Rename, including a case-only rename on macOS.', example: 'git mv editor.ts Editor.ts' },
        { command: 'git update-index --chmod=+x <file>', does: 'Set the executable bit in the index.', example: 'git update-index --chmod=+x .githooks/pre-commit' },
        { command: 'git config --show-scope --get <key>', does: 'A value and the level it comes from.', example: 'git config --show-scope --get pull.rebase' },
        { command: 'git submodule add <url> <path>', does: 'Mount another repository at one pinned commit.', example: 'git submodule add https://git.nova.example/icons.git icons' },
        { command: 'git submodule update --init --recursive', does: 'Fetch and check out submodules after a clone.', example: 'git submodule update --init --recursive' },
        { command: 'git clone --depth 1 / --filter=blob:none', does: 'Shallow clone / partial clone.', example: 'git clone --depth 1 https://git.nova.example/nova.git nova-ci' },
        { command: 'git sparse-checkout set <dir>', does: 'Only check out some folders.', example: 'git sparse-checkout set apps/web' },
        { command: 'git lfs track "<pattern>"', does: 'Store matching files with Git LFS.', example: 'git lfs track "*.psd"' },
        { command: 'git commit -S / -s', does: 'Sign cryptographically / add a Signed-off-by trailer.', example: 'git commit -S -m "fix(tags): sort with localeCompare"' },
        {
          command: 'git commit --trailer "Key: value"',
          does: 'Add a trailer.',
          example: 'git commit -s -m "feat(tags): sort tags" --trailer "Co-authored-by: Ines Bouvet <ines@nova.dev>"',
        },
        { command: 'git notes add -m "text" <commit>', does: 'Attach a note without changing the commit.', example: 'git notes add -m "QA: passed on macOS 15" HEAD' },
        { command: 'git format-patch / am / apply', does: 'Export commits as patches / apply as commits / apply a diff.', example: 'git format-patch -1 HEAD' },
        { command: 'git bundle create <file> --all', does: 'A whole repository in one file.', example: 'git bundle create nova.bundle --all' },
        { command: 'git archive --format=zip -o <file> HEAD', does: 'Export a snapshot without .git.', example: 'git archive --format=zip -o nova.zip HEAD' },
        { command: 'git switch --orphan <branch>', does: 'Start a branch with no history.', example: 'git switch --orphan gh-pages' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'Advanced mistakes and the way out',
      items: [
        {
          mistake: "\"fatal: 'hotfix' is already used by worktree at '/Users/alex/GitQuest/nova-hotfix'\" when switching.",
          fix: 'A branch can be checked out in one worktree only. Work in that folder, or git worktree remove it first.',
        },
        {
          mistake: 'Deleted a worktree folder with rm -rf, and git worktree list still shows it.',
          fix: 'git worktree prune cleans up the stale entry.',
        },
        {
          mistake: "The commit went through and printed \"hint: The '.git/hooks/pre-commit' hook was ignored because it's not set as executable.\"",
          fix: 'chmod +x .git/hooks/pre-commit, then undo the commit (git reset --soft HEAD~1) and commit again. Also check the exact name (no .sample), the #!/bin/sh line, and core.hooksPath.',
        },
        {
          mistake: "Every line of a file shows as changed after a teammate's commit.",
          fix: 'Line endings. Commit * text=auto eol=lf in .gitattributes and run git add --renormalize .',
        },
        {
          mistake: 'Works on the Mac, CI on Linux says module ./Editor not found.',
          fix: 'Case mismatch. Rename with git mv editor.ts Editor.ts so the committed name matches the import exactly.',
        },
        {
          mistake: 'git add icons printed "warning: adding embedded git repository: icons".',
          fix: 'That stored a pointer with no URL. git rm --cached -f icons, then git submodule add https://git.nova.example/icons.git icons.',
        },
        {
          mistake: 'Cloned the project and the submodule folder is empty.',
          fix: 'git submodule update --init --recursive (or clone with --recurse-submodules).',
        },
        {
          mistake: 'Notes added locally do not appear for teammates.',
          fix: 'Notes are not pushed by default: git push origin refs/notes/commits.',
        },
        {
          mistake: 'A 2 GB video committed by accident makes every clone slow, even after deleting it.',
          fix: 'History keeps it. Remove it from history with git filter-repo, force push, and track such files with Git LFS from now on.',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-dedupe',
      question: 'README.md and docs/README.md have exactly the same content. What does git ls-tree -r HEAD show for them?',
      options: [
        { id: 'a', text: 'Two different blob hashes, one per path' },
        { id: 'b', text: 'The same blob hash on both lines' },
        { id: 'c', text: 'One blob and one delta' },
        { id: 'd', text: 'Only one of the two paths' },
      ],
      correct: 'b',
      explanation:
        'A blob has no name or path; trees hold the names. Same content gives the same hash, so both tree entries point to one blob, stored once.',
    },
    {
      id: 'q-snapshot',
      question: "Lea's deleted draft survives as blob d1f56ed. What does git cat-file -p d1f56ed print?",
      options: [
        { id: 'a', text: 'The diff between this draft and the previous version' },
        { id: 'b', text: 'Nova manifesto: your notes stay on your Mac. Sync is optional, export is always free.' },
        { id: 'c', text: 'draft.md, Lea Moreau <lea@nova.dev>' },
        { id: 'd', text: 'fatal: not a commit' },
      ],
      correct: 'b',
      explanation:
        'A blob is the whole file content. Names live in trees, authors in commits, and deltas are only a compression detail inside packfiles, invisible to cat-file.',
    },
    {
      id: 'q-worktree-branch',
      question: 'You created ../nova-hotfix with git worktree add ../nova-hotfix -b hotfix. Back in nova/, you run git switch hotfix. What happens?',
      options: [
        { id: 'a', text: 'Git switches, and both folders now show hotfix' },
        { id: 'b', text: "fatal: 'hotfix' is already used by worktree at '.../nova-hotfix'" },
        { id: 'c', text: 'Git moves the worktree folder into nova/' },
        { id: 'd', text: 'Git creates a copy named hotfix-2' },
      ],
      correct: 'b',
      explanation:
        'Two folders on one branch would fight over its tip, so Git allows each branch in one worktree only. Work in nova-hotfix/, or remove it first.',
    },
    {
      id: 'q-hook-exec',
      question: 'You wrote .git/hooks/pre-commit but forgot chmod +x. sync.ts with the API key is staged. What does git commit do?',
      options: [
        { id: 'a', text: 'Refuses the commit, because the hook exists' },
        { id: 'b', text: 'Commits the key, with a hint that the hook was ignored because it is not executable' },
        { id: 'c', text: 'Asks whether to run the hook' },
        { id: 'd', text: 'Makes the hook executable and runs it' },
      ],
      correct: 'b',
      explanation:
        'Git only runs executable hooks. It prints a hint and goes on, so the key is in the commit. chmod +x the hook, undo the commit and try again.',
    },
    {
      id: 'q-hook-shared',
      question: 'Your pre-commit hook in .git/hooks blocks API keys. Samir clones the repository and commits a key without being stopped. Why?',
      options: [
        { id: 'a', text: 'Hooks only run on macOS' },
        { id: 'b', text: '.git/hooks is not part of the repository, so clones never get it' },
        { id: 'c', text: 'Samir has an older Git version' },
        { id: 'd', text: 'Hooks only run on git push' },
      ],
      correct: 'b',
      explanation:
        'Nothing inside .git is cloned except objects and refs. Share hooks through a committed folder plus core.hooksPath or a hook manager, and enforce in CI or on the server, since anyone can use --no-verify.',
    },
    {
      id: 'q-submodule',
      question: 'After git submodule add and the commit, what does git ls-tree HEAD icons print?',
      options: [
        { id: 'a', text: '040000 tree 2d8b0a1... icons' },
        { id: 'b', text: '160000 commit 4f46e8c... icons' },
        { id: 'c', text: '100644 blob 4f46e8c... icons/icons.txt' },
        { id: 'd', text: '120000 blob 9a3e5c2... icons (a symlink)' },
      ],
      correct: 'b',
      explanation:
        'A submodule is a gitlink: mode 160000, type commit, pinned to one commit of the icons repository. The icon files are not in nova; .gitmodules says where to clone them from.',
    },
    {
      id: 'q-partial',
      question: 'You need full history for git log and blame on a huge repo, but not every old version of every file downloaded up front. Which clone?',
      options: [
        { id: 'a', text: 'git clone --depth 1' },
        { id: 'b', text: 'git clone --filter=blob:none' },
        { id: 'c', text: 'git clone --bare' },
        { id: 'd', text: 'git clone --single-branch' },
      ],
      correct: 'b',
      explanation:
        'A partial clone fetches all commits and trees and downloads file contents on demand. --depth 1 gives one grafted commit, so log and blame stop there.',
    },
    {
      id: 'q-signoff',
      question: 'git log --format="%h %G? %s" prints "5cb0d77 N feat(tags): sort note tags" for a commit made with git commit -s. Why N?',
      options: [
        { id: 'a', text: 'The signature is broken' },
        { id: 'b', text: '-s only adds a Signed-off-by text line; signing with a key is -S' },
        { id: 'c', text: 'GitHub has not verified it yet' },
        { id: 'd', text: 'Co-authored-by commits cannot be signed' },
      ],
      correct: 'b',
      explanation:
        'N means no signature. Lowercase -s writes a trailer anyone could type; capital -S signs with your GPG or SSH key, which shows G here and Verified on GitHub.',
    },
  ],
  theoryOnly: [
    'git worktree list, prune, lock',
    'worktrees vs clone vs stash',
    'subtrees and monorepos',
    'shallow clone, partial clone and sparse-checkout',
    'Git LFS',
    'maintenance, gc and count-objects',
    'case sensitivity, core.fileMode and symlinks',
    'useful config (pull.rebase, fetch.prune, rerere.enabled, diff.algorithm)',
    'hook managers, core.hooksPath and --no-verify',
    'secret scanners (gitleaks, trufflehog) as a pre-commit hook and a history scan',
    'server-side hooks and GitHub rulesets',
    'GPG/SSH signing, Verified badge and vigilant mode',
    '.mailmap',
    'tree, commit and tag objects; ls-tree',
    'refs and packed-refs',
    'the index file',
    'packfiles, delta compression and gc',
    'dangling objects',
    'SHA-1 vs SHA-256',
    'format-patch, am and apply',
    'git bundle',
    'git archive',
    'git replace and grafts',
    'git switch --orphan',
  ],
};
