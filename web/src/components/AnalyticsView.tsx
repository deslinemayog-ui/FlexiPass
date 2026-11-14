import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  ArrowDownRight, 
  ArrowUpRight, 
  ShieldAlert, 
  FileSpreadsheet, 
  Globe2, 
  PieChart, 
  Calendar,
  CheckCircle2,
  Clock,
  Compass
} from 'lucide-react';
import { PassholderUser, BorderCrossingLog } from '../types';

interface AnalyticsViewProps {
  passholders: PassholderUser[];
  crossingLogs: BorderCrossingLog[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  passholders,
  crossingLogs,
}) => {
  const totalPassholders = passholders.length;
  const activeCount = passholders.filter(p => p.flexiPassActive && p.threatLevel === 'CLEAR').length;
  const wantedCount = passholders.filter(p => p.threatLevel === 'WANTED').length;
  const overstayCount = passholders.filter(p => p.threatLevel === 'OVERSTAY').length;
  const watchlistCount = passholders.filter(p => p.threatLevel === 'WATCHLIST').length;

  const totalCrossings = crossingLogs.length;
  const ingressCount = crossingLogs.filter(l => l.direction === 'INGRESS').length;
  const egressCount = crossingLogs.filter(l => l.direction === 'EGRESS').length;
  const clearedCount = crossingLogs.filter(l => l.status === 'CLEARED').length;
  const interceptedCount = crossingLogs.filter(l => l.status === 'INTERCEPTED').length;

  // Origin breakdown
  const originCounts: Record<string, number> = {};
  passholders.forEach(p => {
    originCounts[p.issuingCountry] = (originCounts[p.issuingCountry] || 0) + 1;
  });

  const originEntries = Object.entries(originCounts).sort((a, b) => b[1] - a[1]);

  // Checkpoint traffic
  const portCounts: Record<string, { ingress: number; egress: number; total: number }> = {};
  crossingLogs.forEach(l => {
    if (!portCounts[l.checkpointName]) {
      portCounts[l.checkpointName] = { ingress: 0, egress: 0, total: 0 };
    }
    portCounts[l.checkpointName].total += 1;
    if (l.direction === 'INGRESS') portCounts[l.checkpointName].ingress += 1;
    else portCounts[l.checkpointName].egress += 1;
  });

  const handleExportCSV = () => {
    const headers = ['FlexiPass Number', 'Full Name', 'Country of Origin', 'Host Country', 'Threat Level', 'Days Remaining', 'ID Type', 'ID Number', 'Last City'];
    const rows = passholders.map(p => [
      p.flexiPassNumber,
      `"${p.fullName}"`,
      p.issuingCountry,
      p.flexiHostCountry,
      p.threatLevel,
      p.daysRemaining,
      p.idType,
      p.idNumber,
      `"${p.location.city}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `flexipass_sovereign_registry_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="analytics-view">
      {/* Top Banner */}
      <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 className="view-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BarChart3 size={28} color="var(--accent-cyan)" />
            National Intelligence & Analytics Briefing
          </h1>
          <p className="view-subtitle">
            Consolidated telemetric data across border checkpoints, cross-border migration trends & threat interception ratios.
          </p>
        </div>

        <button 
          className="btn btn-secondary" 
          onClick={handleExportCSV}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <FileSpreadsheet size={16} />
          Export Intelligence CSV
        </button>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">Active Passholders</div>
          <div className="stat-value" style={{ color: 'var(--accent-cyan)' }}>{activeCount}</div>
          <div className="stat-change text-success" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <ArrowUpRight size={14} /> +12.4% vs last week
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Border Intercepts</div>
          <div className="stat-value" style={{ color: 'var(--accent-amber)' }}>{totalCrossings}</div>
          <div className="stat-change" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
            <span style={{ color: 'var(--accent-green)' }}>{clearedCount} Cleared</span>
            <span>•</span>
            <span style={{ color: 'var(--accent-red)' }}>{interceptedCount} Intercepted</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Border Ingress / Egress</div>
          <div className="stat-value" style={{ color: 'var(--accent-purple)' }}>{ingressCount} / {egressCount}</div>
          <div className="stat-change" style={{ color: 'var(--accent-cyan)' }}>
            Net Flow: {ingressCount - egressCount > 0 ? `+${ingressCount - egressCount}` : ingressCount - egressCount}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Active Interpol Warrants</div>
          <div className="stat-value text-danger">{wantedCount}</div>
          <div className="stat-change text-danger" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <ShieldAlert size={14} /> 100% Interpol alert sync
          </div>
        </div>
      </div>

      {/* Two Column Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24, marginBottom: 24 }}>
        
        {/* Checkpoint Traffic Breakdown */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe2 size={18} color="var(--accent-cyan)" />
              SADC Border Port Crossing Distribution
            </h3>
            <span className="badge badge-cyan" style={{ fontSize: 10 }}>24H TELEMETRY</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {Object.entries(portCounts).map(([port, counts]) => {
              const maxTotal = Math.max(...Object.values(portCounts).map(c => c.total), 1);
              const pct = Math.round((counts.total / maxTotal) * 100);

              return (
                <div key={port}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>{port}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      <span style={{ color: 'var(--accent-cyan)' }}>↓ {counts.ingress}</span> |{' '}
                      <span style={{ color: 'var(--accent-amber)' }}>↑ {counts.egress}</span> |{' '}
                      <strong>{counts.total} total</strong>
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
                    <div style={{ width: `${(counts.ingress / counts.total) * pct}%`, background: 'var(--accent-cyan)' }} />
                    <div style={{ width: `${(counts.egress / counts.total) * pct}%`, background: 'var(--accent-amber)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Origin Country Composition */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <PieChart size={18} color="var(--accent-amber)" />
              Passholder Origin SADC Nations
            </h3>
            <span className="badge badge-amber" style={{ fontSize: 10 }}>SOVEREIGNTY</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {originEntries.map(([country, count]) => {
              const percentage = Math.round((count / totalPassholders) * 100);
              return (
                <div key={country}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                    <span>{country}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        width: `${percentage}%`, 
                        height: '100%', 
                        background: 'linear-gradient(90deg, #3B82F6, #10B981)',
                        borderRadius: 4
                      }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Audit Log / Intelligence Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} color="var(--accent-green)" />
            Real-Time Audit Trail: Border Transactions & Clearances
          </h3>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Latest {crossingLogs.length} events logged</span>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Subject</th>
                <th>Pass Number</th>
                <th>Checkpoint</th>
                <th>Vector</th>
                <th>Inspecting Officer</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {crossingLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
                    {log.timestamp}
                  </td>
                  <td style={{ fontWeight: 600 }}>{log.userName}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-cyan)' }}>
                    {log.flexiPassNumber}
                  </td>
                  <td>{log.checkpointName}</td>
                  <td>
                    <span className={`badge ${log.direction === 'INGRESS' ? 'badge-cyan' : 'badge-amber'}`}>
                      {log.direction}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {log.officerName} ({log.officerBadge})
                  </td>
                  <td>
                    {log.status === 'CLEARED' && (
                      <span className="badge badge-green">CLEARED</span>
                    )}
                    {log.status === 'WARNING' && (
                      <span className="badge badge-amber">WARNING</span>
                    )}
                    {log.status === 'INTERCEPTED' && (
                      <span className="badge badge-red">INTERCEPTED</span>
                    )}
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
