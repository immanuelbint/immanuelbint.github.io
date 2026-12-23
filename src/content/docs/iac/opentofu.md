---
title: First OpenTofu configuration
description: Install OpenTofu and create an EC2 instance with it.
---

OpenTofu is an open source fork of Terraform. It uses the same configuration language, so most Terraform examples also work with the `tofu` command.

## Install

On macOS:

```bash
brew install opentofu
```

On Linux, follow the [official install guide](https://opentofu.org/docs/intro/install/) for your distribution, since most need an extra package repository.

## Basic commands
1. Initialize a working directory:

```bash
tofu init
```

2. Validate configuration:

```bash
tofu validate
```

3. Apply infrastructure:

```bash
tofu apply
```

## Example: create an EC2 instance

AMI IDs differ between regions, so replace the placeholder with a current one from yours. AWS may charge you for the instance.

```hcl
provider "aws" {
  region = "us-east-1"
}

resource "aws_instance" "web" {
  ami           = "<your-ami-id>"
  instance_type = "t3.micro"

  tags = {
    Name = "opentofu-web"
  }
}
```

Run:

```bash
tofu init
tofu plan
tofu apply
```

Delete the instance when you finish:

```bash
tofu destroy
```
