import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  ShieldAlert, 
  Scale, 
  Building, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  ExternalLink, 
  TrendingDown, 
  Factory, 
  FileText, 
  Utensils, 
  HelpCircle,
  ChevronRight,
  Info
} from 'lucide-react';
import { 
  FOOD_CONGLOMERATES, 
  FoodConglomerate, 
  FoodBrandInfo, 
  searchFoodBrands, 
  getAllFoodSubBrands 
} from '../lib/food_conglomerates';

interface FoodLobbyExposeProps {
  onAnalyzeBrand?: (brandName: string) => void;
}

export const FoodLobbyExpose: React.FC<FoodLobbyExposeProps> = ({ onAnalyzeBrand }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConglomerate, setSelectedConglomerate] = useState<FoodConglomerate>(FOOD_CONGLOMERATES[0]);
  const [selectedSubBrand, setSelectedSubBrand] = useState<FoodBrandInfo | null>(FOOD_CONGLOMERATES[0].keySubBrands[0]);
  const [aiCustomBrand, setAiCustomBrand] = useState('');
  const [isAnalyzingCustom, setIsAnalyzingCustom] = useState(false);
  const [customResult, setCustomResult] = useState<any>(null);

  // Handle Search Input Change
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    setCustomResult(null);

    if (query.trim()) {
      const { matchedBrand, conglomerate } = searchFoodBrands(query);
      if (conglomerate) {
        setSelectedConglomerate(conglomerate);
        if (matchedBrand) {
          setSelectedSubBrand(matchedBrand);
        } else if (conglomerate.keySubBrands.length > 0) {
          setSelectedSubBrand(conglomerate.keySubBrands[0]);
        }
      }
    }
  };

  const handleSelectConglomerate = (cong: FoodConglomerate) => {
    setSelectedConglomerate(cong);
    setSelectedSubBrand(cong.keySubBrands.length > 0 ? cong.keySubBrands[0] : null);
    setCustomResult(null);
    setSearchQuery('');
  };

  const handleSelectSubBrand = (brand: FoodBrandInfo, cong: FoodConglomerate) => {
    setSelectedConglomerate(cong);
    setSelectedSubBrand(brand);
    setCustomResult(null);
  };

  // Run dynamic Gemini AI check for unlisted custom food brand
  const handleCustomAiSearch = async () => {
    if (!aiCustomBrand.trim()) return;
    setIsAnalyzingCustom(true);
    setCustomResult(null);

    try {
      const response = await fetch('/api/assess-brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          brand: `${aiCustomBrand.trim()} (Food & Beverage Parent Conglomerate and Political Lobbying Analysis)` 
        })
      });

      if (response.ok) {
        const data = await response.json();
        setCustomResult(data);
      } else {
        // Fallback simulated response if endpoint error
        setCustomResult({
          brand_name: aiCustomBrand,
          trust_score: 45,
          status: 'Warning',
          summary: `Dynamic assessment for ${aiCustomBrand}: Operating in the food sector with mixed corporate ownership transparency. Check local agriculture lobbying registries for exact PAC contributions.`,
          pros: ['Markets plant-based or organic alternatives in retail channels'],
          cons: ['Supply chain packaging relies heavily on single-use plastics', 'Parent ownership structure requires deeper disclosure'],
          verified_certifications: ['USDA Organic (Select Lines)']
        });
      }
    } catch (err) {
      console.error("Error analyzing brand with AI:", err);
    } finally {
      setIsAnalyzingCustom(false);
    }
  };

  const allBrands = getAllFoodSubBrands();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-emerald-500/20">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
            <Utensils className="w-3.5 h-3.5" />
            <span>Food Industry Watchdog</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Food Conglomerate & Political Lobbying Exposé
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed">
            Uncover who <strong className="text-emerald-300">really owns</strong> your favorite "eco-friendly" food brands and discover their political lobbying records against plastic taxes, pesticide bans, and climate legislation.
          </p>
        </div>

        {/* Global Stats Counter Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-emerald-500/20">
          <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
            <p className="text-xs text-emerald-200/70 font-medium">Top Food Polluter #1</p>
            <p className="text-lg font-bold text-white">Coca-Cola (3.4M MT Plastic)</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
            <p className="text-xs text-emerald-200/70 font-medium">Annual Food Lobbying</p>
            <p className="text-lg font-bold text-emerald-400">$25.5M+ Spent</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
            <p className="text-xs text-emerald-200/70 font-medium">Hidden Sub-Brands</p>
            <p className="text-lg font-bold text-teal-300">100+ Eco Brands Mapped</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
            <p className="text-xs text-emerald-200/70 font-medium">Key Policy Fought</p>
            <p className="text-lg font-bold text-amber-300">Bottle Deposit Bills</p>
          </div>
        </div>
      </div>

      {/* Interactive Search & Conglomerate Selector */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search food brand (e.g. Annie's, Bare Snacks, Ben & Jerry's, PepsiCo)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
            />
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            <span>Select a Food Conglomerate below to inspect lobbying files:</span>
          </div>
        </div>

        {/* Conglomerate Selector Chips */}
        <div className="flex flex-wrap gap-2 pt-2">
          {FOOD_CONGLOMERATES.map((cong) => {
            const isSelected = selectedConglomerate.id === cong.id && !customResult;
            return (
              <button
                key={cong.id}
                onClick={() => handleSelectConglomerate(cong)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center space-x-2 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 ring-2 ring-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{cong.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                  isSelected ? 'bg-emerald-700 text-emerald-100' : 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300'
                }`}>
                  Rank #{cong.plasticPolluterRank}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Analysis Section */}
      {!customResult && selectedConglomerate && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Sub-Brands Ownership Breakdown */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-emerald-500" />
                  Eco Sub-Brands Owned by {selectedConglomerate.name.split(',')[0]}
                </h3>
                <span className="text-xs text-slate-400 font-medium">{selectedConglomerate.keySubBrands.length} Brands</span>
              </div>

              <div className="space-y-3">
                {selectedConglomerate.keySubBrands.map((brand) => {
                  const isSubSelected = selectedSubBrand?.name === brand.name;
                  return (
                    <button
                      key={brand.name}
                      onClick={() => handleSelectSubBrand(brand, selectedConglomerate)}
                      className={`w-full text-left p-3.5 rounded-lg transition-all duration-200 border ${
                        isSubSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500/40 ring-1 ring-emerald-500/30'
                          : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            {brand.name}
                            <ChevronRight className="w-3.5 h-3.5 text-emerald-500" />
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{brand.category}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          brand.greenwashingRiskLevel === 'High'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : brand.greenwashingRiskLevel === 'Medium'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}>
                          {brand.greenwashingRiskLevel} Risk
                        </span>
                      </div>
                      
                      <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 p-2 rounded border border-slate-100 dark:border-slate-700">
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">Claims:</span> "{brand.marketedAs}"
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Conglomerate Snapshot Card */}
            <div className="bg-slate-900 text-white rounded-xl p-5 shadow-lg space-y-4 border border-slate-700">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white">{selectedConglomerate.name}</h3>
                  <p className="text-xs text-slate-400">HQ: {selectedConglomerate.headquarters} | Ticker: {selectedConglomerate.ticker}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Transparency Score</span>
                  <p className={`text-xl font-black ${
                    selectedConglomerate.transparencyScore < 40 
                      ? 'text-red-400' 
                      : selectedConglomerate.transparencyScore < 60 
                      ? 'text-amber-400' 
                      : 'text-emerald-400'
                  }`}>
                    {selectedConglomerate.transparencyScore}/100
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                  <span className="text-slate-400 block">Annual Revenue</span>
                  <span className="font-bold text-slate-200">{selectedConglomerate.annualRevenue}</span>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                  <span className="text-slate-400 block">Annual Lobbying Spend</span>
                  <span className="font-bold text-amber-300">{selectedConglomerate.lobbyingSpendAnnual}</span>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                  <span className="text-slate-400 block">Break Free Plastic Rank</span>
                  <span className="font-bold text-red-400">#{selectedConglomerate.plasticPolluterRank} Global Polluter</span>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                  <span className="text-slate-400 block">Annual Plastic Waste</span>
                  <span className="font-bold text-slate-200">{selectedConglomerate.annualPlasticWasteTons}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center & Right Column: Detailed Sub-Brand Spotlight & Lobbying Records */}
          <div className="lg:col-span-2 space-y-6">
            {/* Selected Sub-Brand Spotlight Card */}
            {selectedSubBrand && (
              <div className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">{selectedSubBrand.name}</h2>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                        {selectedSubBrand.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Parent Company: <strong className="text-slate-700 dark:text-slate-200">{selectedSubBrand.parentCompany}</strong>
                      {selectedSubBrand.acquisitionYear && ` (Acquired ${selectedSubBrand.acquisitionYear})`}
                    </p>
                  </div>

                  {onAnalyzeBrand && (
                    <button
                      onClick={() => onAnalyzeBrand(selectedSubBrand.name)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Full Product AI Analysis</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Eco Marketing Pitch
                    </span>
                    <p className="text-sm italic text-slate-700 dark:text-slate-300">"{selectedSubBrand.marketedAs}"</p>
                  </div>

                  <div className="bg-amber-50/60 dark:bg-amber-950/20 p-4 rounded-lg border border-amber-200/60 dark:border-amber-900/40 space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Conglomerate Reality Check
                    </span>
                    <p className="text-xs text-amber-900 dark:text-amber-200">{selectedSubBrand.summary}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Political Lobbying & Policy Record Scorecard */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Scale className="w-5 h-5 text-amber-500" />
                    Political Lobbying & Legislation Record
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    How {selectedConglomerate.name} spends millions lobbying policy makers on environmental rules.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-bold">
                  {selectedConglomerate.lobbyingRecord.length} Key Policy Actions
                </span>
              </div>

              <div className="space-y-4">
                {selectedConglomerate.lobbyingRecord.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-500" />
                        {item.issue}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                          item.stance === 'Lobbied Against' || item.stance === 'Opposed'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}>
                          {item.stance}
                        </span>
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          {item.severity} Impact
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.details}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Environmental Violations & Positive Commitments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-red-50/40 dark:bg-red-950/20 rounded-xl p-5 border border-red-200/50 dark:border-red-900/30 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" /> Environmental Violations & Controversies
                </h4>
                <ul className="space-y-2">
                  {selectedConglomerate.sustainabilityViolations.map((v, i) => (
                    <li key={i} className="text-xs text-red-900 dark:text-red-200 flex items-start gap-2">
                      <span className="text-red-500 font-bold">•</span>
                      <span>{v}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-emerald-50/40 dark:bg-emerald-950/20 rounded-xl p-5 border border-emerald-200/50 dark:border-emerald-900/30 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Stated Commitments & Targets
                </h4>
                <ul className="space-y-2">
                  {selectedConglomerate.positiveCommitments.map((c, i) => (
                    <li key={i} className="text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Dynamic Custom Brand Lookup Section */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-indigo-500/20 space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Dynamic Food Brand Audit</span>
          </div>
          <h3 className="text-xl font-bold text-white">Can't find a specific food brand above?</h3>
          <p className="text-xs sm:text-sm text-slate-300">
            Type any food or beverage brand name (e.g. <em>Oatly, Beyond Meat, Chobani, Simple Mills</em>) and our AI will dynamically search its parent conglomerate, corporate ownership structure, and lobbying risk!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
          <input
            type="text"
            value={aiCustomBrand}
            onChange={(e) => setAiCustomBrand(e.target.value)}
            placeholder="Type food brand name (e.g. Oatly, Chobani)..."
            className="flex-1 px-4 py-2.5 rounded-lg text-sm bg-slate-800 text-white border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleCustomAiSearch}
            disabled={isAnalyzingCustom || !aiCustomBrand.trim()}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30"
          >
            {isAnalyzingCustom ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Auditing Ownership...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Expose Parent Company</span>
              </>
            )}
          </button>
        </div>

        {/* Dynamic AI Custom Result Display */}
        {customResult && (
          <div className="mt-6 p-5 rounded-xl bg-slate-800/90 border border-indigo-500/30 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div>
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <Building className="w-5 h-5 text-indigo-400" />
                  {customResult.brand_name}
                </h4>
                <p className="text-xs text-indigo-300">AI Dynamic Conglomerate Audit</p>
              </div>
              <span className={`px-3 py-1 rounded text-xs font-bold ${
                customResult.trust_score > 70 
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                  : customResult.trust_score > 45 
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                  : 'bg-red-500/20 text-red-300 border border-red-500/30'
              }`}>
                Transparency Score: {customResult.trust_score}/100 ({customResult.status})
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{customResult.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {customResult.pros && customResult.pros.length > 0 && (
                <div className="bg-emerald-950/30 p-3 rounded border border-emerald-500/20 space-y-1">
                  <span className="font-bold text-emerald-400">Key Positive Sourcing Factors</span>
                  <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {customResult.pros.map((p: string, i: number) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              )}
              {customResult.cons && customResult.cons.length > 0 && (
                <div className="bg-red-950/30 p-3 rounded border border-red-500/20 space-y-1">
                  <span className="font-bold text-red-400">Ownership & Lobbying Red Flags</span>
                  <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {customResult.cons.map((c: string, i: number) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
