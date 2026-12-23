// @ts-check
import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// The VitePress site served pages as `/path/page.html`. GitHub Pages has no
// server-side redirects, so the build writes a small HTML page at each old path.
// GitHub Pages also serves `page.html` for `/path/page`, which covers both forms.
/** @type {Record<string, string>} */
const redirects = {
  'devops/index.html': '/',
  'devops/automation/index.html': '/linux/create-user/',
  'devops/automation/bash/auto-kinit.html': '/archive/auto-kinit/',
  'devops/automation/bash/create-user.html': '/linux/create-user/',
  'devops/automation/bash/get-python.html': '/linux/install-python/',
  'devops/automation/bash/pipeline-scanner.html': '/devsecops/pipeline-scanner/',
  'devops/automation/bash/setup-requirement-ambari.html': '/archive/ambari-setup/',
  'devops/containers/index.html': '/containers/',
  'devops/containers/docker/index.html': '/containers/docker-limits/',
  'devops/containers/docker/docker-limit.html': '/containers/docker-limits/',
  'devops/containers/kubernetes/index.html': '/containers/kubernetes-on-kvm/',
  'devops/iac/index.html': '/iac/',
  'devops/iac/ansible/index.html': '/iac/ansible/',
  'devops/iac/opentofu/index.html': '/iac/opentofu/',
  'devops/iac/terraform/index.html': '/iac/terraform-kvm-single-node/',
  'devops/iac/terraform/kvm-singlenode.html': '/iac/terraform-kvm-single-node/',
  'devops/iac/terraform/kvm-multinode.html': '/iac/terraform-kvm-multi-node/',
  'platform/index.html': '/',
  'platform/bigdata/index.html': '/archive/ambari-setup/',
  'platform/linux-admin/index.html': '/linux/nginx/',
  'platform/linux-admin/upgrade/index.html': '/archive/leapp/',
  'platform/linux-admin/upgrade/leapp.html': '/archive/leapp/',
  'platform/linux-admin/web-server/index.html': '/linux/nginx/',
  'platform/linux-admin/web-server/nginx.html': '/linux/nginx/',
  'platform/monitoring/index.html': '/production/monitoring/',
  'platform/monitoring/simple-monitoring.html': '/production/monitoring/',
  'platform/networking/index.html': '/',
  'platform/security/index.html': '/cheatsheets/firewall-cmd/',
  'platform/security/firewall/index.html': '/cheatsheets/firewall-cmd/',
  'platform/storage/index.html': '/linux/resize-lvm/',
  'platform/storage/lvm/index.html': '/linux/resize-lvm/',
  'platform/storage/lvm/resize-lvm.html': '/linux/resize-lvm/',
  'references/index.html': '/cheatsheets/',
  'references/cli-tools/awk.html': '/cheatsheets/awk/',
  'references/cli-tools/aws-cli.html': '/cheatsheets/aws-cli/',
  'references/cli-tools/cut.html': '/cheatsheets/cut/',
  'references/cli-tools/find.html': '/cheatsheets/find/',
  'references/cli-tools/firewall-cmd.html': '/cheatsheets/firewall-cmd/',
  'references/cli-tools/sed.html': '/cheatsheets/sed/',
  'references/cli-tools/useradd.html': '/cheatsheets/useradd/',
  'references/cli-tools/xargs.html': '/cheatsheets/xargs/',
};

/** @param {string} target */
const page = (target) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Page moved</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="https://docs.immanuelbint.com${target}">
<meta http-equiv="refresh" content="0; url=${target}">
</head>
<body><p>This page moved to <a href="${target}">${target}</a>.</p></body>
</html>
`;

/** @returns {import('astro').AstroIntegration} */
export default function legacyRedirects() {
  return {
    name: 'legacy-redirects',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        for (const [from, to] of Object.entries(redirects)) {
          // Fail the build if a redirect points at a page that no longer exists.
          await access(new URL(`.${to}index.html`, dir));
          const file = fileURLToPath(new URL(from, dir));
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, page(to), { flag: 'wx' });
        }
        logger.info(`wrote ${Object.keys(redirects).length} redirects`);
      },
    },
  };
}
