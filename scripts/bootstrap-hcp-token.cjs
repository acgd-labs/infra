const fs = require("node:fs");
const path = require("node:path");

const orgToken = process.env.TF_API_ORG_TOKEN;
const githubToken = process.env.GH_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const runnerTemp = process.env.RUNNER_TEMP;
const organization = "dg_labs";
const workspaceName = "infra-cloudflare";
const teamName = "infra-cloudflare-ci";

if (!orgToken || !githubToken || !repository || !runnerTemp) {
  throw new Error("Missing required token-bootstrap environment variables.");
}

const sodium = require(path.join(runnerTemp, "tfc-secret-encryption", "node_modules", "libsodium-wrappers"));

async function terraformApi(method, endpoint, body) {
  const response = await fetch(`https://app.terraform.io/api/v2${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${orgToken}`,
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`HCP Terraform API ${method} ${endpoint} failed with HTTP ${response.status}.`);
  }
  return response.status === 204 ? null : response.json();
}

async function githubApi(method, endpoint, body) {
  const response = await fetch(`https://api.github.com${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${githubToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2026-03-10",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`GitHub API ${method} ${endpoint} failed with HTTP ${response.status}.`);
  }
  return response.status === 204 ? null : response.json();
}

async function main() {
  await sodium.ready;

  const workspace = await terraformApi("GET", `/organizations/${organization}/workspaces/${workspaceName}`);
  const workspaceId = workspace.data?.id;
  if (!workspaceId) throw new Error("The configured HCP Terraform workspace was not found.");
  if (workspace.data?.attributes?.name !== workspaceName || workspace.data?.attributes?.["execution-mode"] !== "local") {
    throw new Error("HCP Terraform workspace identity or local execution mode does not match the configured target.");
  }

  const teams = await terraformApi("GET", `/organizations/${organization}/teams?page%5Bsize%5D=100`);
  const organizationDetails = await terraformApi("GET", `/organizations/${organization}`);
  const availableTeamNames = teams.data?.map((entry) => entry.attributes?.name).filter(Boolean) ?? [];
  process.stdout.write(`HCP team metadata: can-create-team=${organizationDetails.data?.attributes?.["can-create-team"] ?? "unknown"}; teams=${availableTeamNames.join(",") || "none"}.\n`);
  let team = teams.data?.find((entry) => entry.attributes?.name === teamName);
  if (!team) {
    const created = await terraformApi("POST", `/organizations/${organization}/teams`, {
      data: {
        type: "teams",
        attributes: { name: teamName, visibility: "secret" },
      },
    });
    team = created.data;
  }
  if (!team?.id) throw new Error("Could not resolve the Terraform CI team.");

  const access = await terraformApi("GET", `/team-workspaces?filter%5Bworkspace%5D%5Bid%5D=${encodeURIComponent(workspaceId)}&page%5Bsize%5D=100`);
  const existingAccess = access.data?.find((entry) => entry.relationships?.team?.data?.id === team.id);
  const teamAccessBody = {
    data: {
      type: "team-workspaces",
      attributes: {
        access: "custom",
        "state-versions": "write",
        "workspace-locking": true,
      },
      relationships: {
        workspace: { data: { type: "workspaces", id: workspaceId } },
        team: { data: { type: "teams", id: team.id } },
      },
    },
  };

  if (existingAccess) {
    await terraformApi("PATCH", `/team-workspaces/${existingAccess.id}`, {
      data: { type: "team-workspaces", attributes: teamAccessBody.data.attributes },
    });
  } else {
    await terraformApi("POST", "/team-workspaces", teamAccessBody);
  }

  const tokenResponse = await terraformApi("POST", `/teams/${team.id}/authentication-tokens`, {
    data: {
      type: "authentication-tokens",
      attributes: { description: "GitHub Actions state access for acgd-labs/infra" },
    },
  });
  const teamToken = tokenResponse.data?.attributes?.token;
  if (!teamToken) throw new Error("HCP Terraform did not return the new team token.");

  const encodedRepository = repository.split("/").map(encodeURIComponent).join("/");
  const publicKey = await githubApi("GET", `/repos/${encodedRepository}/actions/secrets/public-key`);
  const encryptedValue = sodium.crypto_box_seal(
    sodium.from_string(teamToken),
    sodium.from_base64(publicKey.key, sodium.base64_variants.ORIGINAL),
  );
  await githubApi("PUT", `/repos/${encodedRepository}/actions/secrets/TF_API_TOKEN`, {
    encrypted_value: sodium.to_base64(encryptedValue, sodium.base64_variants.ORIGINAL),
    key_id: publicKey.key_id,
  });

  const envPath = process.env.GITHUB_ENV;
  if (!envPath) throw new Error("GitHub Actions environment file is unavailable.");
  fs.appendFileSync(envPath, `TF_TOKEN_app_terraform_io=${teamToken}\n`);
  process.stdout.write(`::add-mask::${teamToken}\n`);
  process.stdout.write(`Configured ${teamName} with workspace-scoped state-version write and locking access on ${workspaceName}; updated the repository TF_API_TOKEN secret.\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
