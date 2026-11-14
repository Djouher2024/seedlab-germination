import React from 'react';
import {
  BarChart3,
  BookOpen,
  FlaskConical,
  LayoutDashboard,
  Menu,
  PlusCircle,
  X,
} from 'lucide-react';
import { ActiveSection } from '../types/experiment';

interface SidebarProps {
  activeSection: ActiveSection;
  onSelectSection: (section: ActiveSection) => void;
  experimentCount: number;
  mobileOpen: boolean;
  onToggleMobile: (open: boolean) => void;
}

const NAV_ITEMS: Array<{
  id: ActiveSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new-experiment', label: 'New Experiment', icon: PlusCircle },
  { id: 'analysis', label: 'Germination Analysis', icon: BarChart3 },
  { id: 'about', label: 'About SeedLab', icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  experimentCount,
  mobileOpen,
  onToggleMobile,
}) => {
  const handleSelect = (id: ActiveSection) => {
    onSelectSection(id);
    onToggleMobile(false);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-white">
            <FlaskConical className="h-4 w-4" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900">
            SeedLab
          </span>
        </div>
        <button
          type="button"
          onClick={() => onToggleMobile(!mobileOpen)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={() => onToggleMobile(false)}
        />
      )}

      {/* Navigation Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Block */}
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-tight text-slate-900">
                SeedLab
              </div>
              <div className="text-xs text-slate-500">
                Version 2 · Replicate Assay Lab
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="SeedLab sections"
          className="flex-1 space-y-1.5 px-3 py-5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#ECFDF5] text-[#14532D] ring-1 ring-inset ring-[#BBF7D0]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#166534]' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'analysis' && experimentCount > 0 && (
                  <span className="font-mono text-xs text-slate-500">
                    {experimentCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quiet Sidebar Footer Note */}
        <div className="border-t border-slate-200 px-6 py-4 text-xs leading-relaxed text-slate-500">
          Local browser storage active. No external APIs or cloud databases connected.
        </div>
      </aside>
    </>
  );
};
