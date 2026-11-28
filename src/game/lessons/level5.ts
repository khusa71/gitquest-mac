import type { Lesson } from '../lesson-model';

/** Level 5 lesson: rewriting history and inspecting it. Missions: src/game/levels/level5.ts. */
export const lesson5: Lesson = {
  levelId: 'rewriting',
  title: 'Rewriting history',
  summary:
    'You will understand how rebase and cherry-pick copy commits, how to clean a branch before review, how to name any commit, and how to search history for who changed what and when.',
  slides: [
    {
      kind: 'concept',
      id: 'rebase-replays',
      title: 'Rebase replays your commits',
      body:
        'While you built search on feature/search, Lea added a commit to main. `git rebase main`, run on your branch, takes each of your commits since the fork point and replays its change, one by one, on top of main\'s latest commit. Then it moves your branch label to the last replayed commit.\n\n' +
        'Commits can never be edited, so replaying means creating new commits: same changes, same messages, but a different parent and therefore a different hash. The originals are not deleted, just left behind.\n\n' +
        'The result is a straight line, as if you had started the work after Lea\'s commit. No merge commit is created.',
      diagram: {
        kind: 'before-after',
        command: 'git rebase main',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'L', message: 'docs: install steps', parents: ['A'], lane: 'main', refs: ['main'] },
            { id: 'S1', message: 'feat: search', parents: ['A'], lane: 'feature' },
            { id: 'S2', message: 'feat: search ignores case', parents: ['S1'], lane: 'feature', refs: ['HEAD → feature/search'] },
          ],
          head: 'S2',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'L', message: 'docs: install steps', parents: ['A'], lane: 'main', refs: ['main'] },
            { id: 'S1', message: 'feat: search', parents: ['A'], lane: 'old', ghost: true },
            { id: 'S2', message: 'feat: search ignores case', parents: ['S1'], lane: 'old', ghost: true, refs: ['ORIG_HEAD'] },
            { id: "S1'", message: 'feat: search', parents: ['L'], lane: 'feature' },
            { id: "S2'", message: 'feat: search ignores case', parents: ["S1'"], lane: 'feature', refs: ['HEAD → feature/search'] },
          ],
          head: "S2'",
        },
        caption: "S1' and S2' are copies with new hashes. The faded originals are only reachable through ORIG_HEAD and the reflog now.",
      },
      remember: 'Rebase = replay my commits on a new base: same changes, new hashes.',
      examples: [
        {
          run: 'git log --oneline --graph --all',
          output: '* 4e1ca4b feat: search ignores case\n* 577fbcc feat: search\n| * b792773 docs: install steps\n|/  \n* 3215fc4 Initial commit',
          note: 'Two lines of work forked from Initial commit: your two search commits, and Lea\'s docs commit on main.',
        },
        {
          run: 'git rebase main',
          output: 'Successfully rebased and updated refs/heads/feature/search.',
          note: 'Run on feature/search. Each of your commits was replayed on top of b792773.',
        },
        {
          run: 'git log --oneline --graph --all',
          output: '* 02078de feat: search ignores case\n* df0c028 feat: search\n* b792773 docs: install steps\n* 3215fc4 Initial commit',
          note: 'One straight line. Same messages, but new hashes: 577fbcc became df0c028 and 4e1ca4b became 02078de.',
        },
        {
          run: 'git log --oneline -2 ORIG_HEAD',
          output: '4e1ca4b feat: search ignores case\n577fbcc feat: search',
          note: 'The originals still exist. git reset --hard ORIG_HEAD right now would undo the whole rebase.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'rebase-vs-merge',
      title: 'Rebase or merge, and the force push it costs',
      body:
        'Both bring main\'s work into your branch. `git merge main` keeps history exactly as it happened and adds a merge commit with two parents. `git rebase main` rewrites your branch so it looks like it started later: linear and easier to read, but the commits are new.\n\n' +
        'New hashes have a price. If you had already pushed the branch, origin still has the old commits, so a normal push is rejected. You must replace them with `git push --force-with-lease`, which refuses if someone else pushed in the meantime.\n\n' +
        'Hence the golden rule again: rebase your own branches freely, never rebase commits other people have built on, such as main or a shared release branch.',
      diagram: {
        kind: 'before-after',
        command: 'git merge main   (instead of rebase)',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'L', message: 'docs: install steps', parents: ['A'], lane: 'main', refs: ['main'] },
            { id: 'S1', message: 'feat: search', parents: ['A'], lane: 'feature' },
            { id: 'S2', message: 'feat: search ignores case', parents: ['S1'], lane: 'feature', refs: ['HEAD → feature/search'] },
          ],
          head: 'S2',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
            { id: 'L', message: 'docs: install steps', parents: ['A'], lane: 'main', refs: ['main'] },
            { id: 'S1', message: 'feat: search', parents: ['A'], lane: 'feature' },
            { id: 'S2', message: 'feat: search ignores case', parents: ['S1'], lane: 'feature' },
            { id: 'M', message: "Merge branch 'main' into feature/search", parents: ['S2', 'L'], lane: 'feature', refs: ['HEAD → feature/search'] },
          ],
          head: 'M',
        },
        caption: 'Merge keeps S1 and S2 and adds M. Nothing is rewritten, so no force push is ever needed.',
      },
      remember: 'Merge preserves, rebase rewrites; rewrite only what is yours, then --force-with-lease.',
      examples: [
        {
          run: 'git merge main -m "Merge branch \'main\' into feature/search" && git log --oneline --graph --all',
          output:
            "Merge made by the 'ort' strategy.\n README.md | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)\n*   96820da Merge branch 'main' into feature/search\n|\\  \n| * b792773 docs: install steps\n* | 4e1ca4b feat: search ignores case\n* | 577fbcc feat: search\n|/  \n* 3215fc4 Initial commit",
          note: 'The merge alternative, from the same starting point: your commits keep their hashes and a merge commit joins the two lines.',
        },
        {
          run: 'git status -sb',
          output: '## feature/search...origin/feature/search [ahead 3, behind 2]',
          note: 'Now the rebase route, with feature/search already pushed. Locally: Lea\'s commit plus your two copies (ahead 3). On origin: your two originals, which you no longer have (behind 2).',
        },
        {
          run: 'git push',
          output:
            "To https://git.nova.example/nova.git\n ! [rejected]        feature/search -> feature/search (non-fast-forward)\nerror: failed to push some refs to 'https://git.nova.example/nova.git'\n...",
          note: 'Rejected: accepting it would drop the two original commits from origin.',
        },
        {
          run: 'git push --force-with-lease',
          output: 'To https://git.nova.example/nova.git\n + 4e1ca4b...8a14588 feature/search -> feature/search (forced update)',
          note: 'origin\'s branch now matches yours. Fine on your own feature branch; never do it to main.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'rebase-conflicts',
      title: 'When a rebase stops on a conflict',
      body:
        'Each replayed commit is a small merge, so a replay can conflict: your README line and Samir\'s npm ci line touched the same place. Git stops at that commit, marks the file with conflict markers and waits.\n\n' +
        'Fix the file, `git add` it, then `git rebase --continue` (not `git commit`). Git finishes that commit and moves on to the next one, which can stop again. `git rebase --skip` drops the current commit entirely, and `git rebase --abort` puts everything back exactly as before the rebase.\n\n' +
        'Watch the labels: during a rebase, HEAD ("ours") is the base you are replaying onto, and the other side ("theirs") is your own commit. It is the opposite of a merge, because Git is standing on main while it copies your work.',
      remember: 'Rebase conflict: fix, git add, git rebase --continue. Lost? git rebase --abort.',
      examples: [
        {
          run: 'git rebase main',
          output:
            'Auto-merging README.md\nCONFLICT (content): Merge conflict in README.md\nerror: could not apply da436f2... docs: search shortcut\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\n...',
          note: 'The first two commits replayed fine. The third, your README change, collides with Samir\'s "docs: use npm ci" on main.',
        },
        {
          run: 'cat README.md',
          output: '<<<<<<< HEAD\n# Nova notes. Install: npm ci\n=======\n# Nova notes. Install: npm i. Search: Cmd+F\n>>>>>>> da436f2 (docs: search shortcut)',
          note: 'HEAD is main\'s version (npm ci). The bottom half is your commit being replayed. You want both: npm ci and the shortcut.',
        },
        {
          run: 'echo "# Nova notes. Install: npm ci. Search: Cmd+F" > README.md && git add README.md',
          note: 'Prints nothing. The markers are gone, and git add tells Git the conflict is resolved.',
        },
        {
          run: 'git rebase --continue',
          output:
            '[detached HEAD fc07aff] docs: search shortcut\n 1 file changed, 1 insertion(+), 1 deletion(-)\nSuccessfully rebased and updated refs/heads/feature/search.',
          note: 'Git opens your editor with the original message; save and close. "detached HEAD" is normal mid-rebase: the branch label only moves at the end.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'interactive-rebase',
      title: 'Interactive rebase: edit the plan',
      body:
        '`git rebase -i` opens a todo list of the commits it is about to replay, oldest at the top. You edit the list, save, and Git executes it line by line.\n\n' +
        'Each line starts with a verb: `pick` keeps the commit, `reword` asks for a new message, `edit` stops after it so you can amend or split it, `squash` melds it into the commit above and combines the messages, `fixup` melds it and throws its message away, `drop` (or deleting the line) removes it. Moving lines reorders the commits.\n\n' +
        'Use it to turn "wip" and "fix typo" commits into a few clear ones before review. Everything after the first changed line gets a new hash.',
      diagram: {
        kind: 'before-after',
        command: 'git rebase -i HEAD~3   (pick, fixup, fixup)',
        before: {
          kind: 'graph',
          commits: [
            { id: 'B', message: 'wip: offline mode', parents: [], lane: 'main', refs: ['main'] },
            { id: 'T', message: 'feat: tag autocomplete', parents: ['B'], lane: 'agent' },
            { id: 'W', message: 'wip', parents: ['T'], lane: 'agent' },
            { id: 'F', message: 'fix typo', parents: ['W'], lane: 'agent', refs: ['HEAD → agent/autocomplete'] },
          ],
          head: 'F',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'B', message: 'wip: offline mode', parents: [], lane: 'main', refs: ['main'] },
            { id: "T'", message: 'feat: tag autocomplete', parents: ['B'], lane: 'agent', refs: ['HEAD → agent/autocomplete'] },
          ],
          head: "T'",
        },
        caption: 'One commit with the final files and the first commit\'s message.',
      },
      remember: 'pick keeps, reword renames, edit stops, squash/fixup meld, drop removes, order = order.',
      examples: [
        {
          run: 'git log --oneline -4',
          output: '5067aa7 fix typo\n7fbccc3 wip\n7e0409b feat: tag autocomplete\nd016b90 wip: offline mode',
          note: 'Nova Bot left three commits on agent/autocomplete for one change. HEAD~3 is d016b90, the commit they sit on.',
        },
        {
          run: 'git rebase -i HEAD~3',
          output:
            'pick 7e0409b # feat: tag autocomplete\npick 7fbccc3 # wip\npick 5067aa7 # fix typo\n\n# Rebase d016b90..5067aa7 onto d016b90 (3 commands)\n#\n# Commands:\n# p, pick <commit> = use commit\n# r, reword <commit> = use commit, but edit the commit message\n...',
          note: 'This is the todo file Git opens in your editor (shortened). Change the second and third pick to fixup, save and close.',
        },
        {
          run: 'GIT_SEQUENCE_EDITOR="sed -i \'\' -e \'2,3s/^pick/fixup/\'" git rebase -i HEAD~3',
          output: 'Successfully rebased and updated refs/heads/agent/autocomplete.',
          note: 'The same edit without opening an editor: sed rewrites lines 2 and 3 of the todo file, and Git runs it.',
        },
        {
          run: 'git show --stat --oneline HEAD',
          output: '47834fb feat: tag autocomplete\n autocomplete.test.ts | 1 +\n autocomplete.ts      | 1 +\n 2 files changed, 2 insertions(+)',
          note: 'One commit, both files, the corrected "filter" spelling, and no trace of "wip" or "fix typo".',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'autosquash',
      title: 'Fixups you decide on later',
      body:
        'Often you only notice a mistake after more commits: the "Serach" typo is in your first commit, two commits back. Stage the fix and run `git commit --fixup` with that commit. Git writes a commit titled `fixup! feat: search`.\n\n' +
        'Later, `git rebase -i --autosquash main` builds the todo list with every `fixup!` commit already moved under its target and marked `fixup`. You only have to save. Set `rebase.autoSquash` to make plain `git rebase -i` do it.',
      diagram: {
        kind: 'before-after',
        command: 'git commit --fixup HEAD~2 && git rebase -i --autosquash main',
        before: {
          kind: 'graph',
          commits: [
            { id: 'M', message: 'docs: use npm ci', parents: [], lane: 'main', refs: ['main'] },
            { id: 'S', message: 'feat: search ("Serach")', parents: ['M'], lane: 'feature' },
            { id: 'K', message: 'feat: search ignores case', parents: ['S'], lane: 'feature' },
            { id: 'R', message: 'docs: search shortcut', parents: ['K'], lane: 'feature' },
            { id: 'F', message: 'fixup! feat: search', parents: ['R'], lane: 'feature', refs: ['HEAD → feature/search'] },
          ],
          head: 'F',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'M', message: 'docs: use npm ci', parents: [], lane: 'main', refs: ['main'] },
            { id: "S'", message: 'feat: search ("Search")', parents: ['M'], lane: 'feature' },
            { id: "K'", message: 'feat: search ignores case', parents: ["S'"], lane: 'feature' },
            { id: "R'", message: 'docs: search shortcut', parents: ["K'"], lane: 'feature', refs: ['HEAD → feature/search'] },
          ],
          head: "R'",
        },
        caption: 'The fix is folded into the commit that introduced the typo; no commit ever contains "Serach".',
      },
      remember: 'commit --fixup <target> now, rebase -i --autosquash later.',
      examples: [
        {
          run: 'git add searchbar.txt && git commit --fixup HEAD~2',
          output: '[feature/search 74f1f95] fixup! feat: search\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'HEAD~2 is "feat: search", where the typo came from. Git built the message from that commit\'s subject.',
        },
        {
          run: 'git rebase -i --autosquash main',
          output:
            'pick 7f30664 # feat: search\nfixup 74f1f95 # fixup! feat: search\npick c7010ee # feat: search ignores case\npick fc07aff # docs: search shortcut\n\n# Rebase 2c2da79..74f1f95 onto 2c2da79 (4 commands)\n...',
          note: 'The todo file Git opens: the fixup commit has already been moved under its target and marked fixup. Save and close.',
        },
        {
          run: 'GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main',
          output: 'Successfully rebased and updated refs/heads/feature/search.',
          note: 'The same thing without the editor: true accepts the prepared list as it is.',
        },
        {
          run: 'git log --oneline main..feature/search',
          output: '7226ac9 docs: search shortcut\n00be3f2 feat: search ignores case\n0a4e841 feat: search',
          note: 'Three commits, no fixup!, and "feat: search" now creates searchbar.txt with the right spelling.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'onto',
      title: '--onto, --update-refs and -x',
      body:
        '`git rebase --onto main feature/tags feature/tag-filter` replays only the commits after feature/tags. Typical case: feature/tag-filter was built on feature/tags, and feature/tags was squash-merged into main. A plain rebase would try to replay the old tags commit too.\n\n' +
        'With stacked branches, `git rebase --update-refs main` run on the top branch also moves every branch label in between, so the whole stack stays consistent.\n\n' +
        '`git rebase -x "sh test.sh" main` runs a command after each replayed commit and stops on the first failure, which proves every commit in the cleaned history still works.',
      diagram: {
        kind: 'before-after',
        command: 'git rebase --onto main feature/tags feature/tag-filter',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'docs: install steps', parents: [], lane: 'main' },
            { id: 'Q', message: 'feat: tags model (#12)', parents: ['A'], lane: 'main', refs: ['main'] },
            { id: 'a1', message: 'feat: tags model', parents: ['A'], lane: 'a', refs: ['feature/tags'] },
            { id: 'b1', message: 'feat: tag filter UI', parents: ['a1'], lane: 'b', refs: ['HEAD → feature/tag-filter'] },
          ],
          head: 'b1',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'docs: install steps', parents: [], lane: 'main' },
            { id: 'Q', message: 'feat: tags model (#12)', parents: ['A'], lane: 'main', refs: ['main'] },
            { id: 'a1', message: 'feat: tags model', parents: ['A'], lane: 'a', refs: ['feature/tags'] },
            { id: 'b1', message: 'feat: tag filter UI', parents: ['a1'], lane: 'b', ghost: true },
            { id: "b1'", message: 'feat: tag filter UI', parents: ['Q'], lane: 'b', refs: ['HEAD → feature/tag-filter'] },
          ],
          head: "b1'",
        },
        caption: 'Only b1 moved. a1 stays out of feature/tag-filter, because main already has its content in Q.',
      },
      remember: '--onto X Y: take the commits after Y and put them on X.',
      examples: [
        {
          run: 'git log --oneline --graph main feature/tag-filter',
          output:
            '* f7063ff feat: tags model (#12)\n| * 5196f17 feat: tag filter UI\n| * ede9241 feat: tags model\n|/  \n* b792773 docs: install steps\n* 3215fc4 Initial commit',
          note: 'feature/tags was squash-merged as f7063ff, but feature/tag-filter still sits on the original ede9241.',
        },
        {
          run: 'git rebase --onto main feature/tags feature/tag-filter',
          output: 'Successfully rebased and updated refs/heads/feature/tag-filter.',
          note: 'Only the commits after feature/tags (here, just the filter UI) were replayed, onto main.',
        },
        {
          run: 'git log --oneline --graph main feature/tag-filter',
          output: '* b47a205 feat: tag filter UI\n* f7063ff feat: tags model (#12)\n* b792773 docs: install steps\n* 3215fc4 Initial commit',
          note: 'A clean line: the old tags commit is not duplicated on the branch.',
        },
        {
          run: 'git rebase -x "sh test.sh" main',
          output: 'Executing: sh test.sh\nExecuting: sh test.sh\nSuccessfully rebased and updated refs/heads/feature/search.',
          note: 'Mission 5.1\'s rebase of feature/search, done with -x: one test run after each of the two replayed commits. Both passed, so the rebase finished.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'cherry-pick',
      title: 'cherry-pick: copy one commit',
      body:
        '`git cherry-pick` takes the change introduced by one commit and applies it on the current branch as a new commit. It is how a fix from main reaches release/1.0 without bringing the rest of main along.\n\n' +
        '`-x` appends "(cherry picked from commit ...)" to the message so anyone can trace the copy back. Conflicts work like rebase: fix, add, `git cherry-pick --continue`, or `--abort`.\n\n' +
        'Ranges follow the A..B rule: `git cherry-pick A..B` copies the commits after A up to B, so A itself is excluded. Write `A^..B` to include A.',
      diagram: {
        kind: 'before-after',
        command: 'git switch release/1.0 && git cherry-pick -x main',
        before: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'release', refs: ['HEAD → release/1.0', 'v1.0.0'] },
            { id: 'N', message: 'docs: use npm ci', parents: ['A'], lane: 'main' },
            { id: 'F', message: 'fix: crash on empty title', parents: ['N'], lane: 'main', refs: ['main'] },
          ],
          head: 'A',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'A', message: 'Initial commit', parents: [], lane: 'release', refs: ['v1.0.0'] },
            { id: 'N', message: 'docs: use npm ci', parents: ['A'], lane: 'main' },
            { id: 'F', message: 'fix: crash on empty title', parents: ['N'], lane: 'main', refs: ['main'] },
            { id: "F'", message: 'fix: crash on empty title', parents: ['A'], lane: 'release', refs: ['HEAD → release/1.0'] },
          ],
          head: "F'",
        },
        caption: "F' carries only F's change. The docs commits on main stay off the release branch.",
      },
      remember: 'cherry-pick copies a commit\'s change; -x records where it came from.',
      examples: [
        {
          run: 'git switch release/1.0',
          output: "Switched to branch 'release/1.0'",
          note: 'Ines\'s fix is the tip of main. You stand on the branch that should receive it.',
        },
        {
          run: 'git cherry-pick -x main',
          output:
            '[release/1.0 a768add] fix: crash on empty title\n Author: Ines Bouvet <ines@nova.dev>\n Date: Wed Nov 25 14:33:46 2026 +0530\n 1 file changed, 1 insertion(+), 1 deletion(-)',
          note: 'A new commit on release/1.0 with Ines still credited as the author, and you as the committer.',
        },
        {
          run: 'git log --oneline release/1.0',
          output: 'a768add fix: crash on empty title\n3215fc4 Initial commit',
          note: 'Only the fix arrived: none of main\'s docs commits came along.',
        },
        {
          run: 'git log -1 --format=%B',
          output: 'fix: crash on empty title\n\n(cherry picked from commit 7899234ef53ea9fd48c4c6c935dcb8a9c92c01a3)',
          note: 'The line -x added: anyone can find the original commit on main from here.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'moving-commits',
      title: 'Moving and splitting commits',
      body:
        'Committed on main instead of a feature branch, and nothing pushed? A branch is only a label, so nothing needs copying: put a new label on your current commit, then move main back. The commits keep their hashes.\n\n' +
        'If the target branch already exists, cherry-pick the commits onto it instead, then reset the wrong branch.\n\n' +
        'Splitting a commit is a reset too. For the last commit, `git reset HEAD~1` leaves its changes unstaged, then you `git add -p` and commit the pieces one by one. For an older commit, mark it `edit` in `git rebase -i` and do the same when Git stops there.',
      diagram: {
        kind: 'before-after',
        command: 'git branch feature/export && git reset --hard HEAD~2',
        before: {
          kind: 'graph',
          commits: [
            { id: 'F', message: 'fix: crash on empty title', parents: [], lane: 'main' },
            { id: 'E1', message: 'feat: export to Markdown', parents: ['F'], lane: 'main' },
            { id: 'E2', message: 'feat: export to PDF', parents: ['E1'], lane: 'main', refs: ['HEAD → main'] },
          ],
          head: 'E2',
        },
        after: {
          kind: 'graph',
          commits: [
            { id: 'F', message: 'fix: crash on empty title', parents: [], lane: 'main', refs: ['HEAD → main'] },
            { id: 'E1', message: 'feat: export to Markdown', parents: ['F'], lane: 'export' },
            { id: 'E2', message: 'feat: export to PDF', parents: ['E1'], lane: 'export', refs: ['feature/export'] },
          ],
          head: 'F',
        },
        caption: 'Same commits, same hashes: only the labels moved.',
      },
      remember: 'Wrong branch: new label on the work, then reset the old label back.',
      examples: [
        {
          run: 'git log --oneline -3',
          output: 'eb144ca feat: export to PDF\n8b862bd feat: export to Markdown\n7899234 fix: crash on empty title',
          note: 'Two export commits landed on main by mistake. Nothing is pushed, so you can still move them.',
        },
        {
          run: 'git branch feature/export',
          note: 'Prints nothing. feature/export now points at eb144ca, the same commit as main.',
        },
        {
          run: 'git reset --hard HEAD~2',
          output: 'HEAD is now at 7899234 fix: crash on empty title',
          note: 'main moved back two commits. The export work is safe because feature/export still points at it.',
        },
        {
          run: 'git log --oneline main..feature/export',
          output: 'eb144ca feat: export to PDF\n8b862bd feat: export to Markdown',
          note: 'Both commits, with their original hashes, now live only on feature/export.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'revisions',
      title: 'Naming any commit',
      body:
        '`~` walks back along first parents: `HEAD~1` is the parent, `HEAD~2` the grandparent. `^` picks a parent of a merge: `HEAD^` is the first parent, the branch you merged into, and `HEAD^2` is the second, the tip of the branch that was merged.\n\n' +
        '`A..B` means "reachable from B but not from A": what B would bring into A. `A...B` in log means "on either side but not both"; in `git diff A...B` it means "changes on B since it forked from A", which is what a pull request shows.\n\n' +
        '`@{u}` is the upstream of the current branch (`git log @{u}..` lists what you have not pushed), `@{-1}` the branch you were on before, and `main@{yesterday}` where main pointed yesterday on this machine. `git rev-parse` prints the full hash any of these names resolves to.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main', refs: ['HEAD~2'] },
          { id: 'B', message: 'docs: install steps', parents: ['A'], lane: 'main', refs: ['HEAD^ = HEAD~1'] },
          { id: 'S1', message: 'feat: search', parents: ['A'], lane: 'feature' },
          { id: 'S2', message: 'feat: search ignores case', parents: ['S1'], lane: 'feature', refs: ['HEAD^2'] },
          { id: 'M', message: "Merge branch 'feature/search'", parents: ['B', 'S2'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'M',
        caption: '~ counts generations along the first parent; ^2 chooses the merged side.',
      },
      remember: '~n = n generations back, ^2 = merged side, A..B = in B not in A.',
      examples: [
        {
          run: 'git log --oneline main..feature/search',
          output: '4e1ca4b feat: search ignores case\n577fbcc feat: search',
          note: 'What feature/search has that main lacks: exactly the commits a merge would bring in. Lea\'s docs commit is not listed.',
        },
        {
          run: 'git merge --no-ff feature/search -m "Merge branch \'feature/search\'" && git log --oneline --graph -5',
          output:
            "Merge made by the 'ort' strategy.\n...\n*   9596c83 Merge branch 'feature/search'\n|\\  \n| * 4e1ca4b feat: search ignores case\n| * 577fbcc feat: search\n* | b792773 docs: install steps\n|/  \n* 3215fc4 Initial commit",
          note: 'Run on main: a merge commit with two parents, so HEAD now has a first and a second parent.',
        },
        {
          run: 'git log --oneline -1 HEAD^2',
          output: '4e1ca4b feat: search ignores case',
          note: 'The second parent: the tip of the merged branch. git log --oneline -1 HEAD^ prints b792773 docs: install steps instead.',
        },
        {
          run: 'git rev-parse HEAD~2',
          output: '3215fc4eecd4174f2fa3ae7e03a1dd4abf6b8c3d',
          note: 'Two steps back along first parents: merge, docs: install steps, Initial commit. rev-parse prints its full hash.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'searching-log',
      title: 'Searching history with log',
      body:
        '`git log --grep` searches commit messages, which only helps if the message says what you are looking for. `git log -p -- config.txt` shows every patch that touched one file; add `--follow` to keep following it across renames.\n\n' +
        'The pickaxe searches the changes themselves. `-S "text"` lists commits that changed how many times that exact text appears: the one that added it and the one that removed it. `-G` takes a regular expression and matches any added or removed line.\n\n' +
        '`--format` prints exactly the fields you want, for example `%h %an %s` for hash, author and subject.',
      remember: '--grep searches messages; -S and -G search the code that changed.',
      examples: [
        {
          run: 'git log --grep sync --oneline',
          note: 'Prints nothing: no commit message mentions sync, even though some commit made sync poll every 5 minutes.',
        },
        {
          run: 'git log -S "sync=every 5 min" --oneline',
          output: '7a0013d perf: tweak defaults',
          note: 'The commit whose diff added that exact text. Yanis\'s later dark theme commit kept the line unchanged, so it is not listed.',
        },
        {
          run: 'git show HEAD~2 -- config.txt',
          output:
            'commit 7a0013d6b1f6da0847449b9f7cb77d086088be9d\nAuthor: Samir Haddad <samir@nova.dev>\n...\n    perf: tweak defaults\n...\n@@ -1,2 +1,2 @@\n theme=light\n-sync=manual\n+sync=every 5 min',
          note: 'The proof: Samir changed sync from manual to every 5 min. Tag it with git tag sync-change HEAD~2.',
        },
        {
          run: 'git log --format="%h %an %s" -4',
          output: 'e709ea3 Ines Bouvet feat: sidebar\naf31b4d Yanis Perret feat: dark theme by default\n7a0013d Samir Haddad perf: tweak defaults\nd3d719b Lea Moreau chore: app config',
          note: 'One line per commit with exactly the fields you asked for: short hash, author name, subject.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'blame-and-friends',
      title: 'blame and bisect: who, and which commit',
      body:
        '`git blame config.txt` shows, for each line, the last commit that touched it. `-w` ignores whitespace changes and `-C` follows lines moved from other files. A big reformat commit can be skipped by listing its hash in `.git-blame-ignore-revs` (GitHub reads that file automatically).\n\n' +
        '`git bisect` finds the commit that broke something by binary search. Give it a bad and a good commit; it checks out the middle, you (or a script) answer good or bad, and it halves again. With `git bisect run`, exit code 0 means good, 1 to 127 bad, 125 skip. About log2(n) steps: 1000 commits need about 10.\n\n' +
        'Bisect leaves you on a detached HEAD in the middle of history, so always finish with `git bisect reset`.',
      remember: 'blame = who last touched a line; bisect = which commit broke it.',
      examples: [
        {
          run: 'git blame config.txt',
          output: 'af31b4dd (Yanis Perret 2026-11-25 14:33:46 +0530 1) theme=dark\n7a0013d6 (Samir Haddad 2026-11-25 14:33:46 +0530 2) sync=every 5 min',
          note: 'Line 1 was last changed by Yanis, line 2 by Samir. Blame only shows the latest change per line: Lea wrote both lines first.',
        },
        {
          run: 'git bisect start HEAD v1.0.0',
          output: 'Bisecting: 5 revisions left to test after this (roughly 3 steps)\n[af31b4ddbc42e86762d44e0be07db6bb6d72e261] feat: dark theme by default',
          note: 'HEAD fails sh test.sh, v1.0.0 passes. Git checked out a commit halfway between.',
        },
        {
          run: 'git bisect run sh test.sh',
          output:
            "running 'sh' 'test.sh'\nBisecting: 2 revisions left to test after this (roughly 2 steps)\n[ccbd2fefccfba3cde69085e8f363ecf1ec369c4e] chore: tidy settings\n...\nccbd2fefccfba3cde69085e8f363ecf1ec369c4e is the first bad commit\ncommit ccbd2fefccfba3cde69085e8f363ecf1ec369c4e\nAuthor: Yanis Perret <yanis@nova.dev>\n...\n    chore: tidy settings\n\n limits.txt | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)\nbisect found first bad commit",
          note: 'Three test runs for a dozen commits. "chore: tidy settings" changed max_notes from 500 to 50, which test.sh checks for.',
        },
        {
          run: 'git tag first-bad refs/bisect/bad && git bisect reset',
          output: "Previous HEAD position was a2f388a feat: tags\nSwitched to branch 'main'",
          note: 'Tag the result first (refs/bisect/bad disappears with the session), then reset puts you back on main.',
        },
      ],
    },
    {
      kind: 'concept',
      id: 'tags',
      title: 'Tags and version numbers',
      body:
        'A tag is a name for one commit that never moves. A lightweight tag (`git tag sync-change`) is just a ref. An annotated tag (`git tag -a v1.1.0 -m "Nova 1.1.0"`) is a real object with tagger, date and message. Use annotated tags for releases.\n\n' +
        'A plain `git push` sends no tags: push one with `git push origin v1.1.0`, or use `--follow-tags`. Checking out a tag gives a detached HEAD; `git switch -c` if you want to work there.\n\n' +
        'Semantic versioning reads MAJOR.MINOR.PATCH: breaking change, new feature, bug fix. `git describe` names the current commit from the nearest annotated tag.',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'F', message: 'fix: restore note limit', parents: [], lane: 'main' },
          { id: 'R', message: 'release: 1.1.0', parents: ['F'], lane: 'main', refs: ['v1.1.0'] },
          { id: 'W', message: 'wip: offline mode', parents: ['R'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'W',
        caption: 'git describe here prints v1.1.0-1-g<hash>: the tag, one commit since, and the current commit.',
      },
      remember: 'Release = annotated tag, pushed explicitly; describe = nearest tag + distance.',
      examples: [
        {
          run: 'git log --oneline -3',
          output: 'd016b90 wip: offline mode\n759880a release: 1.1.0\nbaab9df fix: restore note limit',
          note: 'Samir already committed on top of the release commit, so the tag must go on HEAD~1, not HEAD.',
        },
        {
          run: 'git tag -a v1.1.0 -m "Nova 1.1.0" HEAD~1',
          note: 'Prints nothing. -a makes an annotated tag object; -m is its message.',
        },
        {
          run: 'git describe',
          output: 'v1.1.0-1-gd016b90',
          note: 'Nearest annotated tag v1.1.0, 1 commit since it, current commit d016b90 (the g stands for git).',
        },
        {
          run: 'git show --no-patch v1.1.0',
          output:
            'tag v1.1.0\nTagger: Alex Martin <alex@nova.dev>\nDate:   Wed Nov 25 14:33:47 2026 +0530\n\nNova 1.1.0\n\ncommit 759880a7ca490c1b44615ae9372b635a5b216cca\nAuthor: Lea Moreau <lea@nova.dev>\n...\n    release: 1.1.0',
          note: 'The tag object records who tagged, when and why, then the commit it points to. A lightweight tag would show only the commit.',
        },
      ],
    },
    {
      kind: 'commands',
      id: 'commands',
      title: 'History commands',
      rows: [
        { command: 'git rebase main', does: 'Replay the current branch\'s commits on top of main (new hashes).', example: 'git rebase main' },
        { command: 'git rebase --continue / --skip / --abort', does: 'After fixing a conflict / drop this commit / cancel the whole rebase.', example: 'git add README.md && git rebase --continue' },
        { command: 'git rebase -i main', does: 'Edit the replay plan: pick, reword, edit, squash, fixup, drop, reorder.', example: 'git rebase -i HEAD~3' },
        { command: 'git commit --fixup <commit>', does: 'Record a fix meant to be folded into that commit later.', example: 'git commit --fixup HEAD~2' },
        { command: 'git rebase -i --autosquash main', does: 'Fold every fixup! commit into its target.', example: 'GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main' },
        { command: 'git rebase --onto <new> <old> <branch>', does: 'Move only the commits after <old> onto <new>.', example: 'git rebase --onto main feature/tags feature/tag-filter' },
        { command: 'git rebase --update-refs main', does: 'Rebase a stack and move the branch labels inside it too.', example: 'git rebase --update-refs main' },
        { command: 'git rebase -x "cmd" main', does: 'Run a command after every replayed commit.', example: 'git rebase -x "sh test.sh" main' },
        { command: 'git push --force-with-lease', does: 'Replace your rewritten branch on origin, unless someone else pushed.', example: 'git push --force-with-lease origin feature/search', danger: true },
        { command: 'git cherry-pick -x <commit>', does: 'Copy one commit onto the current branch, noting its origin.', example: 'git cherry-pick -x main' },
        { command: 'git cherry-pick A^..B', does: 'Copy a range including A (A..B excludes A).', example: 'git cherry-pick 8b862bd^..eb144ca' },
        { command: 'git rev-parse <name>', does: 'Print the full hash a name resolves to.', example: 'git rev-parse HEAD~2' },
        { command: 'git log main..feature', does: 'Commits on feature that main does not have.', example: 'git log --oneline main..feature/search' },
        { command: 'git log -p --follow -- <file>', does: 'Full patch history of one file, across renames.', example: 'git log -p --follow -- config.txt' },
        { command: 'git log -S "text" / -G "regex"', does: 'Commits whose changes add or remove the text / a matching line.', example: 'git log -S "sync=every 5 min" --oneline' },
        { command: 'git log --grep "word"', does: 'Search commit messages.', example: 'git log --grep "search" --oneline' },
        { command: 'git log --format="..."', does: 'Custom one-line output.', example: 'git log --format="%h %an %ar %s" -5' },
        { command: 'git blame -w -C <file>', does: 'Last commit per line, ignoring whitespace and following moved lines.', example: 'git blame -w -C config.txt' },
        { command: 'git grep "text" [<commit>]', does: 'Search tracked files, now or at any commit.', example: 'git grep -n "max_notes" v1.0.0' },
        { command: 'git shortlog -sn', does: 'Commit count per author.', example: 'git shortlog -sn HEAD' },
        { command: 'git range-diff main old new', does: 'Compare two versions of a commit series, e.g. before and after a rebase.', example: 'git range-diff main ORIG_HEAD feature/search' },
        { command: 'git bisect start / run / reset', does: 'Binary-search the commit that broke something.', example: 'git bisect start HEAD v1.0.0 && git bisect run sh test.sh' },
        { command: 'git tag -a v1.1.0 -m "msg" [<commit>]', does: 'Annotated release tag.', example: 'git tag -a v1.1.0 -m "Nova 1.1.0" HEAD~1' },
        { command: 'git push origin v1.1.0', does: 'Publish a tag (push does not send tags by default).', example: 'git push origin v1.1.0' },
        { command: 'git describe', does: 'Name the current commit from the nearest annotated tag.', example: 'git describe' },
      ],
    },
    {
      kind: 'pitfalls',
      id: 'pitfalls',
      title: 'History mistakes and the way out',
      items: [
        {
          mistake: 'Rebasing main (or any branch others pull) and force-pushing it.',
          fix: 'Teammates now have commits that no longer exist upstream. Only rebase your own branches; to undo, git reset --hard ORIG_HEAD or use the reflog, then push --force-with-lease back.',
        },
        {
          mistake: 'Running git commit in the middle of a rebase conflict.',
          fix: 'Use git rebase --continue after git add; it creates the commit for you with the original message.',
        },
        {
          mistake: 'Lost in a rebase that keeps stopping on conflicts.',
          fix: 'git rebase --abort returns to exactly where you started. Consider merging main instead, or rebase in smaller steps.',
        },
        {
          mistake: 'Push rejected after a rebase or amend on your feature branch.',
          fix: 'Expected: the hashes changed. git push --force-with-lease, never plain --force.',
        },
        {
          mistake: 'git cherry-pick A..B and commit A is missing.',
          fix: 'A..B excludes A. Use git cherry-pick A^..B.',
        },
        {
          mistake: 'Searching with --grep for a change whose message does not mention it.',
          fix: 'Search the diff instead: git log -S "sync=every 5 min" or git log -G "sync=every [0-9]+ min".',
        },
        {
          mistake: 'Forgot git bisect reset and wondering why HEAD is detached.',
          fix: 'Run git bisect reset to return to your branch. Tag the bad commit before, because refs/bisect/bad goes away.',
        },
        {
          mistake: 'Tagged a release, pushed, and the tag is not on GitHub.',
          fix: 'git push does not send tags: git push origin v1.1.0 (or --follow-tags).',
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'q-rebase-hashes',
      question: 'You run git rebase main on feature/search (two commits). What happens to those two commits?',
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
          { id: 'L', message: 'docs: install steps', parents: ['A'], lane: 'main', refs: ['main'] },
          { id: 'S1', message: 'feat: search', parents: ['A'], lane: 'feature' },
          { id: 'S2', message: 'feat: search ignores case', parents: ['S1'], lane: 'feature', refs: ['HEAD → feature/search'] },
        ],
        head: 'S2',
      },
      options: [
        { id: 'a', text: 'Git edits their parent field, so they keep their hashes' },
        { id: 'b', text: 'Git makes two new commits on top of L; the originals stay reachable only via ORIG_HEAD and the reflog' },
        { id: 'c', text: 'Git squashes them into one commit on top of L' },
        { id: 'd', text: 'Git creates a merge commit joining S2 and L' },
      ],
      correct: 'b',
      explanation:
        'A commit\'s hash covers its parent, and commits cannot be edited, so replaying onto L means creating new commits with new hashes. No squashing and no merge commit happen in a plain rebase.',
    },
    {
      id: 'q-rebase-continue',
      question: 'git rebase main stopped with "CONFLICT (content): Merge conflict in README.md". You edited README.md and removed the markers. What next?',
      options: [
        { id: 'a', text: 'git commit -am "resolve conflict"' },
        { id: 'b', text: 'git add README.md, then git rebase --continue' },
        { id: 'c', text: 'git rebase --skip' },
        { id: 'd', text: 'git merge --continue' },
      ],
      correct: 'b',
      explanation:
        'Staging marks the conflict as resolved, and --continue lets the rebase finish this commit and replay the rest. --skip would drop your commit; a manual commit would add an extra one.',
    },
    {
      id: 'q-head-caret-2',
      question: "HEAD is the merge commit \"Merge branch 'feature/search'\". What does git log --oneline -1 HEAD^2 print?",
      diagram: {
        kind: 'graph',
        commits: [
          { id: 'A', message: 'Initial commit', parents: [], lane: 'main' },
          { id: 'B', message: 'docs: install steps', parents: ['A'], lane: 'main' },
          { id: 'S1', message: 'feat: search', parents: ['A'], lane: 'feature' },
          { id: 'S2', message: 'feat: search ignores case', parents: ['S1'], lane: 'feature' },
          { id: 'M', message: "Merge branch 'feature/search'", parents: ['B', 'S2'], lane: 'main', refs: ['HEAD → main'] },
        ],
        head: 'M',
      },
      options: [
        { id: 'a', text: 'Initial commit, two generations back' },
        { id: 'b', text: 'docs: install steps, the first parent' },
        { id: 'c', text: 'feat: search ignores case, the second parent' },
        { id: 'd', text: 'feat: search, the second commit of the branch' },
      ],
      correct: 'c',
      explanation:
        '^n chooses the nth parent of a merge: ^1 is the branch merged into (docs: install steps), ^2 the tip of the branch that was merged. HEAD~2 would be Initial commit, two generations back along first parents.',
    },
    {
      id: 'q-dot-dot',
      question:
        'feature/search has "feat: search" and "feat: search ignores case"; since the fork, main gained "docs: install steps". What does git log --oneline main..feature/search print?',
      options: [
        { id: 'a', text: 'The two search commits' },
        { id: 'b', text: 'Only docs: install steps' },
        { id: 'c', text: 'All three commits' },
        { id: 'd', text: 'All three, plus Initial commit' },
      ],
      correct: 'a',
      explanation:
        'A..B means reachable from B but not from A: the work your branch would bring into main. main..feature/search excludes main\'s own commit; feature/search..main would list only docs: install steps, and main...feature/search all three.',
    },
    {
      id: 'q-pickaxe',
      question: 'The line sync=every 5 min appeared in config.txt at some point, and no commit message mentions sync. Fastest way to find that commit?',
      options: [
        { id: 'a', text: 'git log --grep "sync"' },
        { id: 'b', text: 'git log -S "sync=every 5 min"' },
        { id: 'c', text: 'git shortlog -sn' },
        { id: 'd', text: 'git grep "sync=every 5 min"' },
      ],
      correct: 'b',
      explanation:
        '-S searches the changes for commits that added or removed the string. --grep only reads messages (it prints nothing here), shortlog counts authors, and git grep searches the current files: it tells you where the line is now, not when it arrived.',
    },
    {
      id: 'q-bisect',
      question: 'test.sh passed 1000 commits ago and fails today. Roughly how many test runs does git bisect run sh test.sh need to find the first bad commit?',
      options: [
        { id: 'a', text: 'About 10' },
        { id: 'b', text: 'About 100' },
        { id: 'c', text: 'About 500' },
        { id: 'd', text: '1000, one per commit' },
      ],
      correct: 'a',
      explanation:
        'Each test halves the range: 1000, 500, 250 ... about log2(1000), so roughly 10 runs. With a dozen commits, Nova needed only 3.',
    },
    {
      id: 'q-cherry-range',
      question: 'You run git cherry-pick C2..C5 on release/1.0. Which commits are copied?',
      options: [
        { id: 'a', text: 'C2, C3, C4 and C5' },
        { id: 'b', text: 'C3, C4 and C5' },
        { id: 'c', text: 'Only C2 and C5' },
        { id: 'd', text: 'C2, C3 and C4' },
      ],
      correct: 'b',
      explanation: 'A..B excludes A, the same rule as git log A..B. To include C2, write git cherry-pick C2^..C5.',
    },
    {
      id: 'q-describe',
      question: 'git describe prints v1.1.0-1-gd016b90. What does that tell you?',
      options: [
        { id: 'a', text: 'You are on version 1.1.1' },
        { id: 'b', text: 'HEAD is commit d016b90, one commit after the v1.1.0 tag' },
        { id: 'c', text: 'The tag v1.1.0 points at d016b90' },
        { id: 'd', text: 'There is one tag pointing at d016b90' },
      ],
      correct: 'b',
      explanation:
        'describe reports the nearest annotated tag, the number of commits since it, and g plus the short hash of the current commit. It never invents a version number, and the tag itself points at the commit before.',
    },
  ],
  theoryOnly: [
    'rebase vs merge',
    'git rebase --skip / --abort',
    'interactive rebase verbs (pick, reword, edit, squash, drop, reorder)',
    'git rebase --onto',
    'git rebase --update-refs',
    'git rebase -x',
    'force push after rewriting',
    'cherry-pick ranges and --no-commit',
    'splitting a commit',
    'HEAD^, HEAD^2, A..B, A...B, @{u}, @{-1}, main@{yesterday}, rev-parse',
    'git log -p, --follow, -G, --grep, --format',
    'git blame -w -C and ignore-revs',
    'git grep',
    'git shortlog -sn',
    'git diff A..B --stat and difftool',
    'git range-diff',
    'lightweight tags; list, delete, push and checkout tags',
    'semantic versioning',
  ],
};
