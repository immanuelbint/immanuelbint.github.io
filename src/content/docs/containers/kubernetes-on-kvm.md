---
title: Build a Kubernetes cluster on KVM with Terraform and Ansible
description: One terraform apply creates three virtual machines on KVM and turns them into a kubeadm cluster.
sidebar:
  label: Kubernetes cluster on KVM
  order: 1
---

Building a cluster by hand means repeating the same setup on every node. In this lab, one `terraform apply` creates three virtual machines on a KVM host, then starts an Ansible playbook that joins them into a Kubernetes cluster.

The full code is in [k8s-automation-lab](https://github.com/immanuelbint/k8s-automation-lab).

:::caution[Built in October 2025 with Kubernetes 1.28]
Kubernetes 1.28 [no longer gets security fixes](https://endoflife.date/kubernetes), and the lab pins libvirt provider 0.8.3. Use it to learn how the parts fit together. Read [what I would change](#what-i-would-change) before you build on it.
:::

## How the work is split

| Tool | Job |
|---|---|
| Terraform | Creates the disks, cloud-init images, and virtual machines |
| cloud-init | Sets the hostname, static IP, user, and SSH key at first boot |
| Ansible | Installs containerd and Kubernetes, then joins the nodes |

| Node | Address | Resources |
|---|---|---|
| `masternode-0` | 192.168.122.2 | 1 vCPU, 4 GB RAM, 50 GB data disk |
| `workernode-0` | 192.168.122.3 | 1 vCPU, 4 GB RAM, 50 GB data disk |
| `workernode-1` | 192.168.122.4 | 1 vCPU, 4 GB RAM, 50 GB data disk |

## Before you start

- A Linux host with KVM and libvirt, and about 12 GB of free memory
- Terraform 1.4 or newer, and Ansible 2.14 or newer
- The Rocky Linux 8 GenericCloud image on the host
- An SSH key pair

## Set your values

Clone the repository:

```bash
git clone https://github.com/immanuelbint/k8s-automation-lab.git
cd k8s-automation-lab
```

Check these defaults in `variable.tf`:

- `libvirt_pool_name`: your storage pool, from `virsh pool-list`. The data disks set their own `pool` value, so change that too.
- `base_image_path`: where you saved the Rocky Linux image
- `ssh_username` and `ssh_private_key`: the login Ansible uses

Then put your public key in `conf/user_data.yaml`. The user name there must match `ssh_username`.

## Hand over from Terraform to Ansible

Terraform knows the node addresses, so it writes the Ansible inventory and then runs the playbook. This is the core of that step, shortened from `main.tf`:

```hcl
resource "null_resource" "run_ansible" {
  depends_on = [
    libvirt_domain.master_node,
    libvirt_domain.worker_node
  ]

  provisioner "local-exec" {
    command = <<EOT
    echo "Waiting for VMs to boot..."
    sleep 300

    echo "[masters]" > ansible/inventory/terraform_inventory.ini
    for ip in ${join(" ", var.master_ip_address)}; do
      echo "$ip" >> ansible/inventory/terraform_inventory.ini
    done
    # the workers and SSH settings follow the same pattern

    ansible-playbook -i ansible/inventory/terraform_inventory.ini ansible/install-k8s.yml
    EOT
  }
}
```

`depends_on` matters here. Without it, Terraform could start Ansible before the machines exist.

## What the playbook does

1. **All nodes:** loads the `overlay` and `br_netfilter` kernel modules, turns on IP forwarding, installs containerd, `kubelet`, `kubeadm`, and `kubectl`, and turns swap off.
2. **Control plane:** runs `kubeadm init`, installs the Flannel network, and saves the join command.
3. **Workers:** copy the join command and run it.

The pod network range has to match Flannel's default, which is why `kubeadm init` gets `--pod-network-cidr=10.244.0.0/16`.

## Create the cluster

```bash
terraform init
terraform plan
terraform apply
```

The apply step waits five minutes for the machines to boot before Ansible starts, so a long pause there is normal.

## Check that it worked

Log in to the control plane and list the nodes as root:

```bash
sudo -i
kubectl get nodes
```

All three nodes should be `Ready`. This is my cluster 12 minutes after `kubeadm init`:

![kubectl get node output with one control plane and two workers, all Ready on v1.28.15](./images/kubectl-nodes.png)

## What I would change

The lab works, but going through the code again turned up problems I would fix before using it for anything else.

**Reliability**

- **Match the cgroup driver.** The playbook uses containerd's default config, while kubeadm sets the kubelet to `systemd`. [Both should use `systemd`](https://kubernetes.io/docs/setup/production-environment/container-runtimes/#cgroup-drivers), so containerd needs `SystemdCgroup = true`.
- **Stop skipping preflight checks.** `kubeadm` asks for 2 CPUs on the control plane. I gave it 1 and ignored the error with `--ignore-preflight-errors`.
- **Replace `sleep 300`.** Ansible's `wait_for_connection` continues as soon as SSH answers.
- **Make it safe to run twice.** `kubeadm init` fails on a node that already has a cluster. Adding `creates: /etc/kubernetes/admin.conf` to the task skips it.

**Security**

- **Remove the root password.** `user_data.yaml` allows root to log in over SSH with a password. The SSH key is enough.
- **Protect the join command.** The playbook leaves it in `/tmp` and in a local text file. It holds a token that can add nodes to the cluster, so delete both copies.

**Versions**

- Move to a supported Kubernetes release. The version appears twice in the repository block of `install-k8s.yml`.
- Rebuild on Rocky Linux 9 or 10, because Rocky Linux 8 uses the older cgroup v1 by default.

## Remove the lab

```bash
terraform destroy
```

This deletes the machines and their disks. Delete the saved join command as well.
