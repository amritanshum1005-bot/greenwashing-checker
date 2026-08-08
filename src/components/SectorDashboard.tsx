import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from 'recharts';

const SECTORS = [
  {
    id: 'dairy',
    name: 'Dairy & Eggs',
    emoji: '🥛',
    risk: 72,
    brands: ['Amul Dahi', 'Mother Dairy', 'Baskin Robbins', 'Nestle'],
    color: '#f59e0b',
    status: 'High Risk',
    issues: ['Methane emissions from livestock', 'Plastic packaging waste', 'Water-intensive production'],
    positives: ['Cooperative models support farmers', 'Cold chain efficiency improvements'],
    metrics: { carbon: 78, water: 65, packaging: 70, transparency: 38, certifications: 30 },
  },
  {
    id: 'beverages',
    name: 'Soft Drinks & Energy',
    emoji: '🥤',
    risk: 68,
    brands: ['Coca-Cola', 'Pepsi', 'Diet Coke', 'Red Bull', 'Monster'],
    color: '#ef4444',
    status: 'High Risk',
    issues: ['#1 plastic polluters globally', 'High sugar water extraction', 'Lobbying against deposit laws'],
    positives: ['Recyclable aluminum cans', 'rPET bottle commitments by 2030'],
    metrics: { carbon: 65, water: 72, packaging: 85, transparency: 45, certifications: 20 },
  },
  {
    id: 'confectionery',
    name: 'Chocolate & Sweets',
    emoji: '🍫',
    risk: 55,
    brands: ['Cadbury', 'Nestle', 'Mars', 'Lindt'],
    color: '#f97316',
    status: 'Moderate Risk',
    issues: ['Cocoa deforestation in West Africa', 'Palm oil supply chain opacity', 'Child labor allegations'],
    positives: ['Sustainable cocoa programs (Cocoa Life)', 'Rainforest Alliance certifications'],
    metrics: { carbon: 60, water: 50, packaging: 58, transparency: 42, certifications: 55 },
  },
  {
    id: 'fastfood',
    name: 'Fast Food Chains',
    emoji: '🍔',
    risk: 63,
    brands: ["McDonald's", 'KFC', 'Burger King', 'Subway'],
    color: '#ef4444',
    status: 'High Risk',
    issues: ['Massive plastic cutlery/packaging waste', 'Beef supply chain deforestation', 'Greenwashing "plant-based" claims'],
    positives: ['Cage-free egg commitments', 'Paper straw transitions'],
    metrics: { carbon: 70, water: 55, packaging: 75, transparency: 40, certifications: 35 },
  },
  {
    id: 'snacks',
    name: 'Packaged Snacks',
    emoji: '🍟',
    risk: 48,
    brands: ["Lay's", 'Doritos', 'Kurkure', 'Bingo'],
    color: '#f59e0b',
    status: 'Moderate Risk',
    issues: ['Multi-layer plastic sachets unrecyclable', 'Palm oil usage', 'High salt/sugar obscuring health claims'],
    positives: ['Potato/corn regenerative sourcing pilots', 'Some brands reducing salt content'],
    metrics: { carbon: 50, water: 45, packaging: 65, transparency: 35, certifications: 28 },
  },
  {
    id: 'organic',
    name: 'Organic & Natural',
    emoji: '🌿',
    risk: 22,
    brands: ['Organic India', 'Organic Tattva', 'Two Brothers Organic Farms', 'Conscious Food', "Nature's Basket"],
    color: '#10b981',
    status: 'Low Risk',
    issues: ['"Natural" label has no legal definition', 'Higher price excludes low-income consumers'],
    positives: ['USDA Organic certification', 'B Corp certified brands', 'No synthetic pesticides'],
    metrics: { carbon: 25, water: 30, packaging: 35, transparency: 75, certifications: 85 },
  },
];

const HEATMAP_CATEGORIES = ['carbon', 'water', 'packaging', 'transparency', 'certifications'];

