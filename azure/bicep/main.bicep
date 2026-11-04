// Entry point: one resource group, one module per piece of work.
//   az deployment group create -g agentic-rag-rg -f azure/bicep/main.bicep -p azure/bicep/main.bicepparam
targetScope = 'resourceGroup'

param location string = resourceGroup().location
@description('Foundry and Search may need a different region than storage; set it if one is unavailable in the group region.')
param modelLocation string = location

param storageAccountName string
param containerName string = 'knowledge-documents'
param searchName string
@allowed(['free', 'basic', 'standard'])
param searchSku string = 'free'
param foundryName string
param operatorPrincipalId string

module storage 'storage.bicep' = {
  name: 'storage'
  params: { location: location, storageAccountName: storageAccountName, containerName: containerName }
}

module search 'search.bicep' = {
  name: 'search'
  params: { location: modelLocation, searchName: searchName, sku: searchSku }
}

module foundry 'foundry.bicep' = {
  name: 'foundry'
  params: { location: modelLocation, foundryName: foundryName }
}

module roles 'roles.bicep' = {
  name: 'roles'
  dependsOn: [storage, foundry]
  params: {
    storageAccountName: storageAccountName
    foundryName: foundryName
    searchName: searchName
    searchPrincipalId: search.outputs.searchPrincipalId
    operatorPrincipalId: operatorPrincipalId
  }
}

output searchEndpoint string = search.outputs.searchEndpoint
output openAiBaseUrl string = foundry.outputs.openAiBaseUrl
output storageAccountName string = storage.outputs.storageAccountName
