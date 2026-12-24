---
title: Write files from Bash
description: Create files with heredocs, save output with tee, and keep the exit code of a failed command.
sidebar:
  label: heredoc and tee
---

## Create a file with a heredoc

Everything up to the closing `EOF` goes into the file:

```bash
cat > app.conf <<'EOF'
port=8080
debug=false
EOF
```

- `>` replaces the file. `>>` adds to the end.
- The closing `EOF` must be alone on its line, with no spaces around it.

## Quote EOF or not

This decides whether Bash replaces variables. With `NAME=web-1`:

| Start | `host=$NAME` becomes | Use it for |
|---|---|---|
| `<<EOF` | `host=web-1` | Filling in values |
| `<<'EOF'` | `host=$NAME` | Scripts and config that contain `$` |

Without quotes, Bash also runs `$(commands)` inside the text. To keep one `$` as it is, write `\$`:

```bash
cat <<EOF
host=$NAME literal=\$NAME
EOF
```

output:

```
host=web-1 literal=$NAME
```

## Save output and still see it

```bash
df -h | tee disk.txt       # replace the file
df -h | tee -a disk.txt    # add to the file
```

## Write to a file owned by root

`sudo echo ... > file` fails, because your own shell opens the file before `sudo` starts. Let `tee` open it:

```bash
echo "10.0.0.5 db-1" | sudo tee -a /etc/hosts > /dev/null
```

With a heredoc:

```bash
sudo tee /etc/sysctl.d/99-forward.conf > /dev/null <<'EOF'
net.ipv4.ip_forward = 1
EOF
```

## Save errors too

```bash
command > all.log 2>&1         # output and errors in one file
command 2> errors.log          # errors only
command 2>&1 | tee all.log     # one file, and still on screen
```

The order matters. `command 2>&1 > all.log` still prints errors on the screen.

## tee hides a failed command

A pipe returns the exit code of its last command. `tee` almost always succeeds, so a failed test or scan looks fine:

```bash
false | tee result.txt
echo $?
```

output:

```
0
```

Put `pipefail` at the top of the script to keep the failure:

```bash
set -o pipefail
false | tee result.txt
echo $?
```

output:

```
1
```

To check one command without changing the whole script, read `PIPESTATUS` straight after the pipe:

```bash
false | tee result.txt
echo "${PIPESTATUS[0]}"
```

This matters most in CI, where the exit code decides whether a job passes.
