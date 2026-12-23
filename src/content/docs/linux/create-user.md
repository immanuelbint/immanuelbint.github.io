---
title: Create users with an expiry date
description: A Bash script that creates a Linux user with an account expiry date.
---

It is easy to forget the expiry date when you create accounts by hand. This script asks for one every time and suggests a month from today.

## Features
- Create user with expiration date (default: one month)
- Validate user existence before attempt to create user
- Print success/failure feedback.

## Script Example

Create a file named `useradd.sh` and paste the following:

```bash
#!/bin/bash
## setup logging
function log() {
  if [[ -n "${LOG:-}" ]]; then
    printf '%s\n' "$*" | tee -a "$LOG" >&2
  else
    printf '%s\n' "$*" >&2
  fi
}
function fatal() { log "ERROR: $*"; exit 1; }

## Function read user input
function read_user_input() {
    default_expiry=$(date -d "+1 month" "+%Y-%m-%d")
    read -r -p "Enter username you'd like to create = " username
    read -r -p "Enter expiration date for user (default: $default_expiry): " input
    exp_date="${input:-$default_expiry}"
}

## Function create user
function create_user() {
    if sudo useradd "${username}" -e "${exp_date}"; then
        log "INFO: User '${username}' created successfully with expiry: ${exp_date}"
    else
        fatal "Failed to create user '${username}'. Check permissions or inputs."
    fi
}

## Function check if user exists
function check_if_user_exist() {
    read_user_input
    while id -u "${username}" &>/dev/null; do
        log "User '${username}' already exists, please enter another name"
        read_user_input
    done
    create_user
}

## Main program
check_if_user_exist
```

## Usage

1. **Make the script executable:**

```bash
chmod +x useradd.sh
```

2. **Run the script:**

```bash
bash useradd.sh
```
