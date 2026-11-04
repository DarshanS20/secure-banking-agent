#!/usr/bin/env bash
# Create a resource group in Belgium Central with a Blob container, and upload the knowledge
# documents (the TAU *.json files) to it. Safe to re-run: existing resources are kept and
# blobs are overwritten with identical content.
#
#   az login
#   ./azure/provision_knowledge_storage.sh                 # create + upload
#   ./azure/provision_knowledge_storage.sh --dry-run       # print what would run
#
# Override any default through the environment, e.g. STORAGE_ACCOUNT=ragkbdemo123.
# Metadata/label sidecars (app/retrieval/document_*.json) are NOT uploaded: ingestion treats every
# *.json blob in the container as a knowledge document.
set -euo pipefail

LOCATION="${LOCATION:-belgiumcentral}"
RESOURCE_GROUP="${RESOURCE_GROUP:-agentic-rag-rg}"
CONTAINER="${KNOWLEDGE_BLOB_CONTAINER:-knowledge-documents}"
DOCUMENTS_DIR="${DOCUMENTS_DIR:-$(cd "$(dirname "$0")/.." && pwd)/third_party/tau_banking/data/documents}"
DRY_RUN=false
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=true

run() {
  if $DRY_RUN; then printf '+ %s\n' "$*"; else "$@"; fi
}

command -v az >/dev/null || { echo "Azure CLI (az) is required" >&2; exit 1; }
[[ -d "$DOCUMENTS_DIR" ]] || { echo "Documents directory not found: $DOCUMENTS_DIR" >&2; exit 1; }
count=$(find "$DOCUMENTS_DIR" -maxdepth 1 -name '*.json' | wc -l | tr -d ' ')
[[ "$count" -gt 0 ]] || { echo "No *.json documents in $DOCUMENTS_DIR" >&2; exit 1; }

if $DRY_RUN; then
  SUBSCRIPTION_ID="<subscription-id>"
else
  az account show >/dev/null 2>&1 || { echo "Run 'az login' first" >&2; exit 1; }
  SUBSCRIPTION_ID=$(az account show --query id -o tsv)
fi

# Storage account names are global: 3-24 lowercase letters and digits.
if [[ -z "${STORAGE_ACCOUNT:-}" ]]; then
  suffix=$(printf '%s' "$SUBSCRIPTION_ID" | shasum | cut -c1-8)
  STORAGE_ACCOUNT="ragkb${suffix}"
fi
echo "Region:          $LOCATION"
echo "Resource group:  $RESOURCE_GROUP"
echo "Storage account: $STORAGE_ACCOUNT"
echo "Container:       $CONTAINER"
echo "Documents:       $count files from $DOCUMENTS_DIR"

run az group create --name "$RESOURCE_GROUP" --location "$LOCATION" --output none

run az storage account create \
  --name "$STORAGE_ACCOUNT" --resource-group "$RESOURCE_GROUP" --location "$LOCATION" \
  --sku Standard_LRS --kind StorageV2 --min-tls-version TLS1_2 \
  --allow-blob-public-access false --output none

# Entra-ID uploads need a data-plane role; the account owner role alone is not enough.
if ! $DRY_RUN; then
  me=$(az ad signed-in-user show --query id -o tsv)
  scope=$(az storage account show --name "$STORAGE_ACCOUNT" --resource-group "$RESOURCE_GROUP" --query id -o tsv)
  az role assignment create --assignee-object-id "$me" --assignee-principal-type User \
    --role "Storage Blob Data Contributor" --scope "$scope" --output none || \
    echo "Could not assign Storage Blob Data Contributor (needs Owner); assign it in the portal." >&2
  echo "Waiting for the role assignment to take effect..."
  sleep 30
fi

run az storage container create \
  --account-name "$STORAGE_ACCOUNT" --name "$CONTAINER" --auth-mode login --output none

run az storage blob upload-batch \
  --account-name "$STORAGE_ACCOUNT" --destination "$CONTAINER" \
  --source "$DOCUMENTS_DIR" --pattern '*.json' --overwrite --auth-mode login --output none

if ! $DRY_RUN; then
  uploaded=$(az storage blob list --account-name "$STORAGE_ACCOUNT" --container-name "$CONTAINER" \
    --auth-mode login --query 'length(@)' -o tsv)
  echo "Uploaded blobs: $uploaded (expected $count)"
  [[ "$uploaded" == "$count" ]] || { echo "Blob count differs from the local file count" >&2; exit 1; }
  echo
  echo "Next: put the connection string in .env (do not commit it):"
  echo "  az storage account show-connection-string --name $STORAGE_ACCOUNT --resource-group $RESOURCE_GROUP --query connectionString -o tsv"
  echo "  AZURE_STORAGE_CONNECTION_STRING=<that value>"
  echo "  KNOWLEDGE_BLOB_CONTAINER=$CONTAINER"
fi
