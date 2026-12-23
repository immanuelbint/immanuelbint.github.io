---
title: Monitor a server with Prometheus and Grafana
description: Collect server metrics with Node Exporter and Prometheus, then view them in Grafana.
---

Node Exporter publishes metrics from the server, Prometheus collects and stores them, and Grafana draws the graphs. This guide runs all of them on one Rocky Linux server.

:::note[Corrected, not retested]
I fixed the systemd units and the scrape config in December 2026, but have not run the full guide again since. The versions below are the ones I used originally, so check the [download page](https://prometheus.io/download/) for newer releases.
:::

## Install Prometheus

1. Download the release and move it to `/opt`:

   ```bash
   VERSION=3.8.1
   curl -LO "https://github.com/prometheus/prometheus/releases/download/v${VERSION}/prometheus-${VERSION}.linux-amd64.tar.gz"
   tar -xzf "prometheus-${VERSION}.linux-amd64.tar.gz"
   sudo mv "prometheus-${VERSION}.linux-amd64" /opt/prometheus
   ```

2. Create a system user and a data directory it can write to:

   ```bash
   sudo useradd --system --no-create-home --shell /sbin/nologin prometheus
   sudo install -d -o prometheus -g prometheus /var/lib/prometheus
   sudo chown -R root:root /opt/prometheus
   ```

3. Reset the SELinux labels. Files moved from a home directory keep their old label, which can stop systemd from starting them:

   ```bash
   sudo restorecon -Rv /opt/prometheus
   ```

4. Create `/etc/systemd/system/prometheus.service`:

   ```ini
   [Unit]
   Description=Prometheus
   Wants=network-online.target
   After=network-online.target

   [Service]
   User=prometheus
   Group=prometheus
   ExecStart=/opt/prometheus/prometheus \
     --config.file=/opt/prometheus/prometheus.yml \
     --storage.tsdb.path=/var/lib/prometheus
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

5. Start the service and check it:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now prometheus
   systemctl status prometheus
   ```

## Install Node Exporter

1. Download the release and install the binary:

   ```bash
   VERSION=1.10.2
   curl -LO "https://github.com/prometheus/node_exporter/releases/download/v${VERSION}/node_exporter-${VERSION}.linux-amd64.tar.gz"
   tar -xzf "node_exporter-${VERSION}.linux-amd64.tar.gz"
   sudo install -m 0755 "node_exporter-${VERSION}.linux-amd64/node_exporter" /usr/local/bin/
   sudo restorecon -v /usr/local/bin/node_exporter
   sudo useradd --system --no-create-home --shell /sbin/nologin node_exporter
   ```

2. Create `/etc/systemd/system/node_exporter.service`:

   ```ini
   [Unit]
   Description=Node Exporter
   Wants=network-online.target
   After=network-online.target

   [Service]
   User=node_exporter
   Group=node_exporter
   ExecStart=/usr/local/bin/node_exporter
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

3. Start the service:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now node_exporter
   ```

## Connect Prometheus to Node Exporter

Add this job under `scrape_configs` in `/opt/prometheus/prometheus.yml`:

```yaml
scrape_configs:
  - job_name: node_exporter
    static_configs:
      - targets: ["localhost:9100"]
```

Validate the file, then restart Prometheus:

```bash
/opt/prometheus/promtool check config /opt/prometheus/prometheus.yml
sudo systemctl restart prometheus
```

Ask Prometheus whether it can reach the target. A value of `1` means the scrape works:

```bash
/opt/prometheus/promtool query instant http://localhost:9090 'up{job="node_exporter"}'
```

## Install Grafana

1. Import the signing key:

   ```bash
   curl -fsSLo gpg.key https://rpm.grafana.com/gpg.key
   sudo rpm --import gpg.key
   ```

2. Create `/etc/yum.repos.d/grafana.repo`:

   ```ini
   [grafana]
   name=grafana
   baseurl=https://rpm.grafana.com
   repo_gpgcheck=1
   enabled=1
   gpgcheck=1
   gpgkey=https://rpm.grafana.com/gpg.key
   sslverify=1
   sslcacert=/etc/pki/tls/certs/ca-bundle.crt
   ```

3. Install and start Grafana:

   ```bash
   sudo dnf install grafana
   sudo systemctl enable --now grafana-server
   ```

4. Open the Grafana port:

   ```bash
   sudo firewall-cmd --add-port=3000/tcp --permanent
   sudo firewall-cmd --reload
   ```

5. Go to `http://<ip-address>:3000` and sign in with `admin` / `admin`. Grafana asks you to change the password. Then add Prometheus as a data source with the URL `http://localhost:9090`.

:::caution
Prometheus and Node Exporter have no login by default. Everything here runs on one server, so ports 9090 and 9100 can stay closed. If Prometheus scrapes another machine, open port 9100 on that machine for the Prometheus address only.
:::

## References

- [Install Grafana on RHEL or Fedora](https://grafana.com/docs/grafana/latest/setup-grafana/installation/redhat-rhel-fedora/)
- [Prometheus: monitoring Linux host metrics](https://prometheus.io/docs/guides/node-exporter/)
