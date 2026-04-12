import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { analyzeSmartContractFn } from '@/server/functions/xray'
import type { XRayReport } from '@/server/functions/xray'
import { Shield, ShieldAlert, ShieldCheck, Search, Activity, Code, Bug } from 'lucide-react'

export const Route = createFileRoute('/_protected/xray')({
  component: XRayScannerDashboard,
})

function XRayScannerDashboard() {
  const [address, setAddress] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [report, setReport] = useState<XRayReport | null>(null)
  const [error, setError] = useState('')

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!address || address.length !== 42) {
      setError('Please an enter a valid 42-character Ethereum contract address')
      return
    }

    try {
      setIsScanning(true)
      setError('')
      setReport(null)
      
      const res = await analyzeSmartContractFn({ data: { contractAddress: address } })
      setReport(res)
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during scanning')
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 w-full max-w-6xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Activity className="w-8 h-8 text-cyan-400" />
          Smart Contract X-Ray
        </h1>
        <p className="text-zinc-400 max-w-2xl">
          Powered by Etherscan and Hugging Face AI. Paste any Ethereum Token Contract Address 
          to perform a real-time deep-learning audit of the raw Solidity code. Detect honeypots, 
          hidden mints, and rug-pull mechanics before you trade.
        </p>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 backdrop-blur-sm">
        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 0xdAC17F958D2ee523a2206206994597C13D831ec7 (USDT)"
              className="w-full bg-black/50 border border-zinc-800 rounded-lg pl-10 pr-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={isScanning}
            className="whitespace-nowrap px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center"
          >
            {isScanning ? (
              <>
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                Auditing...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Initialize Scan
              </>
            )}
          </button>
        </form>
        {error && (
          <p className="mt-4 text-sm text-red-400 flex items-center gap-2 bg-red-400/10 p-3 rounded-lg border border-red-400/20">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            {error}
          </p>
        )}
      </div>

      {isScanning && (
        <div className="flex flex-col items-center justify-center py-24 gap-6 bg-zinc-900/20 border border-zinc-800/50 rounded-xl">
           <div className="relative w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full animate-pulse" />
              <div className="absolute inset-2 border-4 border-t-cyan-500 rounded-full animate-spin" style={{ animationDuration: '3s' }} />
              <Code className="w-8 h-8 text-cyan-400 animate-pulse" />
           </div>
           <div className="flex flex-col items-center gap-2 text-center">
             <h3 className="text-xl font-medium text-white">Extracting On-Chain Source Code</h3>
             <p className="text-zinc-400 text-sm max-w-md">
                Connecting to Etherscan nodes, compiling ABI, and routing strictly to Hugging Face neural networks for vulnerability detection.
             </p>
           </div>
        </div>
      )}

      {report && !isScanning && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Main Status Panel */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <div className={`p-6 rounded-xl border flex flex-col items-center text-center gap-4 ${
              report.status === 'safe' 
                ? 'bg-emerald-500/10 border-emerald-500/30' 
                : report.status === 'danger'
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-amber-500/10 border-amber-500/30'
            }`}>
               <div className={`p-4 rounded-full ${
                  report.status === 'safe' ? 'bg-emerald-500/20 text-emerald-400'
                  : report.status === 'danger' ? 'bg-red-500/20 text-red-400'
                  : 'bg-amber-500/20 text-amber-400'
               }`}>
                  {report.status === 'safe' ? <ShieldCheck className="w-12 h-12" /> : <ShieldAlert className="w-12 h-12" /> }
               </div>
               
               <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {report.status === 'safe' ? 'Verified Safe' : report.status === 'danger' ? 'Critical Risk' : 'Use Caution'}
                  </h2>
                  <div className="inline-flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full text-sm font-mono text-zinc-300 mt-2">
                     Trust Score: <span className="font-bold text-white">{report.trustScore}/100</span>
                  </div>
               </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
               <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Contract Metadata</h3>
               <dl className="space-y-4">
                 <div>
                   <dt className="text-xs text-zinc-500 mb-1">CONTRACT NAME</dt>
                   <dd className="text-sm font-medium text-white">{report.contractName || 'Unknown Protocol'}</dd>
                 </div>
                 <div>
                   <dt className="text-xs text-zinc-500 mb-1">COMPILER</dt>
                   <dd className="text-sm font-medium text-zinc-300">{report.compilerVersion}</dd>
                 </div>
                 <div>
                   <dt className="text-xs text-zinc-500 mb-1">ADDRESS</dt>
                   <dd className="text-xs font-mono text-cyan-400 truncate break-all">{report.contractAddress}</dd>
                 </div>
               </dl>
               
               <a 
                 href={`https://etherscan.io/address/${report.contractAddress}#code`} 
                 target="_blank" 
                 rel="noreferrer"
                 className="mt-6 block w-full text-center text-sm font-medium text-zinc-400 hover:text-white transition-colors bg-zinc-800/50 hover:bg-zinc-800 py-2 rounded-lg"
               >
                 View Raw on Etherscan
               </a>
            </div>
          </div>

          {/* AI Analysis Panel */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
               <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                 <Activity className="w-4 h-4 text-cyan-400" />
                 AI Security Audit Details
               </h3>
               <p className="text-zinc-300 leading-relaxed">
                 {report.rawExplanation}
               </p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex-1">
               <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                 <Bug className="w-4 h-4 text-red-400" />
                 Vulnerability Log
               </h3>
               
               {report.vulnerabilities.length === 0 ? (
                 <div className="flex flex-col items-center justify-center py-12 text-center text-zinc-500">
                    <ShieldCheck className="w-12 h-12 mb-3 text-zinc-800" />
                    <p>No critical vulnerabilities detected within the source code.</p>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {report.vulnerabilities.map((vuln, i) => (
                     <div key={i} className="border border-zinc-800 rounded-lg overflow-hidden">
                       <div className="bg-zinc-950 p-3 border-b border-zinc-800 flex items-center justify-between">
                         <span className="text-sm font-medium text-white">{vuln.description}</span>
                         <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-sm ${
                           vuln.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                           vuln.severity === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                           'bg-zinc-800 text-zinc-400'
                         }`}>
                           {vuln.severity} Risk
                         </span>
                       </div>
                       <div className="p-4 bg-black overflow-x-auto">
                         <div className="text-xs text-zinc-500 mb-2 font-mono">Location: {vuln.line}</div>
                         <pre className="text-sm font-mono text-cyan-300">
                           <code>{vuln.codeSnippet}</code>
                         </pre>
                       </div>
                     </div>
                   ))}
                 </div>
               )}
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
