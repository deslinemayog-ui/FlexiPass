import React from 'react';
import {
  Radar,
  Users,
  ShieldCheck,
  AlertTriangle,
  UserCheck,
  BarChart3,
  Shield,
  Radio,
  Lock,
} from 'lucide-react';
import { ThreatLevel } from '../types';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  wantedCount: number;
  activePassholdersCount: number;
  threatLevel: ThreatLevel;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  wantedCount,
  activePassholdersCount,
  threatLevel,
}) => {
  return (
    <aside className="sidebar">
      {/* Sovereign Header */}
      <div className="sidebar-header">
        <div className="coat-of-arms">
          <Shield size={22} color="#FFFFFF" />
        </div>
        <div className="brand-text-col">
          <h1>FlexiPass Sovereign</h1>
          <p>Border & Intel Command</p>
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="sidebar-nav">
        <div className="nav-section-title">SURVEILLANCE & GIS</div>

        <button
          className={`nav-item ${currentTab === 'live-radar' ? 'active' : ''}`}
          onClick={() => onSelectTab('live-radar')}
        >
          <div className="nav-item-left">
            <Radar size={17} />
            <span>Live GIS Radar</span>
          </div>
          <span className="nav-badge green">LIVE</span>
        </button>

        <button
          className={`nav-item ${currentTab === 'passholders' ? 'active' : ''}`}
          onClick={() => onSelectTab('passholders')}
        >
          <div className="nav-item-left">
            <Users size={17} />
            <span>Passholder Registry</span>
          </div>
          <span className="nav-badge green">{activePassholdersCount}</span>
        </button>

        <div className="nav-section-title" style={{ marginTop: '10px' }}>
          PORTS OF ENTRY
        </div>

        <button
          className={`nav-item ${currentTab === 'border-control' ? 'active' : ''}`}
          onClick={() => onSelectTab('border-control')}
        >
          <div className="nav-item-left">
            <ShieldCheck size={17} />
            <span>Border Checkpoints</span>
          </div>
        </button>

        <button
          className={`nav-item ${currentTab === 'wanted-desk' ? 'active' : ''}`}
          onClick={() => onSelectTab('wanted-desk')}
        >
          <div className="nav-item-left">
            <AlertTriangle size={17} />
            <span>Red Notices & Wanted</span>
          </div>
          {wantedCount > 0 && <span className="nav-badge red">{wantedCount} FUGITIVES</span>}
        </button>

        <div className="nav-section-title" style={{ marginTop: '10px' }}>
          GOVERNANCE & AUDIT
        </div>

        <button
          className={`nav-item ${currentTab === 'officials' ? 'active' : ''}`}
          onClick={() => onSelectTab('officials')}
        >
          <div className="nav-item-left">
            <UserCheck size={17} />
            <span>Government Officials</span>
          </div>
        </button>

        <button
          className={`nav-item ${currentTab === 'analytics' ? 'active' : ''}`}
          onClick={() => onSelectTab('analytics')}
        >
          <div className="nav-item-left">
            <BarChart3 size={17} />
            <span>National Analytics</span>
          </div>
        </button>
      </div>

      {/* Officer Credential Card */}
      <div className="sidebar-footer">
        <div className="officer-badge-card">
          <div className="officer-avatar">DG</div>
          <div className="officer-info">
            <h4>Col. H. van der Merwe</h4>
            <p>BMA-0914 • DEFCON 5</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
