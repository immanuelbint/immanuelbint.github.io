---
title: sed
description: Replace, delete, and insert lines with sed.
---

`sed` edits text line by line, from a file or a pipe. These examples use GNU sed, the version on most Linux distributions.

## Useful flags

- `-n`, `--quiet`: suppress automatic printing of pattern space
- `-e`, `--expression`: add the script to the commands to be executed
- `-f`, `--file`: add the contents of script-file to the commands to be executed
- `-i[SUFFIX]`, `--in-place[=SUFFIX]`: edit files in place; `-i.bak` also keeps a backup

## Example use cases

Change the SELinux mode in `/etc/selinux/config` and keep a backup. The `^` stops it from changing the comments in that file:

```bash
sed -i.bak 's/^SELINUX=disabled/SELINUX=permissive/' /etc/selinux/config
```

Start with `permissive` when SELinux was disabled. Files need new labels first, and going straight to `enforcing` can stop the server from booting.

Print the first line, or a range of lines:

```bash
sed -n '1p' file.txt
sed -n '2,3p' file.txt
```

Skip the first line, such as a CSV header:

```bash
sed '1d' file.txt
```

Replace text. Without `g`, only the first match on each line changes:

```bash
sed 's/banana/mango/g' file.txt
```

Delete line containing specific pattern

```bash
sed '/pattern/d' file.txt
```

Delete empty lines

```bash
sed '/^$/d' file.txt
```

Insert text before a specific line number:

```bash
sed '3i\This is a new line' file.txt
```

The new line goes in before line 3.

Parenthesize First Character of Each Word

```bash
echo "Hello World" | sed 's/\(\b[A-Z]\)/\(\1\)/g'
```

output:

```bash
(H)ello (W)orld
```

## Test before you edit

Run the command without `-i` first. It prints the result and leaves the file alone.