const CATEGORY_LABELS: Record<string, string> = {
  carbon: '🔥 Carbon',
  water: '💧 Water',
  packaging: '📦 Packaging',
  transparency: '🔍 Transparency',
  certifications: '✅ Certs',
};

function getRiskColor(risk: number) {
  if (risk >= 65) return '#ef4444';
  if (risk >= 45) return '#f59e0b';
  return '#10b981';
}

function getRiskBg(risk: number) {
  if (risk >= 65) return 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400';
  if (risk >= 45) return 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400';
  return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400';
}

function getHeatCell(value: number) {
  if (value >= 70) return 'bg-red-500 text-white';
  if (value >= 55) return 'bg-amber-500 text-white';
  if (value >= 40) return 'bg-yellow-400 text-slate-800';
  if (value >= 25) return 'bg-emerald-400 text-white';
  return 'bg-emerald-600 text-white';
}

function getInvertedCell(value: number) {
  if (value >= 70) return 'bg-emerald-600 text-white';
  if (value >= 50) return 'bg-emerald-400 text-white';
  if (value >= 35) return 'bg-yellow-400 text-slate-800';
  if (value >= 20) return 'bg-amber-500 text-white';
  return 'bg-red-500 text-white';
}

type Sector = typeof SECTORS[0];

export default function SectorDashboard() {
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [activeView, setActiveView] = useState<'heatmap' | 'bar' | 'radar'>('heatmap');

  const barData = SECTORS.map(s => ({
    name: s.emoji,
    fullName: s.name,
    emoji: s.emoji,
    risk: s.risk,
    color: getRiskColor(s.risk),
  }));

  const radarData = selectedSector
    ? HEATMAP_CATEGORIES.map(cat => ({
        subject: CATEGORY_LABELS[cat].split(' ')[1],
        value: (selectedSector.metrics as Record<string, number>)[cat],
        fullMark: 100,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">🌾</span>
          <h2 className="text-2xl font-black tracking-tight">Food Industry Dashboard</h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Greenwashing risk heatmap across major food &amp; beverage sectors. Higher scores = higher environmental risk.
        </p>
      </div>

      {/* Summary stat pills */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-center">
          <span className="text-xl font-black text-red-500">{SECTORS.filter(s => s.risk >= 65).length}</span>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mt-0.5">High Risk</p>
        </div>
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
          <span className="text-xl font-black text-amber-500">{SECTORS.filter(s => s.risk >= 45 && s.risk < 65).length}</span>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mt-0.5">Moderate</p>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
          <span className="text-xl font-black text-emerald-500">{SECTORS.filter(s => s.risk < 45).length}</span>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mt-0.5">Low Risk</p>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2 flex-wrap">
        {(['heatmap', 'bar', 'radar'] as const).map(v => (
          <button
            key={v}
            onClick={() => setActiveView(v)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              activeView === v
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-md'
                : 'bg-white/40 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 border border-white/30 dark:border-white/10 hover:bg-white/60'
            }`}
          >
            {v === 'heatmap' ? '🔥 Heatmap' : v === 'bar' ? '📊 Bar Chart' : '🕸️ Radar'}
          </button>
        ))}
      </div>

      {/* Views */}
      <AnimatePresence mode="wait">
        {activeView === 'heatmap' && (
          <motion.div
            key="heatmap"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <div className="overflow-x-auto rounded-2xl border border-white/20 dark:border-white/10">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-white/40 dark:bg-slate-800/40">
                    <th className="text-left p-3 font-black text-slate-600 dark:text-slate-300 whitespace-nowrap">Sector</th>
                    {HEATMAP_CATEGORIES.map(cat => (
                      <th key={cat} className="p-3 font-bold text-slate-500 dark:text-slate-400 text-center whitespace-nowrap">
                        {CATEGORY_LABELS[cat]}
                      </th>
                    ))}
                    <th className="p-3 font-bold text-slate-500 dark:text-slate-400 text-center">Overall</th>
                  </tr>
                </thead>
                <tbody>
                  {SECTORS.map((sector, idx) => (
                    <motion.tr
                      key={sector.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.07 }}
                      onClick={() => setSelectedSector(selectedSector?.id === sector.id ? null : sector)}
                      className={`cursor-pointer border-t border-white/10 dark:border-white/5 transition-colors ${
                        selectedSector?.id === sector.id
                          ? 'bg-emerald-500/10 dark:bg-emerald-500/5'
                          : 'hover:bg-white/30 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="p-3 whitespace-nowrap">
                        <span className="mr-1.5">{sector.emoji}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{sector.name}</span>
                      </td>
                      {HEATMAP_CATEGORIES.map(cat => {
                        const val = (sector.metrics as Record<string, number>)[cat];
                        const isInverted = cat === 'transparency' || cat === 'certifications';
                        const cellClass = isInverted ? getInvertedCell(val) : getHeatCell(val);
                        return (
                          <td key={cat} className="p-2 text-center">
                            <span className={`inline-block w-10 py-1 rounded-lg text-[11px] font-black ${cellClass}`}>
                              {val}
                            </span>
                          </td>
                        );
                      })}
                      <td className="p-2 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black border ${getRiskBg(sector.risk)}`}>
                          {sector.risk}%
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 text-center">
              🔴 High risk &nbsp;|&nbsp; 🟡 Moderate &nbsp;|&nbsp; 🟢 Good &nbsp;·&nbsp; Click a row for breakdown
            </p>
          </motion.div>
        )}

        {activeView === 'bar' && (
          <motion.div
            key="bar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="h-64"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}>
                <XAxis dataKey="name" tick={{ fontSize: 20 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} domain={[0, 100]} axisLine={false} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as typeof barData[0];
                    return (
                      <div className="bg-white dark:bg-slate-900 border border-white/20 dark:border-white/10 rounded-xl px-3 py-2 shadow-xl text-xs">
                        <p className="font-bold text-slate-700 dark:text-slate-200">{d.fullName}</p>
                        <p style={{ color: d.color }} className="font-black">Risk: {d.risk}%</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="risk" radius={[8, 8, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {activeView === 'radar' && (
          <motion.div
            key="radar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            {!selectedSector ? (
              <div className="flex flex-col items-center justify-center h-48 gap-3 text-center">
                <span className="text-4xl">👆</span>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                  Switch to Heatmap view and click a sector row<br />to see its radar chart here
                </p>
              </div>
            ) : (
              <div className="h-64">
                <p className="text-xs font-bold text-center text-slate-500 mb-2">
                  {selectedSector.emoji} {selectedSector.name} — Metric Breakdown
                </p>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e2e8f0" strokeOpacity={0.3} />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                    <Radar
                      name={selectedSector.name}
                      dataKey="value"
                      stroke={getRiskColor(selectedSector.risk)}
                      fill={getRiskColor(selectedSector.risk)}
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Sector Detail Card */}
      <AnimatePresence>
        {selectedSector && (
          <motion.div
            key={selectedSector.id + '-detail'}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-white/20 dark:border-white/10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-sm p-5 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-2xl">{selectedSector.emoji}</span>
                  <h3 className="text-lg font-black">{selectedSector.name}</h3>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getRiskBg(selectedSector.risk)}`}>
                  {selectedSector.status} — {selectedSector.risk}% avg. greenwashing risk
                </span>
              </div>
              <button
                onClick={() => setSelectedSector(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-xl leading-none mt-1 px-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/15">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500 mb-2">⚠️ Key Issues</h4>
                <ul className="space-y-1.5">
                  {selectedSector.issues.map((issue, i) => (
                    <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                      <span className="text-red-500 mt-0.5 shrink-0">•</span>
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-2">✅ Positive Signals</h4>
                <ul className="space-y-1.5">
                  {selectedSector.positives.map((pos, i) => (
                    <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                      <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                      {pos}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Notable Brands</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedSector.brands.map(b => (
                  <span
                    key={b}
                    className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/60 dark:bg-slate-700/60 border border-white/30 dark:border-white/10 text-slate-700 dark:text-slate-300"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
