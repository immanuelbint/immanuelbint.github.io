---
title: Run a Lambda function when a file reaches S3
description: Connect an S3 upload event to a Python Lambda function and read the result in CloudWatch Logs.
sidebar:
  label: Lambda on S3 upload
  order: 4
---

Checking a bucket for new files on a schedule wastes work and reacts late. S3 can call a Lambda function as soon as a file arrives. This lab connects the two and prints the event, so you can see what a function receives.

I ran this lab in October 2025. The screenshots for every console step are in [aws-cloud-labs](https://github.com/immanuelbint/aws-cloud-labs/tree/main/05_lamda_automation).

## Create the function

1. Go to **Lambda > Create function > Author from scratch**.
2. Name it `DemoFunction` and choose a Python runtime. I used Python 3.13.
3. Let AWS create a new role with basic Lambda permissions. That role can write logs and nothing else.
4. Paste this code and choose **Deploy**:

```python
import json

def lambda_handler(event, context):
    print("Event:", event)
    return {
        'statusCode': 200,
        'body': json.dumps('Hello from Lambda!')
    }
```

## Connect the bucket

1. Create an S3 bucket in the same region as the function.
2. Open **Properties > Event notifications > Create event notification**.
3. Choose the **Put** event, and set the destination to `DemoFunction`.

:::caution[Avoid a loop]
A function that writes to the bucket that triggers it will call itself again and again, and you pay for every run. Write the results to a different bucket.
:::

## Test it

Upload any file to the bucket. Then open **CloudWatch > Log groups > /aws/lambda/DemoFunction** and choose the newest log stream.

The event is long, but a function usually needs only a few fields. These come from my test, with the bucket name replaced:

```json
{
  "Records": [
    {
      "eventSource": "aws:s3",
      "awsRegion": "us-east-1",
      "eventName": "ObjectCreated:Put",
      "s3": {
        "bucket": { "name": "my-demo-bucket" },
        "object": { "key": "etikaprofesi.txt", "size": 3247 }
      }
    }
  ]
}
```

The function ran about one second after the upload and finished in 2.21 ms.

## Use the event

To act on the file, read the bucket and key from the event. S3 encodes special characters in the key, so a space arrives as `+` and needs decoding:

```python
from urllib.parse import unquote_plus

def lambda_handler(event, context):
    for record in event["Records"]:
        bucket = record["s3"]["bucket"]["name"]
        key = unquote_plus(record["s3"]["object"]["key"])
        print(f"New file: s3://{bucket}/{key}")
```

I added this version while writing the note and have not run it in AWS. To open the file as well, the role needs `s3:GetObject` on that bucket.

:::note
The full event also holds the IP address of whoever uploaded the file. Leave it out of logs and screenshots you share.
:::

## Clean up

Delete the function, its log group, its IAM role, and the bucket.
