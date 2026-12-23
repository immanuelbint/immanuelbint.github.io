// @ts-check
// One list drives both the sidebar and the home page.
// `dir` is a folder in src/content/docs/. Pages inside it are picked up automatically.
export const sections = [
  { dir: 'linux', label: 'Linux & Automation', blurb: 'Servers, storage, and Bash scripts' },
  { dir: 'aws', label: 'AWS', blurb: 'Hands-on labs for IAM, networking, and events' },
  { dir: 'iac', label: 'Infrastructure as Code', blurb: 'Terraform, OpenTofu, and Ansible' },
  { dir: 'containers', label: 'Containers & Kubernetes', blurb: 'Building clusters and running containers' },
  { dir: 'devsecops', label: 'DevSecOps', blurb: 'Security checks in the pipeline' },
  { dir: 'production', label: 'Production Engineering', blurb: 'Monitoring and keeping things up' },
];

export const cheatsheets = {
  dir: 'cheatsheets',
  label: 'Cheatsheets',
  blurb: 'Commands and options I look up often',
};
