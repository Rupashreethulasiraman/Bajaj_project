"use client";
import { useState } from "react";

export default function Home() {
  const [apiUrl, setApiUrl] = useState("http://localhost:3000");
  const [input, setInput] = useState('[\n  "A->B",\n  "A->C",\n  "B->D",\n  "C->E",\n  "E->F",\n  "X->Y",\n  "Y->Z",\n  "Z->X",\n  "P->Q",\n  "Q->R",\n  "G->H",\n  "G->H",\n  "hello",\n  "1->2",\n  "A->"\n]');
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    setResponse(null);
    setLoading(true);

    try {
      // Parse the input. If the user enters a raw array, wrap it in { data: [...] } for the API
      let parsedInput = JSON.parse(input);
      let payload = Array.isArray(parsedInput) ? { data: parsedInput } : parsedInput;
      
      // If apiUrl is empty or points to localhost, use relative path for Vercel deployment
      const endpoint = apiUrl.includes("localhost") ? "/bfhl" : `${apiUrl}/bfhl`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("API Call Failed");
      
      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      setError(err.message || "Invalid JSON input");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e8ebe9] p-4 md:p-8 font-sans text-gray-800">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="bg-[#f4f6f5] p-8 rounded-2xl shadow-sm border border-gray-200">
          <p className="text-xs font-bold text-gray-400 tracking-wider mb-2 uppercase">SRM Challenge</p>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">BFHL Hierarchy API Playground</h1>
          

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">API Base URL</label>
            <input 
              type="text" 
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Node Data</label>
            <textarea
              className="w-full h-80 p-4 bg-white border border-gray-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck="false"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[#1b8c6a] text-white py-3.5 rounded-lg font-bold hover:bg-[#157155] transition-colors disabled:opacity-50"
          >
            {loading ? "Processing..." : "Submit to /bfhl"}
          </button>

          {error && (
            <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg text-sm font-semibold">
              {error}
            </div>
          )}
        </div>
        <div className="bg-[#f4f6f5] p-8 rounded-2xl shadow-sm border border-gray-200 overflow-y-auto" style={{ maxHeight: "calc(100vh - 4rem)" }}>
          <div className="flex justify-between items-center mb-8 border-b border-gray-300 pb-4">
            <h2 className="text-2xl font-bold text-gray-800">Response</h2>
            {response && <span className="bg-gray-200 text-gray-600 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">Success</span>}
          </div>

          {response ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Identity</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-[#e4e8e6] px-3 py-1.5 rounded-full text-sm font-medium text-gray-700">user_id: {response.user_id || response["user id"]}</span>
                  <span className="bg-[#e4e8e6] px-3 py-1.5 rounded-full text-sm font-medium text-gray-700">email_id: {response.email_id || response["email id"]}</span>
                  <span className="bg-[#e4e8e6] px-3 py-1.5 rounded-full text-sm font-medium text-gray-700">roll: {response.college_roll_number || response["college roll number"]}</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 mt-8">Summary</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-[#e4e8e6] px-3 py-1.5 rounded-full text-sm font-medium text-gray-700">total_trees: {response.summary?.total_trees}</span>
                  <span className="bg-[#e4e8e6] px-3 py-1.5 rounded-full text-sm font-medium text-gray-700">total_cycles: {response.summary?.total_cycles}</span>
                  <span className="bg-[#e4e8e6] px-3 py-1.5 rounded-full text-sm font-medium text-gray-700">largest_tree_root: {response.summary?.largest_tree_root || "null"}</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 mt-8">Invalid Entries</h3>
                <pre className="bg-[#e4e8e6] p-4 rounded-lg text-sm font-mono text-gray-700 overflow-x-auto">
                  {JSON.stringify(response.invalid_entries || response["invalid entries"], null, 2)}
                </pre>
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 mt-8">Duplicate Edges</h3>
                <pre className="bg-[#e4e8e6] p-4 rounded-lg text-sm font-mono text-gray-700 overflow-x-auto">
                  {JSON.stringify(response.duplicate_edges || response["duplicate edges"], null, 2)}
                </pre>
              </div>

              {response.hierarchies && response.hierarchies.map((h: any, i: number) => (
                <div key={i}>
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 mt-8">Hierarchy {i + 1}</h3>
                  <pre className="bg-[#e4e8e6] p-4 rounded-lg text-sm font-mono text-gray-700 overflow-x-auto">
                    {JSON.stringify(h, null, 2)}
                  </pre>
                </div>
              ))}

            </div>
          ) : (
            <div className="text-gray-400 text-sm h-40 flex items-center justify-center italic">
              Waiting for payload execution
            </div>
          )}
        </div>
      </div>
    </div>
  );
}