---
title: First Ansible playbook
description: Install Ansible, write an inventory, and run a playbook that sets up Apache.
---

Ansible configures servers over SSH, so the servers need Python but no agent. This example installs Apache on two Debian or Ubuntu hosts.

## Install

```bash
pip install ansible
```

## Write an inventory

`inventory.ini`

```ini
[webservers]
192.168.56.10
192.168.56.11
```

## Write a playbook

`site.yml`

```yaml
- name: Install Apache Webserver
  hosts: webservers
  become: true

  tasks:
    - name: Ensure Apache is installed
      ansible.builtin.apt:
        name: apache2
        state: present
        update_cache: true

    - name: Ensure Apache is running
      ansible.builtin.service:
        name: apache2
        state: started
        enabled: true
```

## Run it

```bash
ansible-playbook -i inventory.ini site.yml
```

Run the same command again. The tasks should report `ok` instead of `changed`, because the servers already match the playbook.
