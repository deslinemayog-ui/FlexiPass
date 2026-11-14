import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Filter,
  Flame,
  Globe2,
  Lock,
  Plus,
  Radio,
  Search,
  ShieldAlert,
  UserX,
  X,
} from 'lucide-react';
import { PassholderUser } from '../types';

interface WantedDeskViewProps {
  passholders: PassholderUser[];
  onOpenNewWantedModal: () => void;
  onClearWanted: (user: PassholderUser) => void;
  onSelectUserForDossier: (user: PassholderUser) => void;
}

export const WantedDeskView: React.FC<WantedDeskViewProps> = ({
  passholders,
  onOpenNewWantedModal,
  onClearWanted,
  onSelectUserForDossier,
}) => {
  const wantedUsers = passholders.filter((u) => u.threatLevel === 'WANTED');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = wantedUsers.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.flexiPassNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.wantedNotice?.warrantNo &&
        u.wantedNotice.warrantNo.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div>
      {/* Overview Alert Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(15, 23, 42, 0.9) 100%)',
          border: '1.5px solid #EF4444',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: '#EF4444',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 25px rgba(239, 68, 68, 0.5)',
            }}
          >
            <Flame size={32} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#FCA5A5', fontWeight: 800, letterSpacing: '1.2px' }}>
              SOVEREIGN ENFORCEMENT & INTERPOL DESK
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 900, color: '#FFFFFF', marginTop: '2px' }}>
              NATIONAL RED NOTICE & WANTED PERSONS REGISTRY
            </h2>
            <p style={{ fontSize: '12.5px', color: '#CBD5E1', marginTop: '4px' }}>
              {wantedUsers.length} Active Apprehension Warrants dispatched to all 18 SADC Land Ports and International Airports.
            </p>
          </div>
        </div>

        <button
          className="btn-action danger"
          style={{ padding: '12px 22px', fontSize: '13.5px', fontWeight: 800 }}
          onClick={onOpenNewWantedModal}
        >
          <Plus size={16} />
          <span>Issue New Red Notice</span>
        </button>
      </div>

      {/* Wanted List Table */}
      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input-box">
            <Search size={16} color="#64748B" />
            <input
              type="text"
              placeholder="Search by Fugitive Name, Warrant No, or Document ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <span style={{ fontSize: '11.5px', fontFamily: 'var(--font-mono)', color: '#F87171', fontWeight: 700 }}>
            ● LIVE SADC ARREST PROTOCOL ENGAGED
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>FUGITIVE TARGET</th>
                <th>WARRANT NUMBER</th>
                <th>OFFENSE & REASON</th>
                <th>THREAT TIER</th>
                <th>LAST KNOWN TELEMETRY</th>
                <th>ISSUING AGENCY</th>
                <th>DATE FLAGGED</th>
                <th style={{ textAlign: 'right' }}>TACTICAL ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '8px',
                            background: '#EF4444',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            fontWeight: 800,
                          }}
                        >
                          <UserX size={20} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, color: '#FFFFFF' }}>{user.fullName}</div>
                          <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                            {user.countryFlag} {user.issuingCountry} • {user.flexiPassNumber}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#F87171' }}>
                        {user.wantedNotice?.warrantNo || 'RED-2026-PENDING'}
                      </span>
                    </td>

                    <td style={{ maxWidth: '240px' }}>
                      <div style={{ fontSize: '12.5px', color: '#E2E8F0', fontWeight: 500 }}>
                        {user.wantedNotice?.reason || 'Evaded border clearance checkpoints and exceeded sovereign stay authorization.'}
                      </div>
                    </td>

                    <td>
                      <span className="badge wanted" style={{ fontSize: '10px' }}>
                        {user.wantedNotice?.threatTier || 'TIER_1_CRITICAL'}
                      </span>
                    </td>

                    <td>
                      <div style={{ fontSize: '12px', color: '#38BDF8', fontWeight: 600 }}>
                        {user.location.city}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                        {user.location.proximityToBorderKm}km to {user.location.nearestBorderName.split(' ')[0]}
                      </div>
                    </td>

                    <td>
                      <span style={{ fontSize: '12px', color: '#CBD5E1' }}>
                        {user.wantedNotice?.issuingDepartment || 'BMA Counter-Corruption Unit'}
                      </span>
                    </td>

                    <td>
                      <span style={{ fontSize: '12px', color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>
                        {user.wantedNotice?.dateFlagged || '2026-10-14'}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <button
                          className="btn-action secondary"
                          style={{ padding: '6px 10px', fontSize: '11px' }}
                          onClick={() => onSelectUserForDossier(user)}
                        >
                          <Eye size={13} />
                          <span>Inspect</span>
                        </button>

                        <button
                          className="btn-action primary"
                          style={{ padding: '6px 10px', fontSize: '11px', background: 'rgba(16, 185, 129, 0.2)', color: '#34D399', borderColor: '#10B981' }}
                          onClick={() => {
                            if (confirm(`Confirm arrest resolution / dismissal of Red Notice for ${user.fullName}?`)) {
                              onClearWanted(user);
                            }
                          }}
                        >
                          <CheckCircle2 size={13} />
                          <span>Clear Warrant</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                    No active fugitives or red notice warrants matching search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
