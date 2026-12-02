resource "cloudflare_worker" "apps" {
  for_each   = local.workers
  account_id = var.cloudflare_account_id
  name       = each.key

  observability = {
    enabled             = false
    head_sampling_rate  = 1
    redact_query_string = false
    logs = {
      enabled            = each.value.logs_enabled
      head_sampling_rate = 1
      persist            = true
      # The live Workers API reports invocation logging enabled even when its
      # log collection toggle is off. Mirror that independent setting to avoid
      # Terraform trying to rewrite it on every plan.
      invocation_logs = true
    }
    traces = {
      enabled            = each.value.traces_enabled
      head_sampling_rate = 1
      persist            = true
    }
  }

  subdomain = {
    enabled          = each.value.subdomain_enabled
    previews_enabled = each.value.subdomain_previews_enabled
  }
}

# New product names are provisioned from checked-in artifacts. This keeps the
# planned release under Terraform rather than Wrangler or a manual dashboard
# upload. Do not apply until the routing changes have been reviewed.
resource "cloudflare_workers_script" "new_apps" {
  for_each    = local.new_worker_scripts
  account_id  = var.cloudflare_account_id
  script_name = each.key

  compatibility_date = each.value.compatibility_date
  main_module        = each.value.main_module
  content_file       = each.value.content_file
  content_sha256     = each.value.content_file == null ? null : filesha256(each.value.content_file)
  assets             = each.value.assets
  bindings           = each.value.bindings
  bindings_inherit   = "strict"
  migrations         = try(each.value.migrations, null)
}

# These imported script records own the deployable code for the existing
# Workers too. The live bindings are preserved explicitly and secrets are
# inherited from each script's previous version.
resource "cloudflare_workers_script" "existing_apps" {
  for_each    = { for name, config in local.existing_worker_scripts : name => config if name != "gencdogus-health" }
  account_id  = var.cloudflare_account_id
  script_name = each.key

  # Worker metadata updates change computed deployment timestamps. Apply those
  # before uploading a new script version so the provider does not race itself.
  depends_on = [cloudflare_worker.apps]

  compatibility_date = each.value.compatibility_date
  main_module        = "worker.js"
  content_file       = each.value.content_file
  content_sha256     = filesha256(each.value.content_file)
  bindings           = each.value.bindings
  bindings_inherit   = "strict"

  # Cloudflare resolves inherited bindings to their live types and values on
  # readback. Keep bindings attached while Terraform updates the checked-in
  # code; the provider otherwise plans to delete or rewrite them on every run.
  lifecycle {
    ignore_changes = [bindings]
  }
}

resource "cloudflare_d1_database" "health_nutrition" {
  account_id = var.cloudflare_account_id
  name       = "gencdogus-health-nutrition"
  read_replication = {
    mode = "disabled"
  }
}

# Health displays workouts (KV) and Muse-ingested nutrition entries (D1).
# Workers AI has been removed; Muse posts finished macros to health-ingest.gencdogus.net.
resource "cloudflare_workers_script" "health_app" {
  account_id         = var.cloudflare_account_id
  script_name        = "gencdogus-health"
  compatibility_date = local.existing_worker_scripts["gencdogus-health"].compatibility_date
  main_module        = "worker.js"
  content_file       = local.existing_worker_scripts["gencdogus-health"].content_file
  content_sha256     = filesha256(local.existing_worker_scripts["gencdogus-health"].content_file)
  bindings = concat(
    [
      { name = "ALLOWED_EMAIL", type = "inherit" },
      { name = "GYM_STORAGE", type = "inherit" },
      { name = "NUTRITION_DB", type = "d1", id = cloudflare_d1_database.health_nutrition.id },
      { name = "WORKERS_DEV_INGEST_HOST", type = "plain_text", text = "gencdogus-health.${var.workers_dev_subdomain}" }
    ],
    var.health_ingest_token == "" ? [] : [{
      name = "HEALTH_INGEST_TOKEN"
      type = "secret_text"
      text = var.health_ingest_token
    }]
  )
  bindings_inherit = "strict"
  depends_on       = [cloudflare_worker.apps]
}

moved {
  from = cloudflare_workers_script.existing_apps["gencdogus-health"]
  to   = cloudflare_workers_script.health_app
}

# Retire gencdogus-ai cleanly: forget the script resource so Terraform does not
# issue a duplicate DELETE alongside cloudflare_worker.apps["gencdogus-ai"].
removed {
  from = cloudflare_workers_script.ai_app

  lifecycle {
    destroy = false
  }
}

# Retire gencdogus-admin cleanly: move and forget script/version/deployment
# snapshots so Terraform does not issue duplicate DELETEs alongside
# cloudflare_worker.apps["gencdogus-admin"].
moved {
  from = cloudflare_workers_script.existing_apps["gencdogus-admin"]
  to   = cloudflare_workers_script.retired_admin
}

removed {
  from = cloudflare_workers_script.retired_admin

  lifecycle {
    destroy = false
  }
}

