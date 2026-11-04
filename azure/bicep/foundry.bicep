// Microsoft Foundry resource, one project, and the model deployments. Deployment names equal the
// model names so OPENAI_BASE_URL needs no per-role overrides.
param location string
param foundryName string
param projectName string = 'agentic-rag'

@description('Deployments to create. sku GlobalStandard is the most widely available; some regions only offer Standard.')
param deployments array = [
  { name: 'gpt-5.4-nano', model: 'gpt-5.4-nano', version: '2026-03-17', sku: 'GlobalStandard', capacity: 50 }
  { name: 'gpt-5.4-mini', model: 'gpt-5.4-mini', version: '2026-03-17', sku: 'GlobalStandard', capacity: 50 }
  { name: 'gpt-4.1', model: 'gpt-4.1', version: '2025-04-14', sku: 'GlobalStandard', capacity: 30 }
  { name: 'gpt-4.1-nano', model: 'gpt-4.1-nano', version: '2025-04-14', sku: 'GlobalStandard', capacity: 30 }
  { name: 'text-embedding-3-small', model: 'text-embedding-3-small', version: '1', sku: 'GlobalStandard', capacity: 50 }
]

resource foundry 'Microsoft.CognitiveServices/accounts@2025-06-01' = {
  name: foundryName
  location: location
  kind: 'AIServices'
  sku: { name: 'S0' }
  identity: { type: 'SystemAssigned' }
  properties: {
    customSubDomainName: foundryName
    allowProjectManagement: true
    publicNetworkAccess: 'Enabled'
  }
}

resource project 'Microsoft.CognitiveServices/accounts/projects@2025-06-01' = {
  parent: foundry
  name: projectName
  location: location
  identity: { type: 'SystemAssigned' }
  properties: {}
}

// Deployments are created one after another: parallel creation on one account is rejected.
@batchSize(1)
resource modelDeployments 'Microsoft.CognitiveServices/accounts/deployments@2025-06-01' = [for d in deployments: {
  parent: foundry
  name: d.name
  sku: { name: d.sku, capacity: d.capacity }
  properties: {
    model: { format: 'OpenAI', name: d.model, version: d.version }
  }
}]

output foundryName string = foundry.name
output foundryId string = foundry.id
output openAiBaseUrl string = 'https://${foundry.name}.openai.azure.com/openai/v1/'
