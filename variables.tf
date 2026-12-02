variable "cloudflare_account_id" {
  description = "Cloudflare account ID containing the Workers."
  type        = string
}

variable "zone_id" {
  description = "Cloudflare DNS zone ID containing the application hostnames."
  type        = string
}

variable "zone_name" {
  description = "Public root domain used by the applications (e.g. example.com)."
  type        = string
}

variable "owner_email" {
  description = "Primary owner email address authorized for private Workers and Cloudflare Access."
  type        = string
}

variable "access_org_domain" {
  description = "Cloudflare Zero Trust App Launcher domain (e.g. myteam.cloudflareaccess.com)."
  type        = string
}

variable "workers_dev_subdomain" {
  description = "Cloudflare workers.dev account subdomain (e.g. myaccount.workers.dev)."
  type        = string
}

variable "access_idp_id" {
  description = "Cloudflare Access identity provider UUID allowed on protected apps."
  type        = string
}

variable "trader_do_namespace_id" {
  description = "Existing Durable Object namespace ID bound to the Journal Worker."
  type        = string
}

variable "kv_namespaces" {
  description = "Map of KV namespace title => existing namespace ID."
  type        = map(string)
}

variable "dkim_public_key" {
  description = "Cloudflare Email Routing DKIM TXT record content."
  type        = string
}

variable "worker_versions" {
  description = "Existing immutable Worker version & deployment IDs retained in Terraform state."
  type = map(object({
    id                 = string
    deployment_id      = string
    compatibility_date = string
  }))
}

variable "journal_ingest_secret" {
  description = "Optional secret used by the Journal ingestion endpoint. Set only when rotating the NinjaTrader client and Worker together."
  type        = string
  sensitive   = true
  default     = ""
}

variable "health_ingest_token" {
  description = "Bearer token used to post structured nutrition entries to the health ingest endpoint."
  type        = string
  sensitive   = true
  default     = ""
}
