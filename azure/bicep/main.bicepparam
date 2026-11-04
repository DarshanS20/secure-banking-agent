using 'main.bicep'

// Replace the placeholders. Names for storage, search and foundry must be globally unique.
param storageAccountName = 'ragkb8c2821da'
param searchName = 'agentic-rag-search-REPLACE'
param foundryName = 'agentic-rag-foundry-REPLACE'
param searchSku = 'free'
// Foundry does not support belgiumcentral; francecentral offers all the deployed models (see
// azure/check_model_availability.sh). Storage stays in the resource group's region.
param modelLocation = 'francecentral'
param operatorPrincipalId = 'REPLACE-with-az-ad-signed-in-user-show-id'
