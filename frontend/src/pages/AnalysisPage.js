import React, { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ResultsPanel from '../components/ResultsPanel';
import { useSearchSession } from '../hooks/useSearch';

function AnalysisPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const {
    session,
    resultsFound,
    isLoadingStatus,
    results,
    groupedResults,
    isLoadingResults,
    startCrawl,
    isStartingCrawl,
    crawlError,
    refetchStatus,
  } = useSearchSession(sessionId);

  // Redirect to content page when crawling is done
  useEffect(() => {
    if (session?.status === 'analyzed') {
      navigate(`/content/${sessionId}`);
    }
  }, [session?.status, sessionId, navigate]);

  // Auto refresh while crawling
  useEffect(() => {
    let interval;
    if (session?.status === 'crawling') {
      interval = setInterval(() => {
        refetchStatus();
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [session?.status, refetchStatus]);

  const handleStartCrawl = async () => {
    try {
      await startCrawl();
    } catch (error) {
      console.error('Crawl failed:', error);
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      pending: 'Arama baslatiliyor...',
      searching: 'Google araması yapiliyor...',
      completed: 'Arama tamamlandi. Icerik analizi baslatabilirsiniz.',
      crawling: 'Icerikler aliniyor ve analiz ediliyor...',
      analyzed: 'Analiz tamamlandi! Sonuclara yonlendiriliyorsunuz...',
      failed: 'Arama basarisiz oldu. Lutfen tekrar deneyin.',
    };
    return statusMap[status] || status;
  };

  if (isLoadingStatus && !session) {
    return (
      <div className="analysis-page">
        <div className="container" style={{ paddingTop: '40px' }}>
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="analysis-page">
        <div className="container" style={{ paddingTop: '40px' }}>
          <div className="card text-center">
            <h2>Oturum bulunamadi</h2>
            <p className="text-muted mb-4">Bu arama oturumu mevcut degil veya silinmis.</p>
            <Link to="/" className="btn btn-primary">
              Ana Sayfaya Don
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="analysis-page">
      {/* Header */}
      <header
        style={{
          backgroundColor: '#1a73e8',
          color: 'white',
          padding: '20px 0',
          marginBottom: '30px',
        }}
      >
        <div className="container">
          <div className="flex flex-between flex-center">
            <div>
              <Link
                to="/"
                style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: '14px' }}
              >
                ← Ana Sayfa
              </Link>
              <h1 style={{ marginTop: '8px', marginBottom: '4px' }}>"{session.keyword}"</h1>
              <p style={{ opacity: 0.9, margin: 0 }}>
                {session.country?.toUpperCase()} | {session.result_count} sonuc | {resultsFound} bulunan
              </p>
            </div>
            {session.status === 'analyzed' && (
              <Link to={`/content/${sessionId}`} className="btn" style={{ backgroundColor: 'white', color: '#1a73e8' }}>
                Icerik Analizine Git →
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        {/* Status Card */}
        <div className="card mb-4">
          <div className="flex flex-between flex-center">
            <div>
              <h3 className="mb-2">Durum</h3>
              <p className="text-muted" style={{ margin: 0 }}>
                {getStatusText(session.status)}
              </p>
            </div>
            <div>
              {session.status === 'searching' || session.status === 'crawling' ? (
                <div className="flex flex-center gap-2">
                  <div className="spinner" style={{ width: 24, height: 24 }}></div>
                  <span>Isleniyor...</span>
                </div>
              ) : (
                <span
                  className={`badge ${
                    session.status === 'completed' || session.status === 'analyzed'
                      ? 'badge-success'
                      : session.status === 'failed'
                      ? 'badge-error'
                      : 'badge-info'
                  }`}
                  style={{ fontSize: '14px', padding: '8px 16px' }}
                >
                  {session.status === 'completed'
                    ? 'Hazir'
                    : session.status === 'analyzed'
                    ? 'Analiz Tamamlandi'
                    : session.status === 'failed'
                    ? 'Basarisiz'
                    : session.status}
                </span>
              )}
            </div>
          </div>

          {/* Progress for crawling */}
          {session.status === 'crawling' && (
            <div className="mt-4">
              <div className="progress">
                <div className="progress-bar" style={{ width: '60%' }}></div>
              </div>
              <p className="text-small text-muted mt-2">
                Icerikler taraniyor ve analiz ediliyor...
              </p>
            </div>
          )}
        </div>

        {/* Error */}
        {crawlError && (
          <div className="alert alert-error mb-4">{crawlError.message}</div>
        )}

        {/* Results */}
        {session.status === 'completed' && (
          <ResultsPanel
            results={results}
            groupedResults={groupedResults}
            session={session}
            onStartCrawl={handleStartCrawl}
            isStartingCrawl={isStartingCrawl}
          />
        )}

        {/* Loading Results */}
        {isLoadingResults && session.status === 'completed' && (
          <div className="card">
            <div className="loading">
              <div className="spinner"></div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AnalysisPage;
