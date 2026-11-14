import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Mail,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { AdminOfficial } from '../types';

interface OfficialsManagementViewProps {
  officials: AdminOfficial[];
  onOpenNewOfficialModal: () => void;
  onToggleStatus: (officialId: string) => void;
}

export const OfficialsManagementView: React.FC<OfficialsManagementViewProps> = ({
  officials,
  onOpenNewOfficialModal,
  onToggleStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = officials.filter(
    (o) =>
      o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.badgeNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.assignedPort.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Top Header Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)',
          border: '1.5px solid var(--border-active)',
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
              background: '#10B981',
              color: '#070A12',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
            }}
          >
            <ShieldCheck size={32} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#34D399', fontWeight: 800, letterSpacing: '1.2px' }}>
              SOVEREIGN ACCESS & COMMAND ROSTER
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 900, color: '#FFFFFF', marginTop: '2px' }}>
              GOVERNMENT ADMINISTRATOR & BORDER OFFICIALS
            </h2>
            <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '4px' }}>
              Managing verified border patrol commanders, immigration inspectors, and intelligence attaches across ports.
            </p>
          </div>
        </div>

        <button
          className="btn-action primary"
          style={{ padding: '12px 22px', fontSize: '13.5px', fontWeight: 800 }}
          onClick={onOpenNewOfficialModal}
        >
          <UserPlus size={16} />
          <span>Provision New Official</span>
        </button>
      </div>

      {/* Officials Table */}
      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input-box">
            <Search size={16} color="#64748B" />
            <input
              type="text"
              placeholder="Search by Officer Name, Badge ID (e.g. BMA-4491), or Department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <span style={{ fontSize: '11.5px', fontFamily: 'var(--font-mono)', color: '#10B981', fontWeight: 700 }}>
            {officials.filter((o) => o.status === 'ON_DUTY').length} / {officials.length} OFFICERS ACTIVE ON DUTY
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>OFFICIAL NAME</th>
                <th>BADGE NUMBER</th>
                <th>RANK & DESIGNATION</th>
                <th>DEPARTMENT / UNIT</th>
                <th>ASSIGNED PORT OF ENTRY</th>
                <th>CLEARANCE LEVEL</th>
                <th>DUTY STATUS</th>
                <th style={{ textAlign: 'right' }}>CREDENTIAL CONTROL</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((official) => (
                <tr key={official.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          background: official.avatarColor || '#10B981',
                          color: '#070A12',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '13px',
                        }}
                      >
                        {official.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, color: '#FFFFFF' }}>{official.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{official.email}</div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#38BDF8' }}>
                      {official.badgeNumber}
                    </span>
                  </td>

                  <td>
                    <span style={{ fontWeight: 600, color: '#E2E8F0', fontSize: '12.5px' }}>
                      {official.rank.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td>
                    <span style={{ fontSize: '12px', color: '#94A3B8' }}>{official.department}</span>
                  </td>

                  <td>
                    <span style={{ fontSize: '12px', color: '#CBD5E1' }}>{official.assignedPort}</span>
                  </td>

                  <td>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: '4px',
                        background:
                          official.clearanceLevel === 'LEVEL_5_DEFCON'
                            ? 'rgba(239, 68, 68, 0.2)'
                            : 'rgba(16, 185, 129, 0.15)',
                        color:
                          official.clearanceLevel === 'LEVEL_5_DEFCON' ? '#F87171' : '#34D399',
                        border:
                          official.clearanceLevel === 'LEVEL_5_DEFCON'
                            ? '1px solid rgba(239, 68, 68, 0.4)'
                            : '1px solid rgba(16, 185, 129, 0.3)',
                      }}
                    >
                      {official.clearanceLevel.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        official.status === 'ON_DUTY'
                          ? 'clear'
                          : official.status === 'STANDBY'
                          ? 'warning'
                          : 'wanted'
                      }`}
                    >
                      {official.status.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td style={{ textAlign: 'right' }}>
                    <button
                      className={`btn-action ${official.status === 'ON_DUTY' ? 'secondary' : 'primary'}`}
                      style={{ padding: '6px 12px', fontSize: '11px' }}
                      onClick={() => onToggleStatus(official.id)}
                    >
                      {official.status === 'ON_DUTY' ? 'Set Off-Duty' : 'Activate On-Duty'}
                    </button>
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
