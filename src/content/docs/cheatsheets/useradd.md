---
title: useradd
description: Create Linux users with an expiry date and a hashed password.
---

The `useradd` command creates a new user account in the system.

## Basic Usage

```bash
useradd <username>
```

The new user has no password. Set one with `passwd <username>`.

## Create user with expiry date and password

This creates an account that expires in 90 days. `read -rs` keeps the password out of your shell history:

```bash
read -rs NEW_PASSWORD
useradd -e "$(date -d '+90 days' +%F)" -p "$(openssl passwd -6 -stdin <<< "$NEW_PASSWORD")" <username>
unset NEW_PASSWORD
```

The hash is visible in the process list for a moment while `useradd` runs. On a shared server, create the user first and then run `passwd`.

To make the user pick a new password at first login:

```bash
chage -d 0 <username>
```

## Useful flags
- `-e`: account expiry date (YYYY-MM-DD)
- `-p`: hashed password, here SHA-512 from `openssl passwd -6`
