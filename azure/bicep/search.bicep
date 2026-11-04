// Azure AI Search. The index, knowledge source and knowledge base are data-plane objects created
// by the ingest step, not by this template.
param location string
param searchName string

@allowed(['free', 'basic', 'standard'])
param sku string = 'free'

resource search 'Microsoft.Search/searchServices@2025-05-01' = {
  name: searchName
  location: location
  sku: { name: sku }
  // A managed identity lets Search read Blob and call the Foundry models without keys. The free
  // tier may not support it; if the deployment rejects it, set sku to basic or remove this block.
  identity: sku == 'free' ? null : { type: 'SystemAssigned' }
  properties: {
    replicaCount: 1
    partitionCount: 1
    hostingMode: 'Default'
    semanticSearch: sku == 'free' ? 'free' : 'standard'
    authOptions: {
      aadOrApiKey: { aadAuthFailureMode: 'http401WithBearerChallenge' }
    }
  }
}

output searchName string = search.name
output searchEndpoint string = 'https://${search.name}.search.windows.net'
output searchPrincipalId string = sku == 'free' ? '' : search.identity.principalId
