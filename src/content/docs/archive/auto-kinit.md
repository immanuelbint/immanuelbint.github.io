---
title: Kerberos login for Hadoop services
description: Archived Bash script that runs kinit with the right Hadoop service keytab.
sidebar:
  badge:
    text: Outdated
    variant: caution
  label: "Automatic kinit"
---

:::caution[Archived]
I wrote this for a Kerberized Hadoop platform and no longer maintain it. The keytab paths match that setup, so check them before you use the script.
:::

On a Kerberized Hadoop cluster, each service has its own keytab. This script asks for a service name, finds its keytab, and runs `kinit` with the principal inside.

## Features
- Auto-detect service name and keytab location from a predefined list.
- Allow manual override for custom services.
- Validate keytab file existence before attempting authentication.
- Print success/failure feedback.

## Script Example

Create a file named `kinit.sh` and paste the following:

```bash
#!/bin/bash
## Setup logging
function log() {
  if [[ -n "${LOG:-}" ]]; then
    printf '%s\n' "$*" | tee -a "$LOG" >&2
  else
    printf '%s\n' "$*" >&2
  fi
}
function fatal() { log "ERROR: $*"; exit 1; }

## Declare known keytabs in an associative array
declare -A KEYTABS
KEYTABS["hdfs"]="/etc/security/keytabs/hdfs.headless.keytab"
KEYTABS["yarn"]="/etc/security/keytabs/yarn.service.keytab"
KEYTABS["hbase"]="/etc/security/keytabs/hbase.service.keytab"
KEYTABS["hive"]="/etc/security/keytabs/hive.service.keytab"
KEYTABS["storm"]="/etc/security/keytabs/storm.headless.keytab"
KEYTABS["kafka"]="/etc/security/keytabs/kafka.service.keytab"
KEYTABS["solr"]="/etc/security/keytabs/solr.service.keytab"
KEYTABS["spark"]="/etc/security/keytabs/spark.service.keytab"

## Get service name input
read -r -p "Enter service name you'd like to kinit => " response
response=$(echo "$response" | tr '[:upper:]' '[:lower:]')

## Check if service exists
if [[ -n "${KEYTABS[$response]}" ]]; then
    keytab_path="${KEYTABS[$response]}"
else
    log "Service not found. Would you like to specify a custom keytab?"
    read -r -p "(y/n) => " userinput
    if [[ "$userinput" =~ ^[Yy]$ ]]; then
        read -r -p "Enter full path to keytab => " keytab_path
    else
        exit 0
    fi
fi

## Validate keytab and perform kinit
if [[ -f "$keytab_path" ]]; then
    principal=$(klist -kt "$keytab_path" | grep @ | awk '{print $NF}' | head -n 1)
    if [[ -n "$principal" ]]; then
        kinit -kt "$keytab_path" "$principal"
        log "INFO: Successfully authenticated with keytab: $keytab_path"
    else
        fatal "No principal found in keytab."
    fi
else
    fatal "Keytab file not found at $keytab_path"
fi
````

## Usage

1. **Make the script executable:**

```bash
chmod +x kinit.sh
```

2. **Run the script:**

```bash
bash kinit.sh
```
