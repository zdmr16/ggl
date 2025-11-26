import React from 'react';
import { useNavigate } from 'react-router-dom';
import SearchForm from '../components/SearchForm';
import { useSearch } from '../hooks/useSearch';

function HomePage() {
  const navigate = useNavigate();
  const {
    sessions,
    isLoadingSessions,
    startSearch,
    isStartingSearch,
    searchError,
    deleteSession,
    isDeletingSession,
  } = useSearch();

  const handleSearch = async (data) => {
    try {
      const result = await startSearch(data);
      if (result.sessionId) {
        navigate(`/analysis/${result.sessionId}`);
      }
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handleDeleteSession = async (sessionId, e) => {
    e.stopPropagation();
    if (window.confirm('Bu aramayı silmek istediginize emin misiniz?')) {
      await deleteSession(sessionId);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { class: 'badge-info', text: 'Bekliyor' },
      searching: { class: 'badge-warning', text: 'Araniyor' },
      completed: { class: 'badge-success', text: 'Tamamlandi' },
      crawling: { class: 'badge-warning', text: 'Icerik Aliniyor' },
      analyzed: { class: 'badge-success', text: 'Analiz Edildi' },
      failed: { class: 'badge-error', text: 'Basarisiz' },
    };
    const info = statusMap[status] || { class: 'badge-info', text: status };
    return <span className={`badge ${info.class}`}>{info.text}</span>;
  };

  return (
    <div className="home-page">
      <header
        style={{
          backgroundColor: '#1a73e8',
          color: 'white',
          padding: '40px 0',
          marginBottom: '40px',
        }}
      >
        <div className="container">
          <h1 style={{ marginBottom: '8px' }}>Google Arama Analiz Paneli</h1>
          <p style={{ opacity: 0.9 }}>
            Google arama sonuclarini analiz edin, icerik kalitesini degerlendirin
          </p>
        </div>
      </header>

      <main className="container">
        <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '40px' }}>
          {/* Search Form */}
          <div>
            <div className="card">
              <h2 className="mb-4">Yeni Arama</h2>
              {searchError && (
                <div className="alert alert-error mb-4">{searchError.message}</div>
              )}
              <SearchForm onSubmit={handleSearch} isLoading={isStartingSearch} />
            </div>
          </div>

          {/* Recent Searches */}
          <div>
            <div className="card">
              <div className="card-header">
                <h2>Son Aramalar</h2>
                {isLoadingSessions && <div className="spinner" style={{ width: 20, height: 20 }}></div>}
              </div>

              {sessions.length === 0 ? (
                <p className="text-center text-muted" style={{ padding: '40px 0' }}>
                  Henuz arama yapilmamis.
                </p>
              ) : (
                <div className="sessions-list">
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      className="session-item"
                      onClick={() => navigate(`/analysis/${session.id}`)}
                      style={{
                        padding: '16px',
                        borderBottom: '1px solid #e8eaed',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => (e.target.style.backgroundColor = '#f8f9fa')}
                      onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                    >
                      <div className="flex flex-between flex-center mb-2">
                        <h4 style={{ margin: 0 }}>{session.keyword}</h4>
                        {getStatusBadge(session.status)}
                      </div>
                      <div className="flex flex-between flex-center">
                        <span className="text-small text-muted">
                          {formatDate(session.created_at)} | {session.country?.toUpperCase()} |{' '}
                          {session.result_count} sonuc
                        </span>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '4px 12px', fontSize: '12px' }}
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          disabled={isDeletingSession}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <style>{`
        @media (max-width: 768px) {
          .home-page .grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

export default HomePage;
