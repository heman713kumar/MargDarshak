import React, { useState } from 'react';
import { UserRole, UserProfile } from '../types';
import { GraduationCap, Briefcase, Users, ArrowRight } from 'lucide-react';

interface RoleSelectorProps {
  onComplete: (user: UserProfile) => void;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && selectedRole) {
      onComplete({
        name,
        role: selectedRole,
        language: 'English'
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-8">
        <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-slate-900">Welcome to Margdarshak</h1>
            <p className="text-slate-500">Your AI-powered career companion.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">What should we call you?</label>
            <input
              type="text"
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="Enter your name"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">I am a...</label>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: UserRole.STUDENT, icon: GraduationCap, label: 'Student', desc: '8th-12th, College' },
                { id: UserRole.PROFESSIONAL, icon: Briefcase, label: 'Professional', desc: 'Working, Career Switching' },
                { id: UserRole.PARENT, icon: Users, label: 'Parent', desc: 'Guiding my child' }
              ].map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role.id)}
                  className={`flex items-center p-4 rounded-xl border-2 transition-all text-left ${
                    selectedRole === role.id
                      ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`p-3 rounded-full mr-4 ${selectedRole === role.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <role.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${selectedRole === role.id ? 'text-indigo-900' : 'text-slate-900'}`}>{role.label}</h3>
                    <p className="text-xs text-slate-500">{role.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name || !selectedRole}
            className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-all ${
              name && selectedRole
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl translate-y-0'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>Start My Journey</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default RoleSelector;