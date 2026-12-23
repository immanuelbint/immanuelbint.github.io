---
title: Trigger a CloudWatch alarm on high CPU
description: Create an EC2 CPU alarm, load the instance until it fires, and avoid the Insufficient data state.
sidebar:
  label: CloudWatch CPU alarm
  order: 3
---

You only know an alarm works once you have seen it fire. This lab creates a CPU alarm for an EC2 instance, then puts the instance under load until the alarm acts.

I ran this lab in September 2025. The screenshots for every console step are in [aws-cloud-labs](https://github.com/immanuelbint/aws-cloud-labs/tree/main/04_cloudwatch_monitoring).

## Launch the instance

Launch a small Amazon Linux instance that you can connect to over SSH. Under **Advanced details**, turn on **Detailed CloudWatch monitoring**, which sends metrics every minute instead of every five. It has a small extra cost.

## Create the alarm

1. Go to **CloudWatch > Alarms > Create alarm**.
2. Choose **EC2 > Per-Instance Metrics > CPUUtilization** for your instance.
3. Use these settings:

   | Setting | Value |
   |---|---|
   | Period | 1 minute |
   | Condition | Greater than 90 |
   | Datapoints to alarm | 2 out of 2 |

4. Pick an action. I chose **Terminate this instance** so the result was easy to see.
5. Name it `HighCPUAlarm`.

:::danger
The terminate action deletes the instance. Use it only on a test instance. For a real server, send a notification through SNS.
:::

## Create the load

Connect to the instance and run `stress` for ten minutes:

```bash
sudo yum install -y stress
stress --cpu 2 --timeout 600
```

Set `--cpu` to the number of vCPUs, or the average may stay below 90%.

## Watch it fire

CPU use went above 90%, the alarm changed to **In alarm**, and AWS terminated the instance:

![HighCPUAlarm in the In alarm state, with a long grey Insufficient data period before it](./images/cpu-alarm.png)

## The grey bar

The bar under the graph is grey for most of the test, which means **Insufficient data**. The graph shows why: I ran this test with basic monitoring, so the points are five minutes apart, but the alarm expected one every minute. For most checks, it had nothing to look at. The steps above turn on detailed monitoring to avoid this.

An alarm in that state cannot warn you. Make the period match the metric:

- With detailed monitoring, use a 1-minute period.
- With basic monitoring, use 5 minutes or longer.

## Test the action without load

To check only the notification, set the state by hand. The alarm goes back to its real state at the next check:

```bash
aws cloudwatch set-alarm-state \
  --alarm-name HighCPUAlarm \
  --state-value ALARM \
  --state-reason "Testing the notification"
```

This runs the alarm's real action, so do not try it on an alarm that terminates something you need.

## Clean up

Delete the alarm, and terminate the instance if the alarm has not done it.
