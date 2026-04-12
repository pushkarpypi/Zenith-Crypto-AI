import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

// Shared types
export type XRayStatus = 'safe' | 'warning' | 'danger' | 'unknown'

export interface Vulnerability {
  line: string
  severity: 'low' | 'medium' | 'high'
  description: string
  codeSnippet: string
}

export interface XRayReport {
  contractAddress: string
  contractName: string
  compilerVersion: string
  status: XRayStatus
  trustScore: number // 0-100
  vulnerabilities: Vulnerability[]
  rawExplanation: string
}

const EtherscanResponseSchema = z.object({
  status: z.string(),
  message: z.string(),
  result: z.array(
    z.object({
      SourceCode: z.string(),
      ABI: z.string(),
      ContractName: z.string(),
      CompilerVersion: z.string(),
      OptimizationUsed: z.string(),
      Runs: z.string(),
      ConstructorArguments: z.string(),
      EVMVersion: z.string(),
      Library: z.string(),
      LicenseType: z.string(),
      Proxy: z.string(),
      Implementation: z.string(),
      SwarmSource: z.string(),
    }),
  ),
})

/**
 * Validates if a string is a valid Ethereum address
 */
function isValidAddress(address: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

/**
 * Fetches the raw source code of a verified Ethereum Smart Contract
 * using the Etherscan API.
 */
async function fetchContractSourceCode(address: string) {
  const apiKey = process.env.ETHERSCAN_API_KEY
  if (!apiKey) {
    throw new Error('Server configuration error: ETHERSCAN_API_KEY missing')
  }

  const url = `https://api.etherscan.io/api?module=contract&action=getsourcecode&address=${address}&apikey=${apiKey}`
  
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Etherscan API returned status: ${response.status}`)
  }

  const data = await response.json()
  const parsed = EtherscanResponseSchema.safeParse(data)
  
  if (!parsed.success) {
    throw new Error('Unexpected response format from Etherscan API')
  }

  if (parsed.data.status !== '1' || !parsed.data.result.length || !parsed.data.result[0].SourceCode) {
    throw new Error(parsed.data.result[0]?.SourceCode ? 'Contract not verified on Etherscan' : parsed.data.message)
  }

  const contractInfo = parsed.data.result[0]
  
  // Etherscan sometimes returns multiple source files wrapped in JSON string
  let sourceCode = contractInfo.SourceCode
  try {
    if (sourceCode.startsWith('{{') && sourceCode.endsWith('}}')) {
      sourceCode = sourceCode.slice(1, -1)
    }
    const parsedSource = JSON.parse(sourceCode)
    if (parsedSource.sources) {
       // Concatenate all source files together for the AI to read
       sourceCode = Object.values(parsedSource.sources)
         .map((s: any) => s.content)
         .join('\n\n')
    }
  } catch (e) {
    // If it's not JSON, it's just raw flat solidity code
  }

  return {
    sourceCode,
    contractName: contractInfo.ContractName,
    compilerVersion: contractInfo.CompilerVersion
  }
}

/**
 * Uses Hugging Face Inference API to pass the smart contract code to an LLM
 * to detect malicious patterns (rug pulls, honeypots, hidden mints).
 */
async function analyzeCodeWithAI(sourceCode: string): Promise<{
    status: XRayStatus
    trustScore: number
    vulnerabilities: Vulnerability[]
    rawExplanation: string
}> {
  const hfToken = process.env.HUGGINGFACE_API_TOKEN
  if (!hfToken) {
    throw new Error('Server configuration error: HUGGINGFACE_API_TOKEN missing')
  }

  // Truncate code to fit context windows if necessary (~15k chars is very safe for modern models)
  const safeCodeLength = 15000
  let truncatedCode = sourceCode
  if (truncatedCode.length > safeCodeLength) {
      truncatedCode = truncatedCode.substring(0, safeCodeLength) + '\n// [TRUNCATED DUE TO SIZE LIMIT]'
  }

  // We ask the LLM to return JSON so we can easily parse vulnerabilities
  const systemPrompt = `You are an elite Smart Contract Security Auditor. 
You are analyzing Solidity source code to detect rug pulls, honeypots, hidden mint functions, centralizations, and reentrancy vulnerabilities.
Examine the following code. Return a valid strictly formatted JSON object with this exact structure:
{
  "status": "safe" | "warning" | "danger",
  "trustScore": number (0-100),
  "rawExplanation": "A 2-3 sentence overview of the contract's safety",
  "vulnerabilities": [
    {
      "line": "approximate line number or scope",
      "severity": "low" | "medium" | "high",
      "description": "What is the vulnerability",
      "codeSnippet": "The 1-line code snippet showing the danger"
    }
  ]
}
If no vulnerabilities exist, return an empty array for vulnerabilities and a trustScore of 95-100.
Do not output markdown blocks or any other text, just the raw JSON object.`

  const userPrompt = `Solidity Code:\n\n${truncatedCode}`

  // Using Mistral or Meta-Llama as they are highly capable code-reasoning models on HF Severless
  const modelUrl = 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2'
  
  const response = await fetch(modelUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${hfToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: `[INST] ${systemPrompt} \n\n ${userPrompt} [/INST]`,
      parameters: {
        max_new_tokens: 1500,
        temperature: 0.1, // Low temp for analytical consistency
        return_full_text: false,
      }
    })
  })

  if (!response.ok) {
     if (response.status === 503) {
         // Model is loading
         throw new Error('Hugging Face AI model is currently booting up. Please try again in 30 seconds.')
     }
     throw new Error(`Hugging Face API error: ${response.statusText}`)
  }

  const aiData = await response.json()
  const generatedText = aiData[0]?.generated_text || ''

  try {
     // Try to extract JSON from the LLM output in case it wrapped it in markdown
     let jsonString = generatedText
     const jsonMatch = generatedText.match(/\{[\s\S]*\}$/m)
     if (jsonMatch) {
         jsonString = jsonMatch[0]
     }

     const result = JSON.parse(jsonString)
     
     // Validate and sanitize the parsed output
     return {
         status: result.status === 'safe' || result.status === 'warning' || result.status === 'danger' ? result.status : 'unknown',
         trustScore: typeof result.trustScore === 'number' ? Math.min(100, Math.max(0, result.trustScore)) : 50,
         vulnerabilities: Array.isArray(result.vulnerabilities) ? result.vulnerabilities : [],
         rawExplanation: result.rawExplanation || 'AI successfully analyzed the contract but did not provide a summary.'
     }
  } catch (e) {
      // Fallback if the LLM completely fails to return proper JSON
      console.error("Failed to parse HF AI response JSON:", generatedText)
      return {
          status: 'warning',
          trustScore: 40,
          rawExplanation: "The AI detected complex potentially anomalous code but failed to format the response into structured variables. Manual review is highly recommended.",
          vulnerabilities: []
      }
  }
}

export const analyzeSmartContractFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ contractAddress: z.string() }))
  .handler(async ({ data }): Promise<XRayReport> => {
    const { contractAddress } = data
    
    if (!isValidAddress(contractAddress)) {
        throw new Error('Invalid Ethereum contract address format')
    }

    try {
        // Step 1: Etherscan Source Pull
        const { sourceCode, contractName, compilerVersion } = await fetchContractSourceCode(contractAddress)

        // Step 2: Hugging Face AI Auditing
        const { status, trustScore, vulnerabilities, rawExplanation } = await analyzeCodeWithAI(sourceCode)

        return {
            contractAddress,
            contractName,
            compilerVersion,
            status,
            trustScore,
            vulnerabilities,
            rawExplanation
        }

    } catch (error: any) {
        throw new Error(`X-Ray Scan Failed: ${error.message}`)
    }
  })
