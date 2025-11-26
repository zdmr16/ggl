import React from 'react';

function ResultsPanel({ results, groupedResults, session, onStartCrawl, isStartingCrawl }) {
  if (!results || results.length === 0) {
    return (
      <div className="card">
        <p className="text-center text-muted">Henuz sonuc bulunamadi.</p>
      </div>
    );
  }

  const domains = Object.keys(groupedResults || {});

  return (
    <div className="results-panel">
      <div className="card">
        <div className="card-header">
          <h3>Arama Sonuclari</h3>
          <span className="badge badge-info">{results.length} sonuc</span>
        </div>

        <div className="flex flex-between flex-center mb-4">
          <p className="text-muted text-small">
            "{session?.keyword}" icin sonuclar - {domains.length} farkli domain
          </p>
          <button
            className="btn btn-primary"
            onClick={onStartCrawl}
            disabled={isStartingCrawl || session?.status === 'crawling'}
          >
            {isStartingCrawl || session?.status === 'crawling'
              ? 'Icerikler Aliniyor...'
              : 'Icerikleri Analiz Et'}
          </button>
        </div>

        <div className="table-container" style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>#</th>
                <th>Baslik</th>
                <th style={{ width: '150px' }}>Domain</th>
                <th style={{ width: '80px' }}>Tip</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.id}>
                  <td className="text-muted">{result.position}</td>
                  <td>
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate"
                      style={{
                        display: 'block',
                        maxWidth: '400px',
                        color: '#1a73e8',
                        textDecoration: 'none',
                      }}
                      title={result.title || result.url}
                    >
                      {result.title || result.url}
                    </a>
                    <span className="text-small text-muted truncate" style={{ display: 'block', maxWidth: '400px' }}>
                      {result.url}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-info">{result.domain}</span>
                  </td>
                  <td>
                    {result.is_ad ? (
                      <span className="badge badge-warning">Reklam</span>
                    ) : (
                      <span className="badge badge-success">Organik</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Domain Summary */}
      <div className="card">
        <h3 className="mb-4">Domain Dagilimi</h3>
        <div className="grid grid-3">
          {domains.slice(0, 9).map((domain) => (
            <div
              key={domain}
              style={{
                padding: '12px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
              }}
            >
              <div className="text-small text-muted">Domain</div>
              <div className="truncate" style={{ fontWeight: 500 }}>{domain}</div>
              <div className="text-small text-muted mt-2">
                {groupedResults[domain].length} sayfa
              </div>
            </div>
          ))}
        </div>
        {domains.length > 9 && (
          <p className="text-center text-muted mt-4">
            +{domains.length - 9} daha fazla domain
          </p>
        )}
      </div>
    </div>
  );
}

export default ResultsPanel;
