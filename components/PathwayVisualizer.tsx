import React from 'react';
import { PathwayData, Milestone } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { TrendingUp, Clock, DollarSign, Target, CheckCircle, Circle, ArrowRight } from 'lucide-react';

interface PathwayVisualizerProps {
  data: PathwayData;
}

const PathwayVisualizer: React.FC<PathwayVisualizerProps> = ({ data }) => {
  // Metric data for charts
  const metricData = [
    { name: 'Match', value: data.matchScore, color: '#10b981' }, // emerald-500
    { name: 'ROI', value: data.roiScore, color: '#3b82f6' },    // blue-500
  ];

  const getDifficultyColor = (diff: string) => {
    switch(diff.toLowerCase()) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-slate-200 overflow-y-auto">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center justify-between mb-2">
           <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getDifficultyColor(data.difficulty)}`}>
             {data.difficulty} Difficulty
           </span>
           <span className="flex items-center text-sm text-slate-500">
             <TrendingUp className="w-4 h-4 mr-1" /> {data.marketDemand} Demand
           </span>
        </div>
        <h2 className="text-2xl font-bold text-slate-800">{data.title}</h2>
        <p className="text-slate-600 mt-2 text-sm">{data.description}</p>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 p-6 border-b border-slate-100">
        <div className="bg-blue-50 p-4 rounded-xl">
          <div className="flex items-center text-blue-600 mb-1">
            <Clock className="w-4 h-4 mr-2" />
            <span className="text-xs font-semibold uppercase">Timeline</span>
          </div>
          <p className="text-lg font-bold text-slate-800">{data.timeToGoal}</p>
        </div>
        <div className="bg-emerald-50 p-4 rounded-xl">
          <div className="flex items-center text-emerald-600 mb-1">
            <DollarSign className="w-4 h-4 mr-2" />
            <span className="text-xs font-semibold uppercase">Est. Cost</span>
          </div>
          <p className="text-lg font-bold text-slate-800">{data.estimatedCost}</p>
        </div>
      </div>

      {/* Analytics Chart */}
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Analysis Scores</h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={metricData} margin={{ left: 20, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis dataKey="name" type="category" width={50} tick={{fontSize: 12}} />
              <Tooltip cursor={{fill: 'transparent'}} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                {metricData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Roadmap Timeline */}
      <div className="flex-1 p-6">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-6">Career Roadmap</h3>
        <div className="relative border-l-2 border-slate-200 ml-3 space-y-8">
          {data.milestones.map((milestone, index) => (
            <div key={milestone.id} className="relative pl-8">
              {/* Dot */}
              <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 bg-white ${
                milestone.type === 'major' ? 'border-indigo-500 w-5 h-5 -left-[11px]' : 'border-slate-300'
              } flex items-center justify-center`}>
                {milestone.status === 'completed' && <div className="w-2 h-2 bg-indigo-500 rounded-full" />}
              </div>

              {/* Content */}
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-indigo-600 mb-1">{milestone.timeline}</span>
                <h4 className={`text-slate-800 ${milestone.type === 'major' ? 'text-lg font-bold' : 'text-base font-medium'}`}>
                  {milestone.title}
                </h4>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                  {milestone.description}
                </p>
              </div>
            </div>
          ))}
          {/* Finish Line */}
          <div className="relative pl-8 pt-2">
             <div className="absolute -left-[11px] top-2 w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
               <Target className="w-4 h-4" />
             </div>
             <h4 className="text-slate-800 font-bold">Goal Achieved</h4>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PathwayVisualizer;