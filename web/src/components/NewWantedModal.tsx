import React, { useState } from 'react';
import { X, ShieldAlert, AlertTriangle } from 'lucide-react';
import { PassholderUser, WantedNotice } from '../types';

interface NewWantedModalProps {
  passholders: PassholderUser[];
  preselectedPassholder?: PassholderUser | null;
  onClose: () => void;
  onSave: (targetUserId: string, notice: WantedNotice) => void;
}

export const NewWantedModal: React.FC<NewWantedModalProps> = ({
  passholders,
  preselectedPassholder,
  onClose,
  onSave,
}) => {
  const [selectedUserId, setSelectedUserId] = useState<string>(
    preselectedPassholder ? preselectedPassholder.id : (passholders[0]?.id || '')
  );
  const [warrantNo, setWarrantNo] = useState(`INT-RED-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
  const [flaggedBy, setFlaggedBy] = useState('Director of Border Security - Cmdr. M. Sithole');
  const [issuingDepartment, setIssuingDepartment] = useState('SAPS National Priority Crimes Unit / Interpol Red Desk');
  const [threatTier, setThreatTier] = useState<WantedNotice['threatTier']>('TIER_1_CRITICAL');
  const [reason, setReason] = useState('Cross-border customs evasion, illegal transit facilitation and fraudulent identity documents.');
  const [instructions, setInstructions] = useState('ARMED AND EXTREMELY DANGEROUS. Detain immediately at border gate, isolate baggage, notify Hawks Task Team immediately.');

  const selectedUser = passholders.find(p => p.id === selectedUserId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !reason) return;

    onSave(selectedUser.id, {
      warrantNo,
      flaggedBy,
      reason,
      dateFlagged: new Date().toISOString().replace('T', ' ').substring(0, 19),
      threatTier,
      issuingDepartment,
      instructions,
      active: true,
    });

    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
        <div className="modal-header" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={20} color="var(--accent-red)" />
            </div>
            <div>
              <h2 className="modal-title" style={{ color: 'var(--accent-red)' }}>Issue Border Warrant / Red Notice</h2>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>
                Broadcast high-priority arrest warrant across all border control checkpoints
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Warning Callout */}
            <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 8, padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
              <AlertTriangle size={20} color="var(--accent-red)" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--accent-red)' }}>LEGAL WARNING:</strong> Issuing this notice flags the subject's FlexiPass immediately as REVOKED/WANTED. Any border scan will sound alarms and require armed escort.
              </div>
            </div>

            {/* Target Selection */}
            <div className="form-group">
              <label className="form-label">Select Subject Target</label>
              <select 
                className="select-field" 
                value={selectedUserId} 
                onChange={e => setSelectedUserId(e.target.value)}
              >
                {passholders.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.flexiPassNumber}) - Origin: {p.issuingCountry} [{p.threatLevel}]
                  </option>
                ))}
              </select>
            </div>

            {/* Target Snapshot Preview */}
            {selectedUser && (
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', background: 'rgba(0,0,0,0.3)', padding: 12, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
                {selectedUser.kycPhotoUrl ? (
                  <img 
                    src={selectedUser.kycPhotoUrl} 
                    alt={selectedUser.fullName}
                    style={{ width: 54, height: 54, borderRadius: 8, objectFit: 'cover', border: '2px solid var(--accent-red)' }} 
                  />
                ) : (
                  <div style={{ width: 54, height: 54, borderRadius: 8, background: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--accent-red)', fontWeight: 700 }}>
                    {selectedUser.fullName.substring(0, 2)}
                  </div>
                )}
                <div style={{ flex: 1, fontSize: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedUser.fullName}</div>
                  <div style={{ color: 'var(--text-muted)' }}>
                    ID: {selectedUser.idNumber} | Sex: {selectedUser.gender || 'N/A'} | Nat: {selectedUser.issuingCountry}
                  </div>
                  <div style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                    Current GPS: {selectedUser.location.lat.toFixed(4)}, {selectedUser.location.lng.toFixed(4)} ({selectedUser.location.city})
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Warrant Reference Number</label>
                <input
                  type="text"
                  className="input-field"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  required
                  value={warrantNo}
                  onChange={e => setWarrantNo(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Threat Classification</label>
                <select className="select-field" value={threatTier} onChange={e => setThreatTier(e.target.value as WantedNotice['threatTier'])}>
                  <option value="TIER_1_CRITICAL">TIER 1 CRITICAL - Immediate Armed Detainment</option>
                  <option value="TIER_2_HIGH">TIER 2 HIGH - Heightened Surveillance & Hold</option>
                  <option value="TIER_3_ELEVATED">TIER 3 ELEVATED - Secondary Screening Required</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Issuing Authority / Agency</label>
                <input
                  type="text"
                  className="input-field"
                  value={issuingDepartment}
                  onChange={e => setIssuingDepartment(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Reporting Officer / Official</label>
                <input
                  type="text"
                  className="input-field"
                  value={flaggedBy}
                  onChange={e => setFlaggedBy(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Reason / Offense Allegations</label>
              <textarea
                className="input-field"
                rows={2}
                value={reason}
                onChange={e => setReason(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Directives & Interception Instructions to Border Officers</label>
              <textarea
                className="input-field"
                rows={2}
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldAlert size={15} />
              Broadcast Red Notice Now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
