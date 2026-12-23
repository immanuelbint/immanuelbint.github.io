---
title: Give an EC2 instance access to S3 without access keys
description: Use an IAM role with a small policy so an EC2 instance can read and write one S3 bucket.
sidebar:
  label: EC2 access to S3 with IAM
  order: 1
---

An application on EC2 often needs files from S3. Saving access keys on the server works, but anyone who gets into the server can copy them. An IAM role gives the instance temporary credentials instead, and the policy limits them to one bucket.

I ran this lab in September 2025. The screenshots for every console step are in [aws-cloud-labs](https://github.com/immanuelbint/aws-cloud-labs/tree/main/02_ec2_s3_iam).

![A user reaches the EC2 web server over HTTP, and the instance reaches S3 through an IAM role](./images/ec2-s3-iam-diagram.png)

## Create the bucket

In the S3 console, create a bucket with a unique name and keep the default settings. New buckets block public access, and S3 [encrypts new objects by default](https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-encryption-faq.html).

## Write the policy

Go to **IAM > Policies > Create policy**, open the JSON editor, and paste this with your own bucket name:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::my-lab-bucket/*"
    }
  ]
}
```

The policy allows uploads and downloads in one bucket and nothing else. `AmazonS3FullAccess` would also work, but it lets the instance read and delete data in every bucket in the account.

## Create the role

1. Go to **IAM > Roles > Create role**.
2. Choose **AWS service**, then **EC2**.
3. Attach the policy you just made and give the role a name.

## Launch the instance

Launch an Amazon Linux instance with these settings:

- **Security group:** allow HTTP from anywhere, and SSH from your own IP address only.
- **IAM instance profile** (under Advanced details): the role from the last step.
- **User data** (also under Advanced details): this script, which installs a web server at first boot.

```bash
#!/bin/bash
yum update -y
yum install -y httpd
systemctl enable --now httpd
echo "Hello World, from $(hostname -f)" > /var/www/html/index.html
```

Open the instance's public IP address in a browser. The hello message shows that the script ran.

## Test the access

Connect to the instance, then upload a file and download it again:

```bash
echo "Hello world from $(hostname)" > hello.txt
aws s3 cp hello.txt s3://my-lab-bucket/
rm hello.txt
aws s3 cp s3://my-lab-bucket/hello.txt .
```

I never ran `aws configure`, and the download still worked:

![The file is deleted locally, downloaded from S3 with aws s3 cp, and listed again](./images/s3-download.png)

Now check the limit. This should fail with `AccessDenied`, because the policy does not allow listing:

```bash
aws s3 ls s3://my-lab-bucket/
```

## Clean up

Terminate the instance, empty and delete the bucket, then delete the role and the policy.
