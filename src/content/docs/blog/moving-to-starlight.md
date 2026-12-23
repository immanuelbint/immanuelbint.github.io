---
title: Moving my docs from VitePress to Starlight
date: 2026-12-23
tags: [astro, documentation]
excerpt: Why I moved this site to Astro Starlight, and what an audit of my old guides turned up.
---

I moved this site from VitePress to [Astro Starlight](https://starlight.astro.build). With VitePress, I had to add every new page to the sidebar by hand. Starlight builds the sidebar from the folders, and a plugin adds a blog with tags and RSS. My [portfolio](https://immanuelbint.com) already runs on Astro, so both sites now use the same framework.

## The content needed more work than the framework

Before moving anything, I reviewed every guide and compared the riskiest ones with current documentation. Some had problems:

- My CentOS 7 to Rocky Linux 8 guide depends on a package that [ELevate stopped supporting](https://almalinux.org/elevate/) in November 2025. It is now in the [archive](/archive/leapp/) with a warning.
- The Terraform guides for KVM use version 0.8.3 of the libvirt provider. [Version 0.9 is a full rewrite](https://github.com/dmacvicar/terraform-provider-libvirt/), so they only work with the old version pinned.
- The Prometheus guide had systemd options that could not work, and it never created the user that the service runs as.

I also removed the "coming soon" pages. An empty page helps nobody.

## What comes next

I plan to rebuild the KVM lab on the new provider first. After that, I want to replace my [Bash credential scanner](/devsecops/pipeline-scanner/) with a proper secret scan in CI.

Old links still work, because each old address redirects to the new page.
