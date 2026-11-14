import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck,
  Globe2,
  LogOut,
  MapPin,
  QrCode,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
  X,
  Zap,
} from 'lucide-react';
import { BorderCheckpoint, BorderCrossingLog, PassholderUser } from '../types';

interface BorderControlTerminalViewProps {
  checkpoints: BorderCheckpoint[];
  passholders: PassholderUser[];
  crossingLogs: BorderCrossingLog[];
  onLogCrossing: (log: BorderCrossingLog) => void;
  onFlagWanted: (user: PassholderUser) => void;
}

export const BorderControlTerminalView: React.FC<BorderControlTerminalViewProps> = ({
  checkpoints,
  passholders,
  crossingLogs,
  onLogCrossing,
  onFlagWanted,
}) => {
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<BorderCheckpoint>(
    checkpoints[0]
  );
  const [scannedDocNumber, setScannedDocNumber] = useState('');
  const [scannedResultUser, setScannedResultUser] = useState<PassholderUser | null>(
    null
  );
  const [hasScanned, setHasScanned] = useState(false);
  const [transitDirection, setTransitDirection] = useState<'INGRESS' | 'EGRESS'>('INGRESS');
  const [clearingInProgress, setClearingInProgress] = useState(false);

  const handleScanOrSubmit = (docNo?: string) => {
    const targetNo = (docNo || scannedDocNumber).trim().toUpperCase();
    if (!targetNo) return;

    setHasScanned(true);
    const found = passholders.find(
      (p) =>
        p.flexiPassNumber.toUpperCase() === targetNo ||
        p.idNumber.toUpperCase() === targetNo ||
        p.fullName.toLowerCase().includes(targetNo.toLowerCase())
    );

    setScannedResultUser(found || null);
  };

  const handleClearCrossing = (actionStatus: 'CLEARED' | 'INTERCEPTED' | 'WARNING') => {
    if (!scannedResultUser) return;
    setClearingInProgress(true);

    const newLog: BorderCrossingLog = {
      id: `CR-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: scannedResultUser.id,
      userName: scannedResultUser.fullName,
      flexiPassNumber: scannedResultUser.flexiPassNumber,
      checkpointId: selectedCheckpoint.id,
      checkpointName: selectedCheckpoint.name,
      direction: transitDirection,
      timestamp: `Today at ${new Date().toLocaleTimeString()} CAT`,
      status: actionStatus,
      officerBadge: 'BMA-4491',
      officerName: 'Insp. Nomvula Dlamini',
      idType: scannedResultUser.idType,
      threatLevel: scannedResultUser.threatLevel,
    };

    setTimeout(() => {
      onLogCrossing(newLog);
      setClearingInProgress(false);
      alert(
        `${transitDirection} ${actionStatus} recorded at ${selectedCheckpoint.name} for ${scannedResultUser.fullName} (${scannedResultUser.flexiPassNumber})`
      );
      setHasScanned(false);
      setScannedResultUser(null);
      setScannedDocNumber('');
    }, 400);
  };

  return (
    <div>
      {/* ─── Checkpoint Control Terminal ─── */}
      <div className="terminal-scanner-card">
        <div className="terminal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={20} color="#10B981" />
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF' }}>
                IMMIGRATION INSPECTION TERMINAL
              </h2>
            </div>
            <p style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
              Real-time Sovereign Credential Scanner & Biometric Match Verification
            </p>
          </div>

          {/* Active Checkpoint Station Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '11.5px', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
              CURRENT POST:
            </span>
            <select
              value={selectedCheckpoint.id}
              onChange={(e) => {
                const found = checkpoints.find((c) => c.id === e.target.value);
                if (found) setSelectedCheckpoint(found);
              }}
              style={{
                background: 'var(--bg-card)',
                color: '#34D399',
                border: '1.5px solid var(--border-active)',
                borderRadius: '8px',
                padding: '7px 12px',
                fontSize: '13px',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                outline: 'none',
              }}
            >
              {checkpoints.map((cp) => (
                <option key={cp.id} value={cp.id}>
                  {cp.name} ({cp.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Scanner Bar & Quick Test Triggers */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '14px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'var(--bg-card)',
                border: '1.5px solid var(--border-active)',
                borderRadius: '10px',
                padding: '10px 16px',
                flex: 1,
              }}
            >
              <QrCode size={20} color="#10B981" />
              <input
                type="text"
                placeholder="Scan or Enter FlexiPass ID (e.g. FP-928371, FP-449182, or name)..."
                value={scannedDocNumber}
                onChange={(e) => setScannedDocNumber(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleScanOrSubmit()}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#FFFFFF',
                  fontSize: '15px',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600,
                  width: '100%',
                }}
              />
              {scannedDocNumber && (
                <button
                  onClick={() => setScannedDocNumber('')}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              className="btn-action primary"
              style={{ padding: '0 24px', fontSize: '13.5px' }}
              onClick={() => handleScanOrSubmit()}
            >
              <Search size={16} />
              <span>Inspect Pass</span>
            </button>
          </div>

          {/* Quick Demo Pre-load buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#64748B' }}>
              QUICK TEST:
            </span>
            <button
              className="btn-action secondary"
              style={{ fontSize: '11px', padding: '5px 8px' }}
              onClick={() => {
                setScannedDocNumber('FP-928371');
                handleScanOrSubmit('FP-928371');
              }}
            >
              Cleared (Lameck)
            </button>
            <button
              className="btn-action secondary"
              style={{ fontSize: '11px', padding: '5px 8px', color: '#F59E0B' }}
              onClick={() => {
                setScannedDocNumber('FP-819204');
                handleScanOrSubmit('FP-819204');
              }}
            >
              Warning (Tendai)
            </button>
            <button
              className="btn-action danger"
              style={{ fontSize: '11px', padding: '5px 8px' }}
              onClick={() => {
                setScannedDocNumber('FP-449182');
                handleScanOrSubmit('FP-449182');
              }}
            >
              Fugitive (Kuda)
            </button>
          </div>
        </div>

        {/* ─── Inspection Result Screen ─── */}
        {hasScanned && (
          <div>
            {scannedResultUser ? (
              <div
                className={`scan-result-banner ${
                  scannedResultUser.threatLevel === 'WANTED'
                    ? 'wanted'
                    : scannedResultUser.daysRemaining <= 7
                    ? 'warning'
                    : 'cleared'
                }`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {scannedResultUser.threatLevel === 'WANTED' ? (
                    <div
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '12px',
                        background: '#EF4444',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AlertOctagon size={28} />
                    </div>
                  ) : scannedResultUser.daysRemaining <= 7 ? (
                    <div
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '12px',
                        background: '#F59E0B',
                        color: '#070A12',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AlertTriangle size={28} />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '12px',
                        background: '#10B981',
                        color: '#070A12',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CheckCircle2 size={28} />
                    </div>
                  )}

                  <div>
                    <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 800, letterSpacing: '1px' }}>
                      {scannedResultUser.threatLevel === 'WANTED'
                        ? '🚨 CRITICAL INTERCEPTION: DETAIN SUBJECT IMMEDIATELY'
                        : scannedResultUser.daysRemaining <= 7
                        ? '⚠️ OVERSTAY WARNING: PASS VALIDITY EXPIRING IMMINENTLY'
                        : '✅ SOVEREIGN CREDENTIAL VALID: CLEARANCE AUTHORIZED'}
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF', marginTop: '3px' }}>
                      {scannedResultUser.fullName} • {scannedResultUser.countryFlag} {scannedResultUser.issuingCountry}
                    </div>
                    <div style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '2px' }}>
                      FP ID: <strong style={{ color: '#FFFFFF' }}>{scannedResultUser.flexiPassNumber}</strong> • {scannedResultUser.idType} ({scannedResultUser.idNumber}) • Biometric Match: {scannedResultUser.biometricScore}%
                    </div>
                  </div>
                </div>

                {/* Transit Decision Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ display: 'flex', background: 'rgba(0, 0, 0, 0.4)', borderRadius: '8px', padding: '3px' }}>
                    <button
                      onClick={() => setTransitDirection('INGRESS')}
                      style={{
                        background: transitDirection === 'INGRESS' ? '#10B981' : 'transparent',
                        color: transitDirection === 'INGRESS' ? '#070A12' : '#94A3B8',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      INGRESS (ENTRY)
                    </button>
                    <button
                      onClick={() => setTransitDirection('EGRESS')}
                      style={{
                        background: transitDirection === 'EGRESS' ? '#06B6D4' : 'transparent',
                        color: transitDirection === 'EGRESS' ? '#070A12' : '#94A3B8',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      EGRESS (EXIT)
                    </button>
                  </div>

                  {scannedResultUser.threatLevel === 'WANTED' ? (
                    <button
                      className="btn-action danger"
                      style={{ padding: '10px 18px', fontWeight: 800 }}
                      onClick={() => handleClearCrossing('INTERCEPTED')}
                      disabled={clearingInProgress}
                    >
                      <ShieldAlert size={16} />
                      <span>LOG APPREHENSION / DETAIN</span>
                    </button>
                  ) : (
                    <button
                      className="btn-action primary"
                      style={{ padding: '10px 20px', fontWeight: 800 }}
                      onClick={() =>
                        handleClearCrossing(scannedResultUser.daysRemaining <= 7 ? 'WARNING' : 'CLEARED')
                      }
                      disabled={clearingInProgress}
                    >
                      <CheckCircle2 size={16} />
                      <span>APPROVE {transitDirection}</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid #EF4444',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  marginTop: '18px',
                  color: '#F87171',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <AlertOctagon size={24} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>
                    UNREGISTERED / FRAUDULENT TRAVEL DOCUMENT
                  </div>
                  <div style={{ fontSize: '12px', color: '#FCA5A5', marginTop: '2px' }}>
                    Document identifier "{scannedDocNumber}" was not found in the sovereign civil registry or consular database.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Realtime Crossing Logs Stream ─── */}
      <div className="table-card">
        <div className="table-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} color="#10B981" />
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
              LIVE BORDER TRANSIT & CLEARANCE ACTIVITY STREAM
            </h3>
          </div>
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#64748B' }}>
            LOGGING PORTS IN CENTRAL AFRICA TIME
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>TRANSACTION ID</th>
                <th>PASSHOLDER</th>
                <th>CREDENTIAL</th>
                <th>CHECKPOINT POST</th>
                <th>DIRECTION</th>
                <th>TIMESTAMP</th>
                <th>OFFICER BADGE</th>
                <th>CLEARANCE RESULT</th>
              </tr>
            </thead>
            <tbody>
              {crossingLogs.map((log) => (
                <tr key={log.id}>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#94A3B8' }}>
                      {log.id}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700, color: '#FFFFFF' }}>{log.userName}</span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', color: '#38BDF8' }}>
                      {log.flexiPassNumber}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: '#E2E8F0' }}>{log.checkpointName}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                      {log.direction === 'INGRESS' ? (
                        <>
                          <ArrowDownLeft size={14} color="#10B981" />
                          <span style={{ color: '#10B981', fontWeight: 700 }}>INGRESS</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpRight size={14} color="#06B6D4" />
                          <span style={{ color: '#06B6D4', fontWeight: 700 }}>EGRESS</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '12px', color: '#94A3B8' }}>{log.timestamp}</span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: '#CBD5E1' }}>
                      {log.officerBadge}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        log.status === 'INTERCEPTED'
                          ? 'wanted'
                          : log.status === 'WARNING'
                          ? 'warning'
                          : 'clear'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
