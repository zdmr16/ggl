import React, { useState } from 'react';

function ContentAnalyzer({ contents, stats, onSelectContent }) {
  const [selectedId, setSelectedId] = useState(null);

  if (!contents || contents.length === 0) {
    return (
      <div className="card">
        <p className="text-center text-muted">Henuz analiz edilmis icerik yok.</p>
      </div>
    );
  }

  const handleSelect = (content) => {
    setSelectedId(content.id);
    if (onSelectContent) {
      onSelectContent(content);
    }
  };

  const getScoreClass = (score) => {
    if (score >= 70) return 'score-high';
    if (score >= 40) return 'score-medium';
    return 'score-low';
  };

  return (
    <div className="content-analyzer">
      {/* Stats Card */}
      <div className="card">
        <h3 className="mb-4">Analiz Istatistikleri</h3>
        <div className="grid grid-4">
          <div className="stat-box">
            <div className="text-small text-muted">Toplam Icerik</div>
            <div style={{ fontSize: '24px', fontWeight: 600 }}>{stats.totalContent || 0}</div>
          </div>
          <div className="stat-box">
            <div className="text-small text-muted">Ort. Kelime</div>
            <div style={{ fontSize: '24px', fontWeight: 600 }}>{stats.avgWordCount || 0}</div>
          </div>
          <div className="stat-box">
            <div className="text-small text-muted">Ort. Puan</div>
            <div style={{ fontSize: '24px', fontWeight: 600 }} className={getScoreClass(stats.avgQualityScore)}>
              {stats.avgQualityScore || 0}
            </div>
          </div>
          <div className="stat-box">
            <div className="text-small text-muted">Domain Sayisi</div>
            <div style={{ fontSize: '24px', fontWeight: 600 }}>{stats.domainsAnalyzed || 0}</div>
          </div>
        </div>
      </div>

      {/* Content List */}
      <div className="card">
        <div className="card-header">
          <h3>Analiz Edilen Icerikler</h3>
          <span className="badge badge-success">{contents.length} icerik</span>
        </div>

        <div className="content-list">
          {contents.map((content) => (
            <div
              key={content.id}
              className={`content-item ${selectedId === content.id ? 'selected' : ''}`}
              onClick={() => handleSelect(content)}
              style={{
                padding: '16px',
                borderBottom: '1px solid #e8eaed',
                cursor: 'pointer',
                backgroundColor: selectedId === content.id ? '#e8f0fe' : 'transparent',
                transition: 'background-color 0.2s',
              }}
            >
              <div className="flex flex-between flex-center mb-2">
                <span className="badge badge-info">#{content.position}</span>
                <span className={`badge ${content.quality_score >= 70 ? 'badge-success' : content.quality_score >= 40 ? 'badge-warning' : 'badge-error'}`}>
                  Puan: {content.quality_score?.toFixed(1)}
                </span>
              </div>

              <h4
                style={{ marginBottom: '4px' }}
                className="truncate"
                title={content.title}
              >
                {content.title || 'Baslik yok'}
              </h4>

              <p className="text-small text-muted truncate" style={{ marginBottom: '8px' }}>
                {content.domain}
              </p>

              <div className="flex gap-4 text-small">
                <span className="text-muted">
                  {content.word_count || 0} kelime
                </span>
                {content.h1 && (
                  <span className="text-muted truncate" style={{ maxWidth: '200px' }}>
                    H1: {content.h1}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .stat-box {
          padding: 16px;
          background-color: #f8f9fa;
          border-radius: 8px;
          text-align: center;
        }
        .content-item:hover {
          background-color: #f8f9fa !important;
        }
        .content-item.selected {
          border-left: 3px solid #1a73e8;
        }
      `}</style>
    </div>
  );
}

export default ContentAnalyzer;
