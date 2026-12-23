---
title: Build a VPC with public and private subnets
description: Create a VPC where a private EC2 instance reaches the internet through a NAT gateway.
sidebar:
  label: VPC with a NAT gateway
  order: 2
---

A database or internal service should not be reachable from the internet, but it still needs to download updates. A private subnet with a NAT gateway allows that: connections can go out, and nobody outside can start one in.

I ran this lab in September 2025. The screenshots for every console step are in [aws-cloud-labs](https://github.com/immanuelbint/aws-cloud-labs/tree/main/03_vpc_networking).

:::caution[This lab costs money]
AWS charges for a NAT gateway by the hour, even when nothing uses it. Finish the clean-up step on the same day.
:::

![A public subnet routes to the internet gateway, and a private subnet routes through a NAT gateway](./images/vpc-diagram.png)

## Create the network

1. In the VPC console, choose **Create VPC > VPC only** and use the range `10.0.0.0/16`.
2. Create two subnets in it:

   | Subnet | Range | Purpose |
   |---|---|---|
   | Public | `10.0.1.0/24` | Bastion host and NAT gateway |
   | Private | `10.0.2.0/24` | Internal instance |

3. Create an internet gateway and attach it to the VPC.

## Route the public subnet

Create a route table, add the route below, and associate the table with the public subnet.

| Destination | Target |
|---|---|
| `0.0.0.0/0` | Internet gateway |

This route is what makes a subnet public. The name you give it changes nothing.

## Route the private subnet

1. Create a NAT gateway **in the public subnet**, and give it an Elastic IP address. It needs the internet gateway to get out.
2. Wait until its state is **Available**.
3. Create a second route table, add this route, and associate the table with the private subnet.

| Destination | Target |
|---|---|
| `0.0.0.0/0` | NAT gateway |

## Launch two instances

| Instance | Subnet | Public IP | SSH allowed from |
|---|---|---|---|
| Bastion | Public | Yes | Your IP address |
| Internal | Private | No | The bastion's security group |

## Test it

Connect to the private instance through the bastion. `-J` makes the jump, so your private key stays on your computer:

```bash
ssh-add demokeypair.pem
ssh -J ec2-user@<bastion-public-ip> ec2-user@<private-ip>
```

Then try to reach the internet from the private instance:

```bash
ping -c 2 google.com
```

My instance at `10.0.2.47` had no public address, and the ping still got replies:

```
2 packets transmitted, 2 received, 0% packet loss, time 1001ms
```

## What I would change

In the lab, I pasted the private key into a file on the bastion and connected from there. That worked, but anyone who gets into the bastion could then log in to every server that accepts the key. `ssh -J` avoids it.

Session Manager goes one step further, because it needs no bastion and no open SSH port.

## Clean up

Delete these in order, because AWS blocks the later ones while the earlier ones exist:

1. Both instances
2. The NAT gateway
3. The Elastic IP address, which keeps costing money until you release it
4. The VPC, which also removes its subnets and route tables
