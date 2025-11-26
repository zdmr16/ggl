import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ContentAnalyzer from '../components/ContentAnalyzer';
import ContentWriter from '../components/ContentWriter';
import { useContent, useContentSuggestions } from '../hooks/useContent';

function ContentPage() {
  const { sessionId } = useParams();
  const [activeTab, setActiveTab] = useState('analysis');
  const [includeDuplicates, setIncludeDuplicates] = useState(false);

  const {
    contents,
    stats,
    session,
    isLoadingContent,
    crawlStatus,
    crawlStats,
    refetchContent,
  } = useContent(sessionId, { includeDuplicates });

  const {
    generateSuggestions,
    suggestions,
    isGenerating,
    error: suggestionsError,
  } = useContentSuggestions();

  // Load suggestions when switching to writer tab
  useEffect(() => {
    if (activeTab === 'writer' && !suggestions && !isGenerating && session?.keyword) {
      generateSuggestions({
        sessionId,
        keyword: session.keyword,
      });
    }
  }, [activeTab, suggestions, isGenerating, sessionId, session?.keyword, generateSuggestions]);

  const handleSelectContent = (content) => {
    console.log('Selected content:', content);
  };

  if (isLoadingContent && !session) {
    return (
      <div className="content-page">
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
      <div className="content-page">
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
    <div className="content-page">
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
                to={`/analysis/${sessionId}`}
                style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: '14px' }}
              >
                ← Arama Sonuclari
              </Link>
              <h1 style={{ marginTop: '8px', marginBottom: '4px' }}>
                Icerik Analizi: "{session.keyword}"
              </h1>
              <p style={{ opacity: 0.9, margin: 0 }}>
                {stats.totalContent || 0} icerik analiz edildi | Ort. {stats.avgWordCount || 0} kelime
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Crawl Status */}
        {crawlStatus === 'crawling' && (
          <div className="alert alert-info mb-4">
            <div className="flex flex-center gap-2">
              <div className="spinner" style={{ width: 20, height: 20 }}></div>
              <span>
                Icerikler aliniyor... ({crawlStats?.completed || 0}/{crawlStats?.total || 0})
              </span>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="card mb-4">
          <div className="flex gap-4">
            <button
              className={`btn ${activeTab === 'analysis' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('analysis')}
            >
              Icerik Analizi
            </button>
            <button
              className={`btn ${activeTab === 'writer' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('writer')}
            >
              Icerik Yazim Onerileri
            </button>
          </div>

          {activeTab === 'analysis' && (
            <div className="mt-4">
              <label className="form-checkbox">
                <input
                  type="checkbox"
                  checked={includeDuplicates}
                  onChange={(e) => setIncludeDuplicates(e.target.checked)}
                />
                <span>Tekrar edenleri goster</span>
              </label>
            </div>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'analysis' ? (
          <ContentAnalyzer
            contents={contents}
            stats={stats}
            onSelectContent={handleSelectContent}
          />
        ) : (
          <>
            {suggestionsError && (
              <div className="alert alert-error mb-4">{suggestionsError.message}</div>
            )}
            <ContentWriter
              suggestions={suggestions}
              keyword={session.keyword}
              isLoading={isGenerating}
            />
          </>
        )}

        {/* Refresh Button */}
        <div className="text-center mt-4">
          <button
            className="btn btn-secondary"
            onClick={() => refetchContent()}
            disabled={isLoadingContent}
          >
            {isLoadingContent ? 'Yukleniyor...' : 'Verileri Yenile'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default ContentPage;
