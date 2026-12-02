locals {
  existing_worker_scripts = {
    "gencdogus-finance" = {
      compatibility_date = "2026-11-12"
      content_file       = "${path.module}/.build/finance/worker.js"
      bindings = [
        { name = "ALLOWED_EMAIL_DOMAIN", type = "inherit" },
        { name = "WORKERS_DEV_INGEST_HOST", type = "inherit" },
        { name = "FINANCE_INGEST_TOKEN", type = "inherit" },
        { name = "FINANCE_DATA", type = "inherit" }
      ]
    }
    "gencdogus-health" = {
      compatibility_date = "2024-11-01"
      content_file       = "${path.module}/.build/health/worker.js"
      bindings = [
        { name = "ALLOWED_EMAIL", type = "inherit" },
        { name = "GYM_STORAGE", type = "inherit" }
      ]
    }
    "gencdogus-landing" = {
      compatibility_date = "2024-11-01"
      content_file       = "${path.module}/.build/landing/worker.js"
      bindings           = []
    }
  }

  workers = {
    "gencdogus-finance" = {
      logs_enabled               = false
      traces_enabled             = false
      subdomain_enabled          = true
      subdomain_previews_enabled = true
    }
    "gencdogus-health" = {
      logs_enabled               = false
      traces_enabled             = false
      subdomain_enabled          = true
      subdomain_previews_enabled = false
    }
    "gencdogus-landing" = {
      logs_enabled               = false
      traces_enabled             = false
      subdomain_enabled          = false
      subdomain_previews_enabled = false
    }
  }

  legacy_worker_scripts = {}

  new_worker_scripts = {
    "gencdogus-architecture" = {
      compatibility_date = "2026-11-13"
      main_module        = null
      content_file       = null
      bindings           = []
      assets = {
        directory = "${path.module}/apps/architecture/site"
        config = {
          base_path          = "/"
          html_handling      = "auto-trailing-slash"
          not_found_handling = "none"
          run_worker_first   = false
        }
      }
    }
    "gencdogus-journal" = {
      compatibility_date = "2026-11-10"
      main_module        = "worker.js"
      content_file       = "${path.module}/.build/journal/worker.js"
      assets             = null
      bindings = concat(
        [
          {
            name         = "TRADER_DO"
            type         = "durable_object_namespace"
            class_name   = "TraderAccountDO"
            namespace_id = var.trader_do_namespace_id
          },
          {
            name = "ALLOWED_EMAIL"
            type = "plain_text"
            text = var.owner_email
          }
        ],
        var.journal_ingest_secret == "" ? [] : [{
          name = "INGEST_SECRET"
          type = "secret_text"
          text = var.journal_ingest_secret
        }]
      )
    }
  }

  worker_versions = var.worker_versions
  kv_namespaces   = var.kv_namespaces

  # Standalone DNS records only. Worker-generated AAAA records are owned by
  # cloudflare_workers_custom_domain and intentionally are not duplicated here.
  dns_records = {
    domainconnect = {
      name    = "_domainconnect.${var.zone_name}"
      type    = "CNAME"
      content = "_domainconnect.gd.domaincontrol.com"
      proxied = true
    }
    www = {
      name    = "www.${var.zone_name}"
      type    = "CNAME"
      content = var.zone_name
      proxied = true
    }
    mail_route_1 = {
      name     = var.zone_name
      type     = "MX"
      content  = "route1.mx.cloudflare.net"
      priority = 41
      proxied  = false
    }
    mail_route_2 = {
      name     = var.zone_name
      type     = "MX"
      content  = "route2.mx.cloudflare.net"
      priority = 17
      proxied  = false
    }
    mail_route_3 = {
      name     = var.zone_name
      type     = "MX"
      content  = "route3.mx.cloudflare.net"
      priority = 63
      proxied  = false
    }
    mail_dkim = {
      name    = "cf2024-1._domainkey.${var.zone_name}"
      type    = "TXT"
      content = var.dkim_public_key
      proxied = false
    }
    mail_spf = {
      name    = var.zone_name
      type    = "TXT"
      content = "\"v=spf1 include:_spf.mx.cloudflare.net ~all\""
      proxied = false
    }
  }

  access_policies = {
    gencdogus_domain = {
      name     = "Allow Gencdogus Domain"
      decision = "allow"
      include  = [{ email_domain = { domain = var.zone_name } }]
    }
    journal_owner = {
      name     = "Allow Journal Owner"
      decision = "allow"
      include  = [{ email = { email = var.owner_email } }]
    }
    authorized_preview = {
      name     = "Allow Authorized Users"
      decision = "allow"
      include  = [{ email_domain = { domain = var.zone_name } }]
    }
  }

  access_applications = {
    finance = {
      name                      = "GD Labs Finance"
      domain                    = "finance.${var.zone_name}"
      type                      = "self_hosted"
      self_hosted_domains       = ["finance.${var.zone_name}"]
      allowed_idps              = [var.access_idp_id]
      auto_redirect_to_identity = false
      app_launcher_visible      = true
      policy                    = "gencdogus_domain"
    }
    journal = {
      name                      = "GD Labs Journal"
      domain                    = "journal.${var.zone_name}"
      type                      = "self_hosted"
      self_hosted_domains       = ["journal.${var.zone_name}"]
      allowed_idps              = [var.access_idp_id]
      auto_redirect_to_identity = true
      app_launcher_visible      = true
      policy                    = "journal_owner"
    }
    app_launcher = {
      name                      = "App Launcher"
      domain                    = var.access_org_domain
      type                      = "app_launcher"
      self_hosted_domains       = []
      allowed_idps              = []
      auto_redirect_to_identity = false
      app_launcher_visible      = null
      policy                    = "gencdogus_domain"
    }
    gym = {
      name                      = "GD Labs Gym"
      domain                    = "gym.${var.zone_name}"
      type                      = "self_hosted"
      self_hosted_domains       = ["gym.${var.zone_name}"]
      allowed_idps              = []
      auto_redirect_to_identity = false
      app_launcher_visible      = true
      policy                    = "gencdogus_domain"
    }
    preview_urls = {
      name                      = "All preview URLs"
      domain                    = null
      type                      = "self_hosted"
      self_hosted_domains       = []
      destinations              = [{ type = "all_preview_workers" }]
      enable_binding_cookie     = false
      options_preflight_bypass  = false
      allowed_idps              = null
      auto_redirect_to_identity = false
      app_launcher_visible      = true
      policy                    = "authorized_preview"
    }
  }

  worker_domains = {
    "${var.zone_name}"                = { worker = "gencdogus-landing" }
    "journal.${var.zone_name}"        = { worker = "gencdogus-journal" }
    "journal-ingest.${var.zone_name}" = { worker = "gencdogus-journal" }
    "health.${var.zone_name}"         = { worker = "gencdogus-health" }
    "health-ingest.${var.zone_name}"  = { worker = "gencdogus-health" }
    "architecture.${var.zone_name}"   = { worker = "gencdogus-architecture" }
    "finance.${var.zone_name}"        = { worker = "gencdogus-finance" }
    "finance-ingest.${var.zone_name}" = { worker = "gencdogus-finance" }
  }
}
