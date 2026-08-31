/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Joyride, STATUS, Step, TooltipRenderProps, Placement, EventData } from 'react-joyride';

// ── Storage key ────────────────────────────────────────────────────
const TOUR_DONE_KEY = 'truegreen_tour_done';

// ── Custom Tooltip ─────────────────────────────────────────────────
const CustomTooltip = ({
  index,
  step,
  backProps,
  closeProps,
  skipProps,
  primaryProps,
  tooltipProps,
  size,
  isLastStep,
}: TooltipRenderProps) => {
  return (
    <div
      {...tooltipProps}
      style={{
        background: 'rgba(15, 23, 42, 0.92)',
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '20px',
        boxShadow:
          '0 24px 64px rgba(0,0,0,0.45), 0 4px 16px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)',
        padding: '0',
        maxWidth: '340px',
        minWidth: '280px',
        fontFamily: 'inherit',
        color: '#f1f5f9',
        overflow: 'hidden',
        zIndex: 10001,
      }}
    >
      {/* Header accent bar */}
      <div
        style={{
          height: '3px',
          background: 'linear-gradient(90deg, #10b981, #06b6d4)',
          borderRadius: '20px 20px 0 0',
        }}
      />

      {/* Body */}
      <div style={{ padding: '20px 22px 16px' }}>
        {/* Step progress dots */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            {Array.from({ length: size }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === index ? '18px' : '6px',
                  height: '6px',
                  borderRadius: '3px',
                  background:
                    i === index
                      ? 'linear-gradient(90deg, #10b981, #06b6d4)'
                      : i < index
                      ? 'rgba(16, 185, 129, 0.4)'
                      : 'rgba(255,255,255,0.15)',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>
          <span
            style={{
              fontSize: '11px',
              color: 'rgba(148,163,184,0.8)',
              fontWeight: 600,
              letterSpacing: '0.05em',
            }}
          >
            {index + 1} / {size}
          </span>
        </div>

        {/* Title */}
        {step.title && (
          <h3
            style={{
              margin: '0 0 8px',
              fontSize: '15px',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #10b981, #06b6d4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.02em',
              lineHeight: 1.3,
            }}
          >
            {step.title as React.ReactNode}
          </h3>
        )}

        {/* Content */}
        <div
          style={{
            fontSize: '13px',
            lineHeight: 1.65,
            color: '#cbd5e1',
            marginBottom: '18px',
          }}
        >
          {step.content}
        </div>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {/* Skip / Close */}
          <button
            {...skipProps}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(148,163,184,0.7)',
              fontSize: '12px',
              cursor: 'pointer',
              padding: '4px 0',
              fontWeight: 600,
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) =>
              ((e.target as HTMLElement).style.color = '#f87171')
            }
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.color = 'rgba(148,163,184,0.7)')
            }
          >
            Skip tour
          </button>


          <div style={{ display: 'flex', gap: '8px' }}>
            {index > 0 && (
              <button
                {...backProps}
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#94a3b8',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '7px 14px',
                  borderRadius: '10px',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.12)';
                  (e.currentTarget as HTMLElement).style.color = '#e2e8f0';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)';
                  (e.currentTarget as HTMLElement).style.color = '#94a3b8';
                }}
              >
                ← Back
              </button>
            )}
            <button
              {...primaryProps}
              style={{
                background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                border: 'none',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                padding: '7px 18px',
                borderRadius: '10px',
                boxShadow: '0 4px 12px rgba(16,185,129,0.35)',
                transition: 'all 0.2s',
                letterSpacing: '0.01em',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1.04)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(16,185,129,0.5)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(16,185,129,0.35)';
              }}
            >
              {isLastStep ? '🌿 Done!' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Tour Steps ─────────────────────────────────────────────────────
// skipBeacon is an Options-level property set on the Joyride component,
// so individual steps use the per-step Options override via the Step type.
const TOUR_STEPS: Step[] = [
  {
    target: '#tour-header',
    title: '🌿 Welcome to TrueGreen AI',
    content:
      'Your AI-powered greenwashing detector. Cut through vague "eco-friendly" claims and verify what\'s actually sustainable — across products, brands, food sectors, and news.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-tab-product',
    title: '🍃 Product Analyzer',
    content:
      'Paste any product description, drag & drop a PDF spec sheet, upload a label photo, or use your camera to scan a package. Get an instant Risk Score, Greenwashing Sins breakdown, and verified eco alternatives.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-tab-brand',
    title: '🏢 Brand Assessment',
    content:
      'Enter any brand name (e.g. Amul Dahi, Zara, Organic India) to get a full Trust Score, ESG track record, verified certifications, red flags — and live eco news headlines!',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-tab-compare',
    title: '⚖️ Brand Comparison',
    content:
      'Pit two brands head-to-head in a sustainability face-off. Get a side-by-side Trust Score, pros/cons, and a verdict on which company actually walks the talk.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-tab-url',
    title: '🔗 URL Scanner',
    content:
      'Paste any product URL from Amazon, Patagonia, Flipkart, or any retailer. We scrape the page and auto-analyze all sustainability claims and certifications found.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-tab-leaderboard',
    title: '🏆 Community Leaderboard',
    content:
      'See which brands the community trusts most — and which are in the Hall of Shame. Rankings are built from real user scans. Click any brand to instantly assess it.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-tab-sector',
    title: '🌾 Food Industry Dashboard',
    content:
      'A visual heatmap and charts showing greenwashing risk across 6 major food sectors — Dairy, Beverages, Fast Food, Snacks, Confectionery, and Organic & Natural. Switch between Heatmap, Bar Chart, and Radar views.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-tab-food-lobby',
    title: '🏛️ Food Lobby Exposé',
    content:
      'Expose corporate food lobby tactics, Ultra-Processed Food (UPF) greenwashing, sugar lobby marketing, and active ESG lawsuits across major food conglomerates (Nestlé, PepsiCo, Unilever, etc.).',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-upload-btn',
    title: '📸 Live AR Camera & Multimodal Upload',
    content:
      'Launch our Live AR Camera Scanner with target reticle and laser beam animation to snap product labels & barcodes! You can also drag & drop PDF spec sheets, ingredient disclosures, or images.',
    placement: 'top' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-analyze-btn',
    title: '✦ Run Your First Analysis',
    content:
      'Hit Analyze once you\'ve entered a description. You\'ll get a Risk Score, Greenwashing Sins breakdown, certifications check, and real eco-friendly alternatives — all AI-powered.',
    placement: 'top' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-history-btn',
    title: '🕐 Scan History',
    content:
      'All your past scans are saved here. Review previous analyses, compare results over time, and download a PDF audit report of any analysis.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-live-news-btn',
    title: '📰 Live Eco News',
    content:
      'Track real-time environmental lawsuits, greenwashing investigations, regulatory fines, and ESG audits. Search by any brand name to pull up their latest controversies.',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
  {
    target: '#tour-profile-btn',
    title: '👤 Profile & Sign-In Access',
    content:
      'Click here anytime to open your profile section, sign in or switch accounts, track audit counts, unlock eco achievement badges, and play the 🎮 "Can You Spot Greenwashing?" challenge!',
    placement: 'bottom' as Placement,
    skipBeacon: true,
  },
];

// ── Main Component ─────────────────────────────────────────────────
interface OnboardingTourProps {
  /** Set to true to (re)start the tour */
  run?: boolean;
  onFinish?: () => void;
}

const OnboardingTour: React.FC<OnboardingTourProps> = ({ run: runProp, onFinish }) => {
  const [run, setRun] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Auto-show for first-time visitors
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      const done = localStorage.getItem(TOUR_DONE_KEY);
      if (!done) {
        setRun(true);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  // Allow external re-trigger (e.g. "🗺️ Tour" button in header)
  useEffect(() => {
    if (runProp) {
      setRun(true);
    }
  }, [runProp]);

  const handleEvent = useCallback(
    (data: EventData) => {
      const { status, action, type } = data;
      if (
        status === STATUS.FINISHED ||
        status === STATUS.SKIPPED ||
        action === 'skip' ||
        action === 'close' ||
        type === 'tour:end'
      ) {
        setRun(false);
        localStorage.setItem(TOUR_DONE_KEY, 'true');
        onFinish?.();
      }
    },
    [onFinish]
  );


  if (!mounted) return null;

  return (
    <Joyride
      steps={TOUR_STEPS}
      run={run}
      continuous
      scrollToFirstStep
      tooltipComponent={CustomTooltip}
      onEvent={handleEvent}
      options={{
        zIndex: 10000,
        arrowColor: 'rgba(15, 23, 42, 0.92)',
        overlayColor: 'rgba(0, 0, 0, 0.55)',
        spotlightRadius: 16,
        primaryColor: '#10b981',
        showProgress: false,
        scrollOffset: 80,
      }}
    />
  );
};

export default OnboardingTour;
export { TOUR_DONE_KEY };
