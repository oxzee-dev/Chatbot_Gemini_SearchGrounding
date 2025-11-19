import React from 'react';
import { AgentState, GraphNodeStatus } from '../types';

interface AgentGraphProps {
  currentState: AgentState;
}

const AgentGraph: React.FC<AgentGraphProps> = ({ currentState }) => {
  
  // Define the static flow of the graph
  const nodes: GraphNodeStatus[] = [
    { id: 'input', label: 'Input', state: currentState === AgentState.IDLE ? 'active' : 'completed' },
    { id: 'plan', label: 'Planner', state: currentState === AgentState.PLANNING ? 'active' : (currentState === AgentState.IDLE ? 'pending' : 'completed'), description: 'Analyzing intent...' },
    { id: 'search', label: 'Google Search', state: currentState === AgentState.SEARCHING ? 'active' : ((currentState === AgentState.PLANNING || currentState === AgentState.IDLE) ? 'pending' : 'completed'), description: 'Retrieving live data...' },
    { id: 'synthesize', label: 'Synthesizer', state: currentState === AgentState.SYNTHESIZING ? 'active' : (currentState === AgentState.COMPLETE ? 'completed' : 'pending'), description: 'Generating response...' },
    { id: 'output', label: 'Output', state: currentState === AgentState.COMPLETE ? 'completed' : 'pending' },
  ];

  return (
    <div className="w-full h-full bg-slate-900/50 backdrop-blur-sm border-l border-slate-800 p-6 flex flex-col">
      <h2 className="text-lg font-semibold text-slate-200 mb-1 tracking-wide">Agent Workflow</h2>
      <p className="text-xs text-slate-400 mb-8">Live execution graph</p>
      
      <div className="flex-1 relative flex flex-col items-center space-y-8">
        {nodes.map((node, index) => (
          <React.Fragment key={node.id}>
            {/* Render Connector Line */}
            {index > 0 && (
              <div className="h-8 w-0.5 bg-slate-800 relative overflow-hidden">
                {(nodes[index - 1].state === 'completed' || nodes[index - 1].state === 'active') && (
                  <div className={`absolute top-0 left-0 w-full bg-blue-500 ${nodes[index-1].state === 'active' ? 'h-full animate-pulse' : 'h-full transition-all duration-500'}`} />
                )}
              </div>
            )}

            {/* Render Node */}
            <div 
              className={`
                relative z-10 w-64 p-4 rounded-xl border transition-all duration-300
                flex flex-col items-start gap-1
                ${node.state === 'active' 
                  ? 'bg-slate-800/80 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
                  : node.state === 'completed'
                    ? 'bg-slate-800/30 border-emerald-500/30 text-slate-300'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }
              `}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-sm font-medium ${node.state === 'active' ? 'text-blue-400' : (node.state === 'completed' ? 'text-emerald-400' : 'text-slate-500')}`}>
                  {node.label}
                </span>
                {node.state === 'active' && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                )}
                {node.state === 'completed' && (
                  <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              {node.state === 'active' && node.description && (
                <span className="text-xs text-slate-400 animate-pulse">{node.description}</span>
              )}
            </div>
          </React.Fragment>
        ))}
      </div>

      <div className="mt-auto pt-6 border-t border-slate-800">
         <div className="text-xs text-slate-500 font-mono">
            <p>Model: <span className="text-slate-400">gemini-2.5-flash</span></p>
            <p>Tools: <span className="text-slate-400">googleSearch</span></p>
            <p>Framework: <span className="text-slate-400">LangGraph (Simulated)</span></p>
         </div>
      </div>
    </div>
  );
};

export default AgentGraph;
