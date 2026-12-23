---
title: xargs
description: Turn standard input into command arguments with xargs.
---

`xargs` is used to convert input from `stdin` into arguments for other commands.

## Example: Delete files listed in a text file

```bash
cat files.txt | xargs rm -v
```

## Combine with find

Delete all `.log` files under the current directory. `-print0` and `-0` keep filenames with spaces in one piece:

```bash
find . -name "*.log" -print0 | xargs -0 rm -v
```

## Tips

- `-n 1` runs the command once per argument.
- `-p` asks before each command, which helps with `rm`.
