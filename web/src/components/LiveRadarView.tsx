import React, { useState } from 'react';
import {
  AlertCircle,
  Battery,
  Compass,
  Download,
  Eye,
  Flag,
  Globe2,
  MapPin,
  Navigation,
  PhoneCall,
  Radio,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserX,
  X,
  Zap,
} from 'lucide-react';
import { BorderCheckpoint, PassholderUser } from '../types';

interface LiveRadarViewProps {
  passholders: PassholderUser[];
  checkpoints: BorderCheckpoint[];
  onFlagWanted: (user: PassholderUser) => void;
  onGrantExtension: (user: PassholderUser) => void;
}

export const LiveRadarView: React.FC<LiveRadarViewProps> = ({
  passholders,
  checkpoints,
  onFlagWanted,
  onGrantExtension,
}) => {
  const [selectedUser, setSelectedUser] = useState<PassholderUser | null>(
    passholders[0] || null
  );
  const [filterRegion, setFilterRegion] = useState('ALL');
  const [filterThreat, setFilterThreat] = useState('ALL');

  // Convert GPS Coordinates (Southern Africa lat ~ -20 to -35, lng ~ 18 to 33) to canvas %
  const mapCoordsToPercent = (lat: number, lng: number) => {
    const minLat = -35.0;
    const maxLat = -19.0;
    const minLng = 16.0;
    const maxLng = 34.0;

    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 100;

    return {
      left: `${Math.max(8, Math.min(92, x))}%`,
      top: `${Math.max(8, Math.min(92, y))}%`,
    };
  };

  const filteredUsers = passholders.filter((u) => {
    if (filterRegion !== 'ALL' && !u.location.province.includes(filterRegion)) {
      return false;
    }
    if (filterThreat !== 'ALL' && u.threatLevel !== filterThreat) {
      return false;
    }
    return true;
  });

  return (
    <div className="radar-layout">
      {/* ─── Main Animated GIS Radar Map ─── */}
      <div className="radar-map-card">
        {/* Radar Toolbar */}
        <div className="radar-map-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Radio size={16} color="#10B981" />
              <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.5px' }}>
                SOUTHERN AFRICA REALTIME RADAR GRID
              </span>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: '#64748B',
              }}
            >
              MONITORING {filteredUsers.length} TARGETS IN TRANSIT
            </span>
          </div>

          {/* Quick Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <select
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
              style={{
                background: 'var(--bg-card)',
                color: '#FFFFFF',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                padding: '5px 10px',
                fontSize: '12px',
                outline: 'none',
              }}
            >
              <option value="ALL">All Provinces</option>
              <option value="Limpopo">Limpopo Border Corridor</option>
              <option value="Gauteng">Gauteng Metro Hub</option>
              <option value="Mpumalanga">Mpumalanga Transit</option>
              <option value="Western Cape">Western Cape Ports</option>
              <option value="KwaZulu-Natal">KwaZulu-Natal Coast</option>
            </select>

            <select
              value={filterThreat}
              onChange={(e) => setFilterThreat(e.target.value)}
              style={{
                background: 'var(--bg-card)',
                color: '#FFFFFF',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                padding: '5px 10px',
                fontSize: '12px',
                outline: 'none',
              }}
            >
              <option value="ALL">All Threat Levels</option>
              <option value="CLEAR">Active & Cleared</option>
              <option value="OVERSTAY">Overstay Warnings</option>
              <option value="WANTED">Wanted / Red Notice</option>
            </select>
          </div>
        </div>

        {/* Radar Canvas with sweeping beam & concentric grid */}
        <div className="radar-canvas-container">
          <div className="radar-grid-lines" />
          <div className="radar-concentric-circles" />
          <div className="radar-sweep-beam" />

          {/* Major Border Checkpoints Placed on Map */}
          {checkpoints.map((cp) => {
            const pos = mapCoordsToPercent(cp.coordinates.lat, cp.coordinates.lng);
            return (
              <div
                key={cp.id}
                style={{
                  position: 'absolute',
                  left: pos.left,
                  top: pos.top,
                  transform: 'translate(-50%, -50%)',
                  zIndex: 15,
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    border: '1.5px solid #06B6D4',
                    background: 'rgba(6, 182, 212, 0.4)',
                    borderRadius: '2px',
                    transform: 'rotate(45deg)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: '-20px',
                    background: 'rgba(7, 10, 18, 0.95)',
                    border: '1px solid rgba(6, 182, 212, 0.4)',
                    color: '#67E8F9',
                    fontSize: '9px',
                    fontFamily: 'var(--font-mono)',
                    padding: '2px 5px',
                    borderRadius: '3px',
                    whiteSpace: 'nowrap',
                    fontWeight: 700,
                  }}
                >
                  PORT: {cp.name.split(' ')[0]}
                </div>
              </div>
            );
          })}

          {/* Active Passholder Target Nodes */}
          {filteredUsers.map((user) => {
            const pos = mapCoordsToPercent(user.location.lat, user.location.lng);
            const isSelected = selectedUser?.id === user.id;

            return (
              <div
                key={user.id}
                className="radar-target-node"
                style={{ left: pos.left, top: pos.top }}
                onClick={() => setSelectedUser(user)}
              >
                <div
                  className={`radar-ping-dot ${
                    user.threatLevel === 'WANTED'
                      ? 'red'
                      : user.threatLevel === 'OVERSTAY'
                      ? 'amber'
                      : 'green'
                  }`}
                  style={{
                    transform: isSelected ? 'scale(1.4)' : 'scale(1)',
                    boxShadow: isSelected
                      ? '0 0 20px 4px rgba(255, 255, 255, 0.8)'
                      : undefined,
                  }}
                >
                  <div className="radar-ping-ring" />
                </div>

                <div className="radar-node-label">
                  <span style={{ marginRight: '4px' }}>{user.countryFlag}</span>
                  {user.fullName} ({user.flexiPassNumber})
                </div>
              </div>
            );
          })}

          {/* Map Legend Overlay */}
          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              background: 'rgba(7, 10, 18, 0.92)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              zIndex: 25,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
              <span>Active Transit</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F59E0B' }} />
              <span>Overstay Risk</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444' }} />
              <span>Interpol / Wanted</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  border: '1px solid #06B6D4',
                  background: 'rgba(6, 182, 212, 0.4)',
                  transform: 'rotate(45deg)',
                }}
              />
              <span>Border Checkpoint</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Right-Hand Target Dossier Panel ─── */}
      <div className="dossier-panel">
        <div className="dossier-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} color="#10B981" />
            <h3 style={{ fontSize: '14px', fontWeight: 700 }}>SURVEILLANCE DOSSIER</h3>
          </div>
          {selectedUser && (
            <span
              className={`badge ${
                selectedUser.threatLevel === 'WANTED'
                  ? 'wanted'
                  : selectedUser.threatLevel === 'OVERSTAY'
                  ? 'warning'
                  : 'clear'
              }`}
            >
              {selectedUser.threatLevel}
            </span>
          )}
        </div>

        {selectedUser ? (
          <div className="dossier-content">
            {/* Wanted Alert Banner if flagged */}
            {selectedUser.wantedNotice && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid #EF4444',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  marginBottom: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#F87171', fontWeight: 700, fontSize: '12px' }}>
                  <AlertCircle size={15} />
                  <span>WARRANT #{selectedUser.wantedNotice.warrantNo}</span>
                </div>
                <p style={{ fontSize: '11.5px', color: '#FCA5A5', marginTop: '4px', lineHeight: '1.4' }}>
                  {selectedUser.wantedNotice.reason}
                </p>
                <p style={{ fontSize: '10px', color: '#EF4444', fontFamily: 'var(--font-mono)', fontWeight: 700, marginTop: '6px' }}>
                  {selectedUser.wantedNotice.instructions}
                </p>
              </div>
            )}

            {/* Profile Overview */}
            <div style={{ display: 'flex', gap: '14px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #10B981, #06B6D4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  fontWeight: 800,
                  color: '#070A12',
                  flexShrink: 0,
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                {selectedUser.fullName.charAt(0)}
              </div>
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#FFFFFF' }}>
                  {selectedUser.fullName}
                </h4>
                <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
                  {selectedUser.countryFlag} {selectedUser.issuingCountry} Sovereign
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--emerald)',
                    fontWeight: 600,
                    marginTop: '4px',
                  }}
                >
                  DOC: {selectedUser.flexiPassNumber} • {selectedUser.idType}
                </div>
              </div>
            </div>

            {/* Realtime Telemetry Grid */}
            <div
              style={{
                background: 'var(--bg-card)',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                padding: '14px',
                marginBottom: '16px',
              }}
            >
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#64748B', fontWeight: 700, marginBottom: '10px' }}>
                LIVE GPS TELEMETRY
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px' }}>
                <div>
                  <span style={{ color: '#94A3B8', fontSize: '10.5px' }}>LAT / LONG:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: '#FFFFFF', fontWeight: 600 }}>
                    {selectedUser.location.lat.toFixed(4)}, {selectedUser.location.lng.toFixed(4)}
                  </div>
                </div>

                <div>
                  <span style={{ color: '#94A3B8', fontSize: '10.5px' }}>SPEED & VECTOR:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: '#FFFFFF', fontWeight: 600 }}>
                    {selectedUser.location.speedKmh} km/h • {selectedUser.location.headingDeg}°
                  </div>
                </div>

                <div>
                  <span style={{ color: '#94A3B8', fontSize: '10.5px' }}>LOCATION PING:</span>
                  <div style={{ color: '#38BDF8', fontWeight: 600 }}>
                    {selectedUser.location.city}
                  </div>
                </div>

                <div>
                  <span style={{ color: '#94A3B8', fontSize: '10.5px' }}>LAST PINGED:</span>
                  <div style={{ color: '#10B981', fontWeight: 600 }}>
                    {selectedUser.location.lastPinged}
                  </div>
                </div>
              </div>

              {/* Nearest Border Checkpoint Vector */}
              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '11.5px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94A3B8' }}>
                  <Navigation size={13} color="#06B6D4" />
                  <span>To {selectedUser.location.nearestBorderName}:</span>
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    color: selectedUser.location.proximityToBorderKm < 30 ? '#EF4444' : '#34D399',
                  }}
                >
                  {selectedUser.location.proximityToBorderKm} KM
                </span>
              </div>
            </div>

            {/* Travel Pass Validity Status */}
            <div
              style={{
                background: 'var(--bg-card)',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                padding: '14px',
                marginBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#64748B', fontWeight: 700 }}>
                  EMERGENCY PASS VALIDITY
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 800,
                    color: selectedUser.daysRemaining <= 0 ? '#EF4444' : selectedUser.daysRemaining < 8 ? '#F59E0B' : '#10B981',
                  }}
                >
                  {selectedUser.daysRemaining} DAYS REMAINING
                </span>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '6px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '3px',
                  overflow: 'hidden',
                  marginBottom: '10px',
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, (selectedUser.daysRemaining / 90) * 100)}%`,
                    height: '100%',
                    background:
                      selectedUser.daysRemaining <= 0
                        ? '#EF4444'
                        : selectedUser.daysRemaining < 8
                        ? '#F59E0B'
                        : '#10B981',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#94A3B8' }}>
                <span>Host Jurisdiction: {selectedUser.flexiHostCountry}</span>
                <span>Biometric Match: {selectedUser.biometricScore}%</span>
              </div>
            </div>

            {/* Tactical Action Triggers */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {selectedUser.threatLevel !== 'WANTED' ? (
                <button
                  className="btn-action danger"
                  style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                  onClick={() => onFlagWanted(selectedUser)}
                >
                  <ShieldAlert size={15} />
                  <span>Report / Flag as Wanted Person</span>
                </button>
              ) : (
                <div
                  style={{
                    padding: '8px',
                    background: 'rgba(239, 68, 68, 0.2)',
                    borderRadius: '8px',
                    color: '#F87171',
                    fontSize: '11.5px',
                    textAlign: 'center',
                    fontWeight: 700,
                  }}
                >
                  🚨 TARGET CURRENTLY ON NATIONAL RED NOTICE
                </div>
              )}

              <button
                className="btn-action primary"
                style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                onClick={() => onGrantExtension(selectedUser)}
              >
                <Zap size={15} />
                <span>Grant +30 Days Consular Extension</span>
              </button>

              <button
                className="btn-action secondary"
                style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                onClick={() => {
                  alert(
                    `Broadcasted emergency consular compliance SMS notice to passholder ${selectedUser.fullName} (${selectedUser.phoneNumber})`
                  );
                }}
              >
                <Radio size={15} />
                <span>Broadcast Consular Summon Alert</span>
              </button>
            </div>
          </div>
        ) : (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
            Select any target blip on the radar grid to load their sovereign dossier.
          </div>
        )}
      </div>
    </div>
  );
};
