import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Newspaper, Search, AlertCircle, RefreshCw, TrendingUp } from 'lucide-react';

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  date: string;
  snippet: string;
  url: string;
  brand?: string;
  tag: 'Greenwashing Lawsuit' | 'Plastic Pollution' | 'ESG Investigation' | 'Regulatory Fine' | 'Sustainability Report';
  sentiment: 'Negative' | 'Neutral' | 'Positive';
}

const DEFAULT_NEWS: NewsArticle[] = [
  {
    id: 'n1',
    title: 'EU Passes Strict New Directives Banning Generic "Eco-Friendly" Claims Without Proof',
    source: 'Reuters ESG',
    date: '2 hours ago',
    snippet: 'The European Parliament has approved new rules prohibiting companies from using terms like "green", "natural", or "climate neutral" unless backed by verified environmental performance.',
    url: 'https://reuters.com',
    tag: 'Greenwashing Lawsuit',
    sentiment: 'Negative',
  },
  {
    id: 'n2',
    title: 'Major Beverage Giants Face Plastic Pollution Lawsuit Over Microplastics in Bottled Water',
    source: 'The Guardian Environment',
    date: '5 hours ago',
    snippet: 'Environmental advocacy groups file class-action lawsuits accusing leading soft drink manufacturers of misrepresenting 100% recyclable claims while generating millions of tons of non-recycled waste.',
    url: 'https://theguardian.com',
    brand: 'Coca-Cola',
    tag: 'Plastic Pollution',
    sentiment: 'Negative',
  },
  {
    id: 'n3',
    title: 'Fast Fashion Retailers Under Regulatory Probe for Misleading "Sustainable Collection" Labels',
    source: 'BBC News',
    date: '1 day ago',
    snippet: 'Consumer protection authorities in the UK and Netherlands launch joint investigation into fast-fashion brands using unverified green scores on clothes hangtags.',
    url: 'https://bbc.com',
    brand: 'Zara',
    tag: 'ESG Investigation',
    sentiment: 'Negative',
  },
  {
    id: 'n4',
    title: 'Dairy Co-operatives Implement Methane Capture Tech Across 5,000 Farms',
    source: 'Economic Times Environment',
    date: '2 days ago',
    snippet: 'Leading dairy cooperatives announce major green transition project installing bio-gas digesters across rural supply chains to reduce livestock emissions.',
    url: 'https://economictimes.indiatimes.com',
    brand: 'Amul Dahi',
    tag: 'Sustainability Report',
    sentiment: 'Positive',
  },
  {
    id: 'n5',
    title: 'Organic Food Certifications Tighten Standards for Bio-Pesticide Residue Limits',
    source: 'Nature World News',
    date: '3 days ago',
    snippet: 'Global organic certification boards mandate third-party lab verification for all imported spices and pulses to combat fraudulent organic labelling.',
    url: 'https://natureworldnews.com',
    brand: 'Organic India',
    tag: 'Regulatory Fine',
    sentiment: 'Neutral',
  },
];

interface NewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBrand?: string;
}

export default function NewsModal({ isOpen, onClose, initialBrand }: NewsModalProps) {
  const [searchQuery, setSearchQuery] = useState(initialBrand || '');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<NewsArticle[]>(DEFAULT_NEWS);

  useEffect(() => {
    if (initialBrand) {
      setSearchQuery(initialBrand);
      fetchNews(initialBrand);
    }
  }, [initialBrand]);

  const fetchNews = async (brand?: string) => {
    setLoading(true);
    try {
      const q = brand !== undefined ? brand : searchQuery;
      const res = await fetch(`/api/news?query=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.articles && data.articles.length > 0) {
          setArticles(data.articles);
        }
      }
    } catch (e) {
      console.warn('Failed to fetch live news, using curated feed:', e);
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter(a => {
    const matchesSearch = !searchQuery.trim() || 
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.snippet.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.brand && a.brand.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesTag = selectedTag === 'All' || a.tag === selectedTag;

    return matchesSearch && matchesTag;
  });

  const getTagBg = (tag: NewsArticle['tag']) => {
    switch (tag) {
      case 'Greenwashing Lawsuit': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'Plastic Pollution': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'ESG Investigation': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Regulatory Fine': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Sustainability Report': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="
            relative w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col
            rounded-3xl border border-white/20 dark:border-white/10
            bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl
            shadow-2xl shadow-emerald-500/10
          "
        >
          {/* Header */}
          <div className="p-6 pb-4 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                <Newspaper size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
                  Real-Time Eco News &amp; Controversies
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
                    Live
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track environmental lawsuits, regulatory audits, and greenwashing news worldwide
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          {/* Controls: Search + Refresh */}
          <div className="p-6 pb-3 space-y-3 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search news by brand name (e.g. Coca-Cola, Zara, Amul)..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && fetchNews()}
                  className="
                    w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs font-semibold outline-none
                    bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700
                    placeholder:text-slate-400 dark:placeholder:text-slate-500
                    focus:ring-2 focus:ring-emerald-500/40 transition-all
                  "
                />
              </div>
              <button
                onClick={() => fetchNews()}
                disabled={loading}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 flex items-center gap-1.5 shadow-sm transition-all"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Search
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
              {['All', 'Greenwashing Lawsuit', 'Plastic Pollution', 'ESG Investigation', 'Regulatory Fine', 'Sustainability Report'].map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all ${
                    selectedTag === tag
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                      : 'bg-white/60 dark:bg-slate-800/60 text-slate-500 border border-slate-200/60 dark:border-slate-700/60 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Articles Feed */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 space-y-2">
                <RefreshCw size={24} className="animate-spin text-emerald-500" />
                <p className="text-xs font-bold">Scanning latest environmental news wire...</p>
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="text-center py-12 text-slate-400 space-y-2">
                <AlertCircle size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">No news articles found for "{searchQuery}"</p>
                <p className="text-xs">Try searching for popular brands like Coca-Cola, Zara, or Amul.</p>
              </div>
            ) : (
              filteredArticles.map((article, idx) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="
                    p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80
                    bg-white/60 dark:bg-slate-800/40 hover:border-emerald-500/30
                    transition-all group space-y-2.5
                  "
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${getTagBg(article.tag)}`}>
                        {article.tag}
                      </span>
                      {article.brand && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {article.brand}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                      <span>{article.source}</span>
                      <span>•</span>
                      <span>{article.date}</span>
                    </div>
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                    {article.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {article.snippet}
                  </p>

                  <div className="flex justify-end pt-1">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Read full source <ExternalLink size={12} />
                    </a>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
