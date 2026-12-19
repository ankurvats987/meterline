type Usage = {
  requestsPerMonth: number
  inputTokensPerRequest: number
  outputTokensPerRequest: number
}

type Pricing = {
  inputPerMillion: number
  outputPerMillion: number
}

export function monthlyCost(usage: Usage, pricing: Pricing) {
  const { requestsPerMonth, inputTokensPerRequest, outputTokensPerRequest } = usage
  const { inputPerMillion, outputPerMillion } = pricing

  if (!Number.isSafeInteger(requestsPerMonth) || requestsPerMonth < 0) {
    throw new Error('Requests per month must be a whole number of zero or more')
  }

  const values = [inputTokensPerRequest, outputTokensPerRequest, inputPerMillion, outputPerMillion]
  if (values.some(value => !Number.isFinite(value) || value < 0)) {
    throw new Error('Invalid token count or price')
  }

  const inputCost = requestsPerMonth * inputTokensPerRequest * inputPerMillion / 1_000_000
  const outputCost = requestsPerMonth * outputTokensPerRequest * outputPerMillion / 1_000_000

  return { inputCost, outputCost, total: inputCost + outputCost }
}
