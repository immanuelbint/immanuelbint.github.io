---
title: jq
description: Read, filter, and reshape JSON on the command line with jq.
---

`jq` reads JSON from a file or a pipe. The examples use this file, `servers.json`:

```json
[
  {"name": "web-1", "env": "prod", "cpu": 4, "ports": [80, 443], "owner": {"team": "platform"}},
  {"name": "db-1", "env": "prod", "cpu": 8, "ports": [5432], "owner": {"team": "data"}},
  {"name": "test-1", "env": "dev", "cpu": 2, "ports": [], "owner": {"team": "platform"}}
]
```

## Useful flags

- `-r`: print text without quotes, for use in scripts
- `-c`: print each result on one line
- `-e`: set the exit code from the result, for use in `if`
- `--arg name value`: pass a shell value in as `$name`

## Read values

```bash
jq '.' servers.json               # pretty-print
jq length servers.json            # count the items
jq -r '.[0].name' servers.json    # first item
jq -r '.[-1].name' servers.json   # last item
jq -r '.[].name' servers.json     # every item
```

Use a default when a key may be missing:

```bash
jq -r '.[0].region // "unknown"' servers.json
```

## Pick fields

```bash
jq -c '.[] | {name, team: .owner.team}' servers.json
```

output:

```
{"name":"web-1","team":"platform"}
{"name":"db-1","team":"data"}
{"name":"test-1","team":"platform"}
```

## Keep a list or expand it

`.ports` keeps the list together. `.ports[]` prints one line for each value, and drops items where the list is empty:

```bash
jq -c '.[] | {name, port: .ports[]}' servers.json
```

output:

```
{"name":"web-1","port":80}
{"name":"web-1","port":443}
{"name":"db-1","port":5432}
```

`test-1` is missing because it has no ports.

## Filter

```bash
jq -r '.[] | select(.env == "prod" and .cpu > 4) | .name' servers.json
```

To filter on a value inside a list, use `any`. With `select(.ports[] > 50)`, `web-1` prints twice because two of its ports match:

```bash
jq -r '.[] | select(any(.ports[]; . > 50)) | .name' servers.json
```

output:

```
web-1
db-1
```

Filter with a shell variable:

```bash
jq -r --arg env "$ENVIRONMENT" '.[] | select(.env == $env) | .name' servers.json
```

## Count and sort

```bash
jq 'map(.cpu) | add' servers.json
jq -r 'sort_by(.cpu) | reverse | .[].name' servers.json
jq -c 'group_by(.env) | map({env: .[0].env, count: length})' servers.json
```

The last command prints:

```
[{"env":"dev","count":1},{"env":"prod","count":2}]
```

## Export to CSV

```bash
jq -r '.[] | [.name, .env, .cpu] | @csv' servers.json
```

output:

```
"web-1","prod",4
"db-1","prod",8
"test-1","dev",2
```

## Use it in a script

Check that a file is valid JSON. It prints nothing when the file is fine:

```bash
jq empty servers.json
```

Act on a condition:

```bash
if jq -e 'any(.[]; .env == "dev")' servers.json > /dev/null; then
  echo "There is a dev server"
fi
```

Change a value. `jq` cannot edit a file in place, so write to a new file first:

```bash
jq '.[0].cpu = 6' servers.json > new.json && mv new.json servers.json
```

Never use the same file for input and output. The shell empties it before `jq` can read it.

## Cannot iterate over null

```
jq: error (at <stdin>:1): Cannot iterate over null (null)
```

The key before `[]` does not exist. Check the spelling, or add `?` to skip it when the key is optional:

```bash
jq '.items[]?' servers.json
```
