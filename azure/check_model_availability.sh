#!/usr/bin/env bash
# List which Foundry (Azure OpenAI) models are deployable in each region for this subscription.
# Read-only: it calls the model catalog API and costs nothing.
#
#   ./azure/check_model_availability.sh                         # default model names
#   ./azure/check_model_availability.sh gpt-4.1-mini gpt-5-mini # your own list
#   REGIONS="belgiumcentral swedencentral" ./azure/check_model_availability.sh
#
# Output: region <tab> model <tab> version <tab> deployment SKUs. A region with no row for a
# model does not offer it. Quota is separate: see `az cognitiveservices usage list -l <region>`.
set -euo pipefail

command -v az >/dev/null || { echo "Azure CLI (az) is required" >&2; exit 1; }
az account show >/dev/null 2>&1 || { echo "Run 'az login' first" >&2; exit 1; }

MODELS=("$@")
[[ ${#MODELS[@]} -gt 0 ]] || MODELS=(gpt-4.1-nano gpt-4.1-mini text-embedding-3-small)

if [[ -z "${REGIONS:-}" ]]; then
  REGIONS=$(az account list-locations --query "[?metadata.regionType=='Physical'].name" -o tsv)
fi

# A JMESPath filter on the model names (contains() per name, OR-ed together).
filter=""
for m in "${MODELS[@]}"; do
  filter+="${filter:+ || }model.name=='${m}'"
done

printf 'region\tmodel\tversion\tskus\n'
for region in $REGIONS; do
  az cognitiveservices model list --location "$region" \
    --query "[?kind=='OpenAI' && (${filter})].[ '${region}', model.name, model.version, join(',', model.skus[].name) ]" \
    -o tsv 2>/dev/null || true
done | sort -u
