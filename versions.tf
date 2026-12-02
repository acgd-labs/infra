terraform {
  required_version = ">= 1.5.0"

  # HCP Terraform stores state only. Set the workspace execution mode to
  # Local so plans run on the GitHub Actions runner, never in HCP Terraform.
  cloud {
    organization = "dg_labs"
    workspaces {
      name = "infra-cloudflare"
    }
  }

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.0"
    }
  }
}

provider "cloudflare" {
}