moved {
  from = cloudflare_worker_version.apps["gencdogus-admin"]
  to   = cloudflare_worker_version.retired_admin
}

removed {
  from = cloudflare_worker_version.retired_admin

  lifecycle {
    destroy = false
  }
}

moved {
  from = cloudflare_workers_deployment.apps["gencdogus-admin"]
  to   = cloudflare_workers_deployment.retired_admin
}

removed {
  from = cloudflare_workers_deployment.retired_admin

  lifecycle {
    destroy = false
  }
}

# Import scripts under superseded names only while they remain in the legacy
# map. Removing a name retires that old script through Terraform.
resource "cloudflare_workers_script" "legacy_apps" {
  for_each    = local.legacy_worker_scripts
  account_id  = var.cloudflare_account_id
  script_name = each.key

  compatibility_date = each.value.compatibility_date
  main_module        = each.value.main_module
  content_file       = each.value.content_file
  content_sha256     = each.value.content_file == null ? null : filesha256(each.value.content_file)
  assets             = each.value.assets
  bindings           = each.value.bindings
  bindings_inherit   = each.value.bindings_inherit
  force              = each.value.force

  # Retire legacy scripts only after the Journal's Durable Object transfer has
  # committed. Cloudflare rejects deleting a Worker while it owns a namespace
  # still referenced by another Worker.
  depends_on = [cloudflare_workers_script.new_apps["gencdogus-journal"]]

  lifecycle {
    # Keep the imported script payload intact while staging its deletion.
    ignore_changes = [
      compatibility_date,
      compatibility_flags,
      content_type,
      files,
      body_part,
    ]
  }
}

resource "cloudflare_workers_kv_namespace" "app_data" {
  for_each   = local.kv_namespaces
  account_id = var.cloudflare_account_id
  title      = each.key
}

# Worker versions are immutable snapshots. Import the live snapshots first;
# Terraform must not upload or replace one during the adoption plan.
resource "cloudflare_worker_version" "apps" {
  for_each   = local.worker_versions
  account_id = var.cloudflare_account_id
  worker_id  = each.key

  # Existing versions are immutable and may contain redacted secret bindings or
  # asset manifests the provider cannot reconstruct byte-for-byte. Keep the
  # imported snapshot intact. New releases will be created as distinct versions
  # and selected by a reviewed deployment plan.
  lifecycle {
    ignore_changes = all
  }
}

resource "cloudflare_workers_custom_domain" "apps" {
  for_each   = local.worker_domains
  account_id = var.cloudflare_account_id
  hostname   = each.key
  service = contains(keys(local.new_worker_scripts), each.value.worker) ? (
    cloudflare_workers_script.new_apps[each.value.worker].script_name
  ) : cloudflare_worker.apps[each.value.worker].name
  zone_id          = var.zone_id
  zone_name        = var.zone_name
  enabled          = true
  previews_enabled = false
}

resource "cloudflare_workers_deployment" "apps" {
  for_each    = local.worker_versions
  account_id  = var.cloudflare_account_id
  script_name = each.key
  strategy    = "percentage"
  versions = [{
    percentage = 100
    version_id = each.value.id
  }]

  # The imported deployment is the live routing baseline. Do not rewrite
  # provider-generated author/source metadata while adopting it.
  lifecycle {
    ignore_changes = all
  }
}

# DNS for Worker custom domains is created and deleted with the custom-domain
# resources above. These are the independent mail, verification, and www records.
resource "cloudflare_dns_record" "independent" {
  for_each = local.dns_records

  zone_id  = var.zone_id
  name     = each.value.name
  type     = each.value.type
  content  = each.value.content
  ttl      = 1
  proxied  = each.value.proxied
  priority = try(each.value.priority, null)
}

resource "cloudflare_zero_trust_access_policy" "apps" {
  for_each = local.access_policies

  account_id       = var.cloudflare_account_id
  name             = each.value.name
  decision         = each.value.decision
  include          = each.value.include
  session_duration = "24h"
}

resource "cloudflare_zero_trust_access_application" "apps" {
  for_each = local.access_applications

  account_id                = var.cloudflare_account_id
  name                      = each.value.name
  domain                    = each.value.domain
  type                      = each.value.type
  self_hosted_domains       = try(each.value.destinations, null) != null ? null : (contains(["self_hosted", "ssh", "vnc", "rdp", "mcp_portal"], each.value.type) ? each.value.self_hosted_domains : null)
  destinations              = try(each.value.destinations, null)
  enable_binding_cookie     = try(each.value.enable_binding_cookie, null)
  options_preflight_bypass  = try(each.value.options_preflight_bypass, null)
  session_duration          = "24h"
  allowed_idps              = each.value.allowed_idps
  auto_redirect_to_identity = each.value.auto_redirect_to_identity
  app_launcher_visible      = each.value.app_launcher_visible
  policies = [{
    id         = cloudflare_zero_trust_access_policy.apps[each.value.policy].id
    precedence = 1
  }]
}
