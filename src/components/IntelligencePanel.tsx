/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Calendar,
  Flame,
  Users,
  Shirt,
  HeartPulse,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Compass,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Info
} from 'lucide-react';
import { WeatherInsight, RecommendationPersona, WeatherData } from '../types';

interface IntelligencePanelProps {
  insight: WeatherInsight | null;
  loading: boolean;
  selectedPersona: RecommendationPersona;
  onSelectPersona: (persona: RecommendationPersona) => void;
  isAI: boolean;
  warning?: string;
}

export const IntelligencePanel: React.FC<IntelligencePanelProps> = ({
  insight,
  loading,
  selectedPersona,
  onSelectPersona,
  isAI,
  warning
}) => {
  // Checkbox state for clothing items to let users interactively prep their gear!
  const [checkedApparel, setCheckedApparel] = useState<Record<string, boolean>>({});

  const personasList: { id: RecommendationPersona; label: string; icon: any; desc: string }[] = [
    {
      id: 'Standard Planner',
      label: 'General',
      icon: Calendar,
      desc: 'Routine daily schedule, normal chores, and general outings.'
    },
    {
      id: 'Athletic/Runner',
      label: 'Athletic',
      icon: Flame,
      desc: 'Runners, cyclists, outdoor workouts, and sports scheduling.'
    },
    {
      id: 'Family Outing',
      label: 'Family',
      icon: Users,
      desc: 'Toddlers, strollers, outdoor picnic vs. indoor museums.'
    },
    {
      id: 'Fashion/Style Guide',
      label: 'Fashion',
      icon: Shirt,
      desc: 'Weather-conscious styling, comfortable layering, sunglasses, and outer outerwear.'
    },
    {
      id: 'Elderly & Sensitive',
      label: 'Sensitive',
      icon: HeartPulse,
      desc: 'Warmth preservation, sensitive joints, high UV, joint health, and slow walks.'
    }
  ];

  const handleToggleApparel = (item: string) => {
    setCheckedApparel((prev) => ({
      ...prev,
      [item]: !prev[item]
    }));
  };

  const getTravelStatusStyles = (status: string) => {
    switch (status) {
      case 'Clear':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200',
          badge: 'bg-emerald-500/35 border border-emerald-400/40 text-emerald-200',
          icon: CheckCircle2,
          label: 'Proceed'
        };
      case 'Cautious':
        return {
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-200',
          badge: 'bg-amber-500/35 border border-amber-400/40 text-amber-200',
          icon: AlertTriangle,
          label: 'Precaution'
        };
      case 'Alert':
        return {
          bg: 'bg-rose-500/10 border-rose-500/20 text-rose-200',
          badge: 'bg-rose-500/35 border border-rose-400/40 text-rose-200',
          icon: XCircle,
          label: 'Avoid/Delay'
        };
      default:
        return {
          bg: 'bg-white/5 border-white/10 text-white',
          badge: 'bg-white/10 border border-white/20 text-white/80',
          icon: Compass,
          label: 'Normal'
        };
    }
  };

  const activePersonaInfo = personasList.find((p) => p.id === selectedPersona);

  return (
    <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6 text-white" id="intelligence-panel">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-blue-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              AI Planner Recommendations
            </h3>
            <p className="text-xs text-white/40 font-medium">Customize predictions tailored to your daily needs</p>
          </div>
        </div>

        {/* AI Engine Status Badge */}
        {insight && (
          <span
            id="ai-badge"
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
              isAI
                ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20'
                : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            {isAI ? 'Gemini 3.5 AI Active' : 'Rule-Based Local Engine'}
          </span>
        )}
      </div>

      {/* Warning/Fallback Notices */}
      {warning && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs font-medium" id="warning-box">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{warning}</span>
        </div>
      )}

      {/* Persona Selector Row */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest block">Select Your Active Persona</label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" id="persona-selector-grid">
          {personasList.map((p) => {
            const Icon = p.icon;
            const isSelected = p.id === selectedPersona;
            return (
              <button
                id={`persona-btn-${p.id.replace(/\s+/g, '-').toLowerCase()}`}
                key={p.id}
                onClick={() => onSelectPersona(p.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all text-center gap-1.5 focus:outline-none cursor-pointer ${
                  isSelected
                    ? 'border-blue-400/40 bg-blue-500/20 text-white shadow-lg font-bold scale-[1.02]'
                    : 'border-white/10 bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                <Icon className={`w-5 h-5 ${isSelected ? 'text-blue-300' : 'text-white/40'}`} />
                <span className="text-xs font-semibold">{p.label}</span>
              </button>
            );
          })}
        </div>
        {activePersonaInfo && (
          <p id="active-persona-desc" className="text-xs text-white/60 bg-white/5 p-2.5 rounded-xl border border-white/10">
            <span className="font-bold text-blue-300">{activePersonaInfo.id} Mode:</span> {activePersonaInfo.desc}
          </p>
        )}
      </div>

      <hr className="border-white/5" />

      {/* Recommendations Body */}
      {loading ? (
        /* Shimmer Loading Skeleton */
        <div className="space-y-6 animate-pulse" id="recommendations-skeleton">
          <div className="space-y-2">
            <div className="h-4 bg-white/5 rounded w-1/4"></div>
            <div className="h-4 bg-white/5 rounded w-full"></div>
            <div className="h-4 bg-white/5 rounded w-5/6"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-28 bg-white/5 rounded-2xl"></div>
            <div className="h-28 bg-white/5 rounded-2xl"></div>
          </div>
          <div className="h-32 bg-white/5 rounded-2xl"></div>
        </div>
      ) : insight ? (
        <div className="space-y-6" id="recommendations-content">
          {/* Summary Narrative */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Meteorological Narrative Summary</h4>
            <blockquote id="insight-summary" className="text-white/95 font-medium text-base leading-relaxed pl-4 border-l-4 border-blue-400 bg-white/5 py-3 pr-2 rounded-r-xl">
              "{insight.summary}"
            </blockquote>
          </div>

          {/* Suitabilities & Commute Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Suitabilities card */}
            <div className="md:col-span-7 bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
              <h5 className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-blue-400" /> Activity Suitabilities
              </h5>

              {/* Outdoor slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-white/80">Outdoor Suitability</span>
                  <span className="font-black text-blue-300">{insight.outdoorSuitability}%</span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${insight.outdoorSuitability}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      insight.outdoorSuitability > 70
                        ? 'bg-emerald-500'
                        : insight.outdoorSuitability > 40
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  />
                </div>
              </div>

              {/* Indoor slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-white/80">Indoor Suitability</span>
                  <span className="font-black text-blue-300">{insight.indoorSuitability}%</span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${insight.indoorSuitability}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      insight.indoorSuitability > 70
                        ? 'bg-emerald-500'
                        : insight.indoorSuitability > 40
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Commute Status card */}
            {(() => {
              const styles = getTravelStatusStyles(insight.travelStatus);
              const StatusIcon = styles.icon;
              return (
                <div className={`md:col-span-5 border rounded-2xl p-4 flex flex-col justify-between ${styles.bg}`}>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <h5 className="text-[10px] font-bold opacity-85 uppercase tracking-widest">Commute Status</h5>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${styles.badge}`}>
                        {styles.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <StatusIcon className="w-5 h-5 shrink-0" />
                      <span id="travel-status" className="font-black text-lg">
                        {insight.travelStatus}
                      </span>
                    </div>
                  </div>
                  <p id="travel-reason" className="text-xs font-semibold opacity-90 mt-3 border-t border-white/5 pt-2">
                    {insight.travelStatusReason}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* Activities List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Outdoor Activities */}
            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 space-y-3">
              <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Recommended Outdoor
              </h5>
              <ul className="space-y-2">
                {insight.outdoorActivities.map((act, i) => (
                  <li key={i} className="text-sm font-semibold text-white/90 flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Indoor Activities */}
            <div className="bg-sky-500/5 border border-sky-500/10 rounded-2xl p-4 space-y-3">
              <h5 className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span> Recommended Indoor
              </h5>
              <ul className="space-y-2">
                {insight.indoorActivities.map((act, i) => (
                  <li key={i} className="text-sm font-semibold text-white/90 flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Apparel checklist and Health Tips side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Apparel Checklist */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
              <h5 className="text-xs font-bold text-white/40 uppercase tracking-wider flex items-center gap-1.5">
                <Shirt className="w-4 h-4 text-blue-400" /> Clothes & Gear Preparations
              </h5>
              <p className="text-[10px] text-white/40 font-medium">Click to check items off as you dress or pack:</p>
              <div className="space-y-2">
                {insight.clothingSuggestions.map((item, i) => {
                  const isChecked = !!checkedApparel[item];
                  return (
                    <button
                      id={`apparel-item-${i}`}
                      key={i}
                      onClick={() => handleToggleApparel(item)}
                      className={`w-full text-left p-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-white/5 border-white/5 text-white/30 line-through'
                          : 'bg-white/5 border-white/10 text-white hover:bg-white/10 shadow-lg'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                        isChecked ? 'bg-blue-500 border-blue-500' : 'border-white/20 bg-white/5'
                      }`}>
                        {isChecked && <CheckCircle2 className="w-3 h-3 text-white" />}
                      </div>
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Health & Safety alerts */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
              <h5 className="text-xs font-bold text-white/40 uppercase tracking-wider flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-rose-400" /> Protective Health & Safety
              </h5>
              <div className="space-y-2">
                {insight.healthSafetyTips.map((tip, i) => (
                  <div
                    key={i}
                    className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-semibold text-white/80 flex items-start gap-2.5 shadow-sm"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-white/30" id="intelligence-prompt">
          Please search a city to load meteorological conditions and trigger dynamic planners.
        </div>
      )}
    </div>
  );
};

export default IntelligencePanel;
