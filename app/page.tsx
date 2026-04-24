"use client";
import { useState } from "react";

// --- RECURSIVE TREE COMPONENT (The "Wow" Factor) ---
const TreeNode = ({ nodeName, childrenObj }: { nodeName: string, childrenObj: any }) => {
  const childrenKeys = Object.keys(childrenObj);
  return (
    <div className="pl-6 border-l-2 border-indigo-200 mt-2 relative">
      <div className="absolute w-4 h-0.5 bg-indigo-200 -left-0.5 top-3"></div>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-sm">
          {nodeName}
        </div>
      </div>
      {childrenKeys.length > 0 && (
        <div className="ml-2">
          {childrenKeys.map((child) => (
            <TreeNode key={child} nodeName={child} childrenObj={childrenObj[child]} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function Home() {
  const [input, setInput] = useState('{\n  "data": ["A->B", "A->C", "B->D"]\n}');
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    setResponse(null);
    setLoading(true);

    try {
      const parsedData = JSON.parse(input);
      const res = await fetch("/bfhl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedData),
      });

      if (!res.ok) throw new Error("API Call Failed");
      const data = await res.json();
      
      // Artificial slight delay to show off the premium loading state
      setTimeout(() => setResponse(data), 400); 
    } catch (err: any) {
      setError(err.message || "Invalid JSON input");
      setLoading(false);
    } finally {
      setTimeout(() => setLoading(false), 400);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8 text-slate-800 font-sans selection:bg-indigo-200">
      <div className="max-w-6xl mx-auto">
        
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-2">Hierarchy <span className="text-indigo-600">Engine</span></h1>
          <p className="text-slate-500 font-medium">SRM Full Stack Engineering Challenge • Professional Tier Submission</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Input */}
          <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 transition-all hover:shadow-2xl hover:shadow-slate-200/50">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800">Data Payload</h2>
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold tracking-wider">JSON</span>
            </div>
            
            <textarea
              className="w-full h-64 p-5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none shadow-inner"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck="false"
            />
            
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold tracking-wide hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-70 disabled:hover:shadow-none flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing Graph...
                </>
              ) : "Process Hierarchy"}
            </button>
            
            {error && (
              <div className="mt-6 p-4 bg-red-50/80 backdrop-blur-sm text-red-700 rounded-xl border border-red-100 font-medium flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                <span className="text-red-500">⚠️</span>
                {error}
              </div>
            )}
          </div>

          {/* Right Column: Output */}
          <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col" style={{ maxHeight: "calc(100vh - 12rem)" }}>
            <h2 className="text-lg font-bold text-slate-800 mb-6">Execution Results</h2>
            
            <div className="overflow-y-auto flex-grow pr-2 custom-scrollbar">
              {response ? (
                <div className="space-y-8 animate-in fade-in duration-500">
                   {/* Premium Summary Cards */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-5 rounded-xl border border-indigo-100/50 shadow-sm">
                      <p className="text-[10px] text-indigo-600 uppercase font-black tracking-widest mb-1">Total Trees</p>
                      <p className="text-3xl font-black text-indigo-900">{response.summary?.total_trees}</p>
                    </div>
                    <div className="bg-gradient-to-br from-fuchsia-50 to-pink-50 p-5 rounded-xl border border-fuchsia-100/50 shadow-sm">
                      <p className="text-[10px] text-fuchsia-600 uppercase font-black tracking-widest mb-1">Total Cycles</p>
                      <p className="text-3xl font-black text-fuchsia-900">{response.summary?.total_cycles}</p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-xl border border-emerald-100/50 shadow-sm">
                      <p className="text-[10px] text-emerald-600 uppercase font-black tracking-widest mb-1">Max Root</p>
                      <p className="text-3xl font-black text-emerald-900">{response.summary?.largest_tree_root || "N/A"}</p>
                    </div>
                  </div>

                  {/* Visual Tree Rendering */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-inner">
                    <p className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-4 border-b border-slate-200 pb-2">Visual Graph Representation</p>
                    {response.hierarchies && response.hierarchies.length > 0 ? (
                      response.hierarchies.map((h: any, i: number) => (
                        <div key={i} className="mb-6 last:mb-0">
                          {h.has_cycle ? (
                            <div className="flex items-center gap-2 text-fuchsia-600 bg-fuchsia-50 p-3 rounded-lg border border-fuchsia-100">
                              <span className="font-black text-lg">↺</span> 
                              <span className="font-semibold text-sm">Cyclic group detected at root <strong>{h.root}</strong></span>
                            </div>
                          ) : (
                            <TreeNode nodeName={h.root} childrenObj={h.tree[h.root]} />
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400 italic">No valid trees parsed.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-slate-400">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100 shadow-inner">
                    <span className="text-2xl">✨</span>
                  </div>
                  <p className="text-sm font-medium">Awaiting valid payload execution</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}