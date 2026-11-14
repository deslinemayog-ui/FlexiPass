import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Bell,
  Clock,
  Download,
  Plus,
  Radio,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { ThreatLevel } from '../types';

interface TopBarProps {
  threatLevel: ThreatLevel;
  onSetThreatLevel: (level: ThreatLevel) => void;
  onOpenNewOfficialModal: () => void;
  onOpenNewWantedModal: () => void;
  onSyncRefresh: () => void;
  isSyncing: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  threatLevel,
  onSetThreatLevel,
  onOpenNewOfficialModal,
  onOpenNewWantedModal,
  onSyncRefresh,
  isSyncing,
}) => {
  const [timeUtc, setTimeUtc] = useState('');
  const [timeCat, setTimeCat] = useState('');

  useEffect(() => {
    const updateTimes = () => {
      const now = new Date();
      setTimeUtc(
        now.toUTCString().slice(17, 25) + ' UTC'
      );
      // Central Africa Time (UTC+2)
      const cat = new Date(now.getTime() + 2 * 3600 * 1000);
      setTimeCat(
        cat.toUTCString().slice(17, 25) + ' CAT'
      );
    };
    updateTimes();
    const interval = setInterval(updateTimes, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="top-command-bar">
      <div className="top-bar-left">
        {/* Sovereign DEFCON Threat Level Selector */}
        <div
          className={`security-tier-pill ${
            threatLevel === 'WANTED'
              ? 'defcon'
              : threatLevel === 'OVERSTAY' || threatLevel === 'WATCHLIST'
              ? 'elevated'
              : ''
          }`}
        >
          <Radio size={14} className={threatLevel === 'WANTED' ? 'animate-pulse' : ''} />
          <span>
            {threatLevel === 'WANTED'
              ? 'DEFCON RED: RED NOTICE ENGAGED'
              : threatLevel === 'OVERSTAY'
              ? 'ALERT TIER 2: OVERSTAYS MONITORED'
              : 'SECURITY STATUS: ALL CLEAR'}
          </span>
        </div>

        {/* Live Synchronized Chronometers */}
        <div className="time-cluster">
          <div className="time-item">
            <span>{timeCat}</span>
          </div>
          <div style={{ color: '#475569' }}>|</div>
          <div className="time-item">
            <span>{timeUtc}</span>
          </div>
        </div>
      </div>

      <div className="top-bar-right">
        {/* Manual Refresh / Firestore Sync */}
        <button
          className="btn-action secondary"
          onClick={onSyncRefresh}
          title="Sync with Sovereign Firestore Cluster"
        >
          <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
          <span>{isSyncing ? 'Syncing...' : 'Sync Intel'}</span>
        </button>

        {/* Issue Wanted Notice */}
        <button className="btn-action danger" onClick={onOpenNewWantedModal}>
          <AlertOctagon size={14} />
          <span>Issue Red Notice</span>
        </button>

        {/* Add Official */}
        <button className="btn-action primary" onClick={onOpenNewOfficialModal}>
          <Plus size={15} />
          <span>Add Admin User</span>
        </button>
      </div>
    </header>
  );
};
