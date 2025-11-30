import React from 'react';
import { Search, Database, FileText, ArrowRightLeft, ShieldCheck, Server } from 'lucide-react';

export const VerificationOverlay = ({ step }: { step: string }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-xl flex flex-col items-center justify-center text-white transition-all duration-500">
      
      {/* Animation Stage */}
      <div className="relative w-full max-w-2xl h-80 flex items-center justify-between px-10 mb-12">
        
        {/* Left: Uploaded Document */}
        <div className="flex flex-col items-center gap-3 animate-float relative">
          <div className="w-32 h-44 bg-white rounded-lg shadow-[0_0_30px_rgba(255,255,255,0.2)] flex flex-col items-center justify-center p-4 relative overflow-hidden">
             <FileText className="text-slate-300 w-16 h-16" />
             <div className="w-full h-2 bg-slate-100 mt-4 rounded"></div>
             <div className="w-2/3 h-2 bg-slate-100 mt-2 rounded"></div>
             
             {/* Scanning Laser */}
             <div className="absolute left-0 w-full h-1 bg-green-500 shadow-[0_0_15px_#22c55e] animate-scan z-10 opacity-80"></div>
          </div>
          <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Student Upload</span>
        </div>

        {/* Center: AI Processing Core */}
        <div className="flex flex-col items-center justify-center relative">
           {/* Connecting Beams */}
           <div className="absolute top-1/2 left-[-60px] w-20 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-indigo-500 animate-pulse"></div>
           <div className="absolute top-1/2 right-[-60px] w-20 h-[2px] bg-gradient-to-l from-transparent via-indigo-500 to-indigo-500 animate-pulse"></div>
           
           <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(79,70,229,0.6)] relative z-20">
              <Search className="w-10 h-10 text-white animate-bounce-slow" />
              <div className="absolute inset-0 border-4 border-indigo-400 rounded-full animate-ping opacity-20"></div>
           </div>
           <span className="text-indigo-400 font-bold mt-4 animate-pulse">AI MATCHING</span>
        </div>

        {/* Right: Reference Database */}
        <div className="flex flex-col items-center gap-3 relative">
          <div className="relative w-32 h-44">
             {/* Stacked Cards Effect */}
             <div className="absolute top-0 left-0 w-32 h-44 bg-slate-800 border border-slate-600 rounded-lg transform rotate-6 z-0"></div>
             <div className="absolute top-0 left-0 w-32 h-44 bg-slate-700 border border-slate-500 rounded-lg transform rotate-3 z-10"></div>
             
             <div className="absolute top-0 left-0 w-32 h-44 bg-slate-900 border-2 border-indigo-500 rounded-lg flex flex-col items-center justify-center z-20 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                <Database className="text-indigo-400 w-12 h-12 mb-2" />
                <span className="text-[10px] text-indigo-300 font-mono">SECURE DB</span>
             </div>
             
             {/* Dynamic Checking Indicators */}
             <div className="absolute -right-4 -top-4 bg-green-500 rounded-full p-1 shadow-lg animate-bounce">
                <ShieldCheck size={16} className="text-white"/>
             </div>
          </div>
          <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Institute Refs</span>
        </div>

      </div>

      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-white animate-pulse">{step}</h2>
        <div className="flex items-center gap-2 justify-center text-slate-400 text-sm">
           <Server size={14} />
           <span>Processing cryptographic proof...</span>
        </div>
      </div>
    </div>
  );
};