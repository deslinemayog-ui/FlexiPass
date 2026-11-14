import React, { useState } from 'react';
import { X, UserPlus, Shield, Lock } from 'lucide-react';
import { AdminOfficial } from '../types';

interface NewOfficialModalProps {
  onClose: () => void;
  onSave: (official: Omit<AdminOfficial, 'id' | 'joinedDate'>) => void;
}

export const NewOfficialModal: React.FC<NewOfficialModalProps> = ({
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [badgeNumber, setBadgeNumber] = useState(`ZA-IMM-${Math.floor(1000 + Math.random() * 9000)}`);
  const [rank, setRank] = useState<AdminOfficial['rank']>('INSPECTION_OFFICER');
  const [department, setDepartment] = useState('Department of Home Affairs - Border Management Authority');
  const [clearanceLevel, setClearanceLevel] = useState<AdminOfficial['clearanceLevel']>('LEVEL_3');
  const [assignedPort, setAssignedPort] = useState('Beitbridge Land Port of Entry');
  const [status, setStatus] = useState<AdminOfficial['status']>('ON_DUTY');
  const [avatarColor, setAvatarColor] = useState('#3B82F6');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    onSave({
      name,
      email,
      badgeNumber,
      rank,
      department,
      clearanceLevel,
      assignedPort,
      status,
      avatarColor,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UserPlus size={20} color="var(--accent-blue)" />
            </div>
            <div>
              <h2 className="modal-title">Commission New Official</h2>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>
                Provision sovereign administrative & border control credentials
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Full Name & Title</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Capt. Thabo Mthembu"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Gov Email</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="officer@dha.gov.za"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Badge Number</label>
                <input
                  type="text"
                  className="input-field"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  required
                  value={badgeNumber}
                  onChange={e => setBadgeNumber(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Rank</label>
                <select 
                  className="select-field" 
                  value={rank} 
                  onChange={e => setRank(e.target.value as AdminOfficial['rank'])}
                >
                  <option value="INSPECTION_OFFICER">Inspection Officer</option>
                  <option value="BORDER_SURVEILLANCE_LEAD">Border Surveillance Lead</option>
                  <option value="INTELLIGENCE_ANALYST">Intelligence Analyst</option>
                  <option value="CHIEF_IMMIGRATION_OFFICER">Chief Immigration Officer</option>
                  <option value="DIRECTOR_GENERAL">Director General</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Initial Duty Status</label>
                <select 
                  className="select-field" 
                  value={status} 
                  onChange={e => setStatus(e.target.value as AdminOfficial['status'])}
                >
                  <option value="ON_DUTY">ON DUTY (Active at Port)</option>
                  <option value="STANDBY">STANDBY (Reserve)</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Security Clearance Tier</label>
                <select 
                  className="select-field" 
                  value={clearanceLevel} 
                  onChange={e => setClearanceLevel(e.target.value as AdminOfficial['clearanceLevel'])}
                >
                  <option value="LEVEL_1">Level 1 - Public Trust</option>
                  <option value="LEVEL_2">Level 2 - Official Use Only</option>
                  <option value="LEVEL_3">Level 3 - Confidential</option>
                  <option value="LEVEL_4">Level 4 - Secret</option>
                  <option value="LEVEL_5_DEFCON">Level 5 - Top Secret / DEFCON</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Assigned Port / Control Center</label>
              <select 
                className="select-field" 
                value={assignedPort} 
                onChange={e => setAssignedPort(e.target.value)}
              >
                <option value="Beitbridge Land Port of Entry">Beitbridge Land Port of Entry</option>
                <option value="O.R. Tambo International Airport">O.R. Tambo International Airport</option>
                <option value="Lebombo Border Control (Komatipoort)">Lebombo Border Control (Komatipoort)</option>
                <option value="Plumtree / Ramokgwebana Border Post">Plumtree / Ramokgwebana Border Post</option>
                <option value="Cape Town International Airport">Cape Town International Airport</option>
                <option value="Maseru Bridge Border Checkpoint">Maseru Bridge Border Checkpoint</option>
                <option value="National Command Center - Pretoria HQ">National Command Center - Pretoria HQ</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Department / Agency</label>
              <input
                type="text"
                className="input-field"
                value={department}
                onChange={e => setDepartment(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lock size={15} />
              Issue Clearance & Commission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
