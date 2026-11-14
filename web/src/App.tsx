import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LiveRadarView } from './components/LiveRadarView';
import { PassholderRegistryView } from './components/PassholderRegistryView';
import { BorderControlTerminalView } from './components/BorderControlTerminalView';
import { WantedDeskView } from './components/WantedDeskView';
import { OfficialsManagementView } from './components/OfficialsManagementView';
import { AnalyticsView } from './components/AnalyticsView';
import { NewOfficialModal } from './components/NewOfficialModal';
import { NewWantedModal } from './components/NewWantedModal';

import {
  INITIAL_PASSHOLDERS,
  INITIAL_CHECKPOINTS,
  INITIAL_OFFICIALS,
  INITIAL_CROSSING_LOGS,
} from './mockData';
import {
  PassholderUser,
  BorderCheckpoint,
  AdminOfficial,
  WantedNotice,
  BorderCrossingLog,
  ThreatLevel,
} from './types';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState('live-radar');
  const [threatLevel, setThreatLevel] = useState<ThreatLevel>('CLEAR');

  // Application Data States
  const [passholders, setPassholders] = useState<PassholderUser[]>(INITIAL_PASSHOLDERS);
  const [checkpoints, setCheckpoints] = useState<BorderCheckpoint[]>(INITIAL_CHECKPOINTS);
  const [officials, setOfficials] = useState<AdminOfficial[]>(INITIAL_OFFICIALS);
  const [crossingLogs, setCrossingLogs] = useState<BorderCrossingLog[]>(INITIAL_CROSSING_LOGS);

  // Modals & inspect
  const [isNewOfficialModalOpen, setIsNewOfficialModalOpen] = useState(false);
  const [isNewWantedModalOpen, setIsNewWantedModalOpen] = useState(false);
  const [preselectedWantedUser, setPreselectedWantedUser] = useState<PassholderUser | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Live Telemetry Simulation: subtle GPS coordinate drift for active passholders in transit
  useEffect(() => {
    const interval = setInterval(() => {
      setPassholders(prev =>
        prev.map(p => {
          if (!p.flexiPassActive) return p;
          // Add a tiny random jitter simulating real vehicle / bus transit
          const latJitter = (Math.random() - 0.5) * 0.003;
          const lngJitter = (Math.random() - 0.5) * 0.003;
          return {
            ...p,
            location: {
              ...p.location,
              lat: p.location.lat + latJitter,
              lng: p.location.lng + lngJitter,
              lastPinged: 'Just now',
            },
          };
        })
      );
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Handlers
  const handleToggleOfficerStatus = (officialId: string) => {
    setOfficials(prev =>
      prev.map(off => {
        if (off.id !== officialId) return off;
        const nextStatus = off.status === 'ON_DUTY' ? 'STANDBY' : 'ON_DUTY';
        return { ...off, status: nextStatus };
      })
    );
  };

  const handleAddOfficial = (newOffData: Omit<AdminOfficial, 'id' | 'joinedDate'>) => {
    const newOfficial: AdminOfficial = {
      ...newOffData,
      id: `off-${Date.now()}`,
      joinedDate: new Date().toISOString().split('T')[0],
    };
    setOfficials(prev => [newOfficial, ...prev]);
  };

  const handleOpenFlagWanted = (user: PassholderUser) => {
    setPreselectedWantedUser(user);
    setIsNewWantedModalOpen(true);
  };

  const handleIssueWantedNotice = (targetUserId: string, notice: WantedNotice) => {
    setPassholders(prev =>
      prev.map(p => {
        if (p.id !== targetUserId) return p;
        return {
          ...p,
          threatLevel: 'WANTED',
          flexiPassActive: false,
          wantedNotice: notice,
        };
      })
    );
  };

  const handleClearWanted = (user: PassholderUser) => {
    setPassholders(prev =>
      prev.map(p => {
        if (p.id !== user.id) return p;
        return {
          ...p,
          threatLevel: 'CLEAR',
          flexiPassActive: true,
          wantedNotice: undefined,
        };
      })
    );
  };

  const handleGrantExtension = (user: PassholderUser) => {
    setPassholders(prev =>
      prev.map(p => {
        if (p.id !== user.id) return p;
        return {
          ...p,
          daysRemaining: p.daysRemaining + 30,
          flexiPassExpireDate: p.flexiPassExpireDate + 30 * 86400000,
          threatLevel: 'CLEAR',
          flexiPassActive: true,
        };
      })
    );
  };

  const handleRevokePass = (user: PassholderUser) => {
    setPassholders(prev =>
      prev.map(p => {
        if (p.id !== user.id) return p;
        return {
          ...p,
          flexiPassActive: false,
          threatLevel: 'WATCHLIST',
        };
      })
    );
  };

  const handleLogCrossing = (log: BorderCrossingLog) => {
    setCrossingLogs(prev => [log, ...prev]);

    // Update passholder status if ingress
    if (log.direction === 'INGRESS') {
      setPassholders(prev =>
        prev.map(p => {
          if (p.id !== log.userId) return p;
          return {
            ...p,
            flexiPassActive: true,
          };
        })
      );
    }
  };

  const handleSyncRefresh = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
    }, 1200);
  };

  const wantedCount = passholders.filter(p => p.threatLevel === 'WANTED').length;
  const activeCount = passholders.filter(p => p.flexiPassActive && p.threatLevel === 'CLEAR').length;

  return (
    <div className="app-container">
      {/* Sovereign Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        wantedCount={wantedCount}
        activePassholdersCount={activeCount}
        threatLevel={threatLevel}
      />

      {/* Main Command Dashboard */}
      <div className="main-content">
        <TopBar
          threatLevel={threatLevel}
          onSetThreatLevel={setThreatLevel}
          onOpenNewOfficialModal={() => setIsNewOfficialModalOpen(true)}
          onOpenNewWantedModal={() => {
            setPreselectedWantedUser(null);
            setIsNewWantedModalOpen(true);
          }}
          onSyncRefresh={handleSyncRefresh}
          isSyncing={isSyncing}
        />

        <div className="content-area">
          {currentTab === 'live-radar' && (
            <LiveRadarView
              passholders={passholders}
              checkpoints={checkpoints}
              onFlagWanted={handleOpenFlagWanted}
              onGrantExtension={handleGrantExtension}
            />
          )}

          {currentTab === 'passholders' && (
            <PassholderRegistryView
              passholders={passholders}
              onFlagWanted={handleOpenFlagWanted}
              onGrantExtension={handleGrantExtension}
              onRevokePass={handleRevokePass}
            />
          )}

          {currentTab === 'border-control' && (
            <BorderControlTerminalView
              checkpoints={checkpoints}
              passholders={passholders}
              crossingLogs={crossingLogs}
              onLogCrossing={handleLogCrossing}
              onFlagWanted={handleOpenFlagWanted}
            />
          )}

          {currentTab === 'wanted-desk' && (
            <WantedDeskView
              passholders={passholders}
              onOpenNewWantedModal={() => {
                setPreselectedWantedUser(null);
                setIsNewWantedModalOpen(true);
              }}
              onClearWanted={handleClearWanted}
              onSelectUserForDossier={user => {
                setCurrentTab('passholders');
              }}
            />
          )}

          {currentTab === 'officials' && (
            <OfficialsManagementView
              officials={officials}
              onOpenNewOfficialModal={() => setIsNewOfficialModalOpen(true)}
              onToggleStatus={handleToggleOfficerStatus}
            />
          )}

          {currentTab === 'analytics' && (
            <AnalyticsView
              passholders={passholders}
              crossingLogs={crossingLogs}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {isNewOfficialModalOpen && (
        <NewOfficialModal
          onClose={() => setIsNewOfficialModalOpen(false)}
          onSave={handleAddOfficial}
        />
      )}

      {isNewWantedModalOpen && (
        <NewWantedModal
          passholders={passholders}
          preselectedPassholder={preselectedWantedUser}
          onClose={() => setIsNewWantedModalOpen(false)}
          onSave={handleIssueWantedNotice}
        />
      )}
    </div>
  );
};

export default App;
