import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  Filter,
  Globe2,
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
import { PassholderUser } from '../types';

interface PassholderRegistryViewProps {
  passholders: PassholderUser[];
  onFlagWanted: (user: PassholderUser) => void;
  onGrantExtension: (user: PassholderUser) => void;
  onRevokePass: (user: PassholderUser) => void;
}

export const PassholderRegistryView: React.FC<PassholderRegistryViewProps> = ({
  passholders,
  onFlagWanted,
  onGrantExtension,
  onRevokePass,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'ACTIVE' | 'WARNING' | 'OVERSTAY' | 'WANTED'>('ALL');
  const [inspectingUser, setInspectingUser] = useState<PassholderUser | null>(null);

  const filteredUsers = passholders.filter((user) => {
    // Search match
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      user.fullName.toLowerCase().includes(q) ||
      user.flexiPassNumber.toLowerCase().includes(q) ||
      user.idNumber.toLowerCase().includes(q) ||
      user.issuingCountry.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    // Status filter match
    if (selectedFilter === 'ACTIVE') return user.flexiPassActive && user.daysRemaining > 7 && user.threatLevel === 'CLEAR';
    if (selectedFilter === 'WARNING') return user.daysRemaining <= 7 && user.daysRemaining > 0;
    if (selectedFilter === 'OVERSTAY') return user.threatLevel === 'OVERSTAY' || user.daysRemaining <= 0;
    if (selectedFilter === 'WANTED') return user.threatLevel === 'WANTED';

    return true;
  });

  return (
    <div>
      {/* Search & Filter Toolbar */}
      <div className="table-card" style={{ marginBottom: '24px' }}>
        <div className="table-toolbar">
          <div className="search-input-box">
            <Search size={16} color="#64748B" />
            <input
              type="text"
              placeholder="Search by Passholder Name, FP-ID (e.g. FP-928371), Passport No, Country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="filter-pills">
            <button
              className={`filter-pill ${selectedFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('ALL')}
            >
              All Passholders ({passholders.length})
            </button>
            <button
              className={`filter-pill ${selectedFilter === 'ACTIVE' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('ACTIVE')}
            >
              Active & Legal
            </button>
            <button
              className={`filter-pill ${selectedFilter === 'WARNING' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('WARNING')}
            >
              Expiring Soon
            </button>
            <button
              className={`filter-pill ${selectedFilter === 'OVERSTAY' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('OVERSTAY')}
            >
              Overstay Violations
            </button>
            <button
              className={`filter-pill ${selectedFilter === 'WANTED' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('WANTED')}
              style={{ color: selectedFilter === 'WANTED' ? '#F87171' : undefined }}
            >
              Interpol / Wanted
            </button>
          </div>
        </div>

        {/* Passholder Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>PASSHOLDER</th>
                <th>CREDENTIAL ID</th>
                <th>SOVEREIGN ORIGIN</th>
                <th>HOST JURISDICTION</th>
                <th>DAYS REMAINING</th>
                <th>BIOMETRIC KYC</th>
                <th>CURRENT TELEMETRY</th>
                <th>THREAT STATUS</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    {/* User Name & Photo */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '8px',
                            background:
                              user.threatLevel === 'WANTED'
                                ? '#EF4444'
                                : 'linear-gradient(135deg, #10B981, #06B6D4)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            color: '#070A12',
                            fontSize: '13px',
                          }}
                        >
                          {user.fullName.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{user.fullName}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            {user.idType}: {user.idNumber}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* FlexiPass Number */}
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#38BDF8' }}>
                        {user.flexiPassNumber}
                      </span>
                    </td>

                    {/* Origin Country */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '16px' }}>{user.countryFlag}</span>
                        <span>{user.issuingCountry}</span>
                      </div>
                    </td>

                    {/* Host Country */}
                    <td>
                      <span style={{ color: '#E2E8F0', fontWeight: 600 }}>{user.flexiHostCountry}</span>
                    </td>

                    {/* Days Remaining */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock
                          size={13}
                          color={
                            user.daysRemaining <= 0
                              ? '#EF4444'
                              : user.daysRemaining < 8
                              ? '#F59E0B'
                              : '#10B981'
                          }
                        />
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 700,
                            color:
                              user.daysRemaining <= 0
                                ? '#EF4444'
                                : user.daysRemaining < 8
                                ? '#F59E0B'
                                : '#FFFFFF',
                          }}
                        >
                          {user.daysRemaining <= 0 ? 'EXPIRED' : `${user.daysRemaining} Days`}
                        </span>
                      </div>
                    </td>

                    {/* Biometrics */}
                    <td>
                      <span className="badge clear" style={{ fontSize: '10.5px' }}>
                        <CheckCircle2 size={11} />
                        {user.biometricScore}% Match
                      </span>
                    </td>

                    {/* Last Location Ping */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                        <MapPin size={12} color="#06B6D4" />
                        <span>{user.location.city.split(',')[0]}</span>
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748B', marginLeft: '17px' }}>
                        {user.location.proximityToBorderKm}km to {user.location.nearestBorderName.split(' ')[0]}
                      </div>
                    </td>

                    {/* Threat Status Badge */}
                    <td>
                      <span
                        className={`badge ${
                          user.threatLevel === 'WANTED'
                            ? 'wanted'
                            : user.threatLevel === 'OVERSTAY'
                            ? 'warning'
                            : user.threatLevel === 'WATCHLIST'
                            ? 'watchlist'
                            : 'clear'
                        }`}
                      >
                        {user.threatLevel}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <button
                          className="btn-action secondary"
                          style={{ padding: '5px 9px', fontSize: '11px' }}
                          onClick={() => setInspectingUser(user)}
                          title="Inspect Full Sovereign Dossier"
                        >
                          <Eye size={13} />
                          <span>Dossier</span>
                        </button>

                        {user.threatLevel !== 'WANTED' ? (
                          <button
                            className="btn-action danger"
                            style={{ padding: '5px 9px', fontSize: '11px' }}
                            onClick={() => onFlagWanted(user)}
                            title="Flag as Wanted / Interpol Notice"
                          >
                            <ShieldAlert size={13} />
                            <span>Flag</span>
                          </button>
                        ) : (
                          <span style={{ fontSize: '10px', color: '#EF4444', fontWeight: 700 }}>
                            RED NOTICE
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                    No passholders matching the specified surveillance criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── Sovereign Dossier Detailed Modal ─── */}
      {inspectingUser && (
        <div className="modal-overlay" onClick={() => setInspectingUser(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={20} color="#10B981" />
                <h3>Sovereign Travel Dossier • {inspectingUser.flexiPassNumber}</h3>
              </div>
              <button
                onClick={() => setInspectingUser(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* Wanted Alert Notice if active */}
              {inspectingUser.wantedNotice && (
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.18)',
                    border: '1.5px solid #EF4444',
                    borderRadius: '10px',
                    padding: '14px',
                    marginBottom: '20px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#F87171', fontWeight: 800 }}>
                    <AlertTriangle size={18} />
                    <span>INTERPOL / NATIONAL RED NOTICE #{inspectingUser.wantedNotice.warrantNo}</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#FCA5A5', marginTop: '6px' }}>
                    {inspectingUser.wantedNotice.reason}
                  </p>
                  <div style={{ fontSize: '11px', color: '#EF4444', fontWeight: 700, marginTop: '8px' }}>
                    ORDER: {inspectingUser.wantedNotice.instructions}
                  </div>
                </div>
              )}

              {/* Passholder Card Blueprint */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #0D9488 0%, #0F172A 100%)',
                  borderRadius: '14px',
                  padding: '20px',
                  border: '1px solid #10B981',
                  color: '#FFFFFF',
                  marginBottom: '20px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', letterSpacing: '1px', color: '#A7F3D0', fontWeight: 700 }}>
                      EMERGENCY TRAVEL CREDENTIAL • {inspectingUser.issuingCountry.toUpperCase()}
                    </span>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, marginTop: '2px' }}>
                      {inspectingUser.fullName}
                    </h2>
                    <div style={{ fontSize: '12px', color: '#E2E8F0', marginTop: '4px' }}>
                      {inspectingUser.idType}: {inspectingUser.idNumber}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                      {inspectingUser.flexiPassNumber}
                    </div>
                    <span
                      style={{
                        fontSize: '9px',
                        background: 'rgba(0, 0, 0, 0.4)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                      }}
                    >
                      CRYPTOGRAPHIC SEAL
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '12px',
                    marginTop: '20px',
                    paddingTop: '14px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.15)',
                    fontSize: '11px',
                  }}
                >
                  <div>
                    <span style={{ color: '#A7F3D0' }}>HOST JURISDICTION</span>
                    <div style={{ fontWeight: 700, fontSize: '12px' }}>{inspectingUser.flexiHostCountry}</div>
                  </div>
                  <div>
                    <span style={{ color: '#A7F3D0' }}>VALIDITY</span>
                    <div style={{ fontWeight: 700, fontSize: '12px' }}>
                      {inspectingUser.daysRemaining} Days Left
                    </div>
                  </div>
                  <div>
                    <span style={{ color: '#A7F3D0' }}>BIOMETRIC SCORE</span>
                    <div style={{ fontWeight: 700, fontSize: '12px' }}>{inspectingUser.biometricScore}% Match</div>
                  </div>
                  <div>
                    <span style={{ color: '#A7F3D0' }}>STATUS</span>
                    <div style={{ fontWeight: 700, fontSize: '12px', color: inspectingUser.threatLevel === 'WANTED' ? '#F87171' : '#34D399' }}>
                      {inspectingUser.threatLevel}
                    </div>
                  </div>
                </div>
              </div>

              {/* Transit History Timeline */}
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF', marginBottom: '12px' }}>
                RECORDED BORDER TRANSIT HISTORY
              </h4>

              {inspectingUser.transitHistory && inspectingUser.transitHistory.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {inspectingUser.transitHistory.map((t) => (
                    <div
                      key={t.id}
                      style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        padding: '12px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: '#FFFFFF' }}>
                          {t.direction === 'INGRESS' ? '🛬 BORDER INGRESS (ENTRY)' : '🛫 BORDER EGRESS (EXIT)'}
                        </div>
                        <div style={{ color: '#94A3B8', marginTop: '2px' }}>
                          {t.checkpointName} • Verified by {t.officerBadge}
                        </div>
                        {t.notes && (
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                            Note: {t.notes}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className="badge clear" style={{ fontSize: '10px' }}>
                          {t.status}
                        </span>
                        <div style={{ fontSize: '10px', color: '#64748B', marginTop: '4px' }}>
                          {t.timestamp}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '16px', background: 'var(--bg-card)', borderRadius: '8px', color: '#64748B', fontSize: '12px', textAlign: 'center' }}>
                  No prior checkpoint ingress/egress records logged for this sovereign pass.
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                className="btn-action secondary"
                onClick={() => {
                  alert(`Exported sovereign transit packet for ${inspectingUser.fullName} (${inspectingUser.flexiPassNumber})`);
                }}
              >
                <Download size={14} />
                <span>Export Dossier (JSON)</span>
              </button>

              <button
                className="btn-action primary"
                onClick={() => {
                  onGrantExtension(inspectingUser);
                  setInspectingUser(null);
                }}
              >
                <Zap size={14} />
                <span>Grant Extension (+30d)</span>
              </button>

              {inspectingUser.threatLevel !== 'WANTED' && (
                <button
                  className="btn-action danger"
                  onClick={() => {
                    onFlagWanted(inspectingUser);
                    setInspectingUser(null);
                  }}
                >
                  <ShieldAlert size={14} />
                  <span>Flag as Wanted</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
