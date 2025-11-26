import React from 'react';

function ContentWriter({ suggestions, keyword, isLoading }) {
  if (isLoading) {
    return (
      <div className="card">
        <div className="loading">
          <div className="spinner"></div>
        </div>
        <p className="text-center text-muted">Oneriler hazirlaniyor...</p>
      </div>
    );
  }

  if (!suggestions) {
    return (
      <div className="card">
        <p className="text-center text-muted">
          Icerik onerileri icin once analiz tamamlanmalidir.
        </p>
      </div>
    );
  }

  return (
    <div className="content-writer">
      {/* Recommended Length */}
      <div className="card">
        <h3 className="mb-4">Onerilen Icerik Uzunlugu</h3>
        <div className="grid grid-3">
          <div style={{ textAlign: 'center' }}>
            <div className="text-small text-muted">Minimum</div>
            <div style={{ fontSize: '24px', fontWeight: 600, color: '#b45309' }}>
              {suggestions.recommendedLength?.min || 1000}
            </div>
            <div className="text-small text-muted">kelime</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="text-small text-muted">Optimal</div>
            <div style={{ fontSize: '24px', fontWeight: 600, color: '#137333' }}>
              {suggestions.recommendedLength?.optimal || 1500}
            </div>
            <div className="text-small text-muted">kelime</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="text-small text-muted">Maksimum</div>
            <div style={{ fontSize: '24px', fontWeight: 600, color: '#b45309' }}>
              {suggestions.recommendedLength?.max || 2500}
            </div>
            <div className="text-small text-muted">kelime</div>
          </div>
        </div>
      </div>

      {/* Keywords */}
      <div className="card">
        <h3 className="mb-4">Kullanilmasi Gereken Anahtar Kelimeler</h3>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          {suggestions.keywordsToInclude?.slice(0, 15).map((kw, index) => (
            <span
              key={index}
              className="badge"
              style={{
                backgroundColor: index < 5 ? '#e6f4ea' : '#f8f9fa',
                color: index < 5 ? '#137333' : '#5f6368',
                padding: '6px 12px',
              }}
            >
              {kw.word} ({kw.count})
            </span>
          ))}
        </div>
      </div>

      {/* Content Outline */}
      <div className="card">
        <h3 className="mb-4">Onerilen Icerik Taslagi</h3>
        <div
          style={{
            backgroundColor: '#f8f9fa',
            padding: '20px',
            borderRadius: '8px',
          }}
        >
          <h4 style={{ color: '#1a73e8', marginBottom: '16px' }}>
            {suggestions.contentOutline?.suggestedTitle || keyword || 'Baslik'}
          </h4>
          {suggestions.contentOutline?.sections?.map((section, index) => (
            <div
              key={index}
              style={{
                marginLeft: section.type === 'h3' ? '24px' : '0',
                marginBottom: '8px',
              }}
            >
              <span className="text-muted">{section.type.toUpperCase()}:</span>{' '}
              <span style={{ fontWeight: section.type === 'h2' ? 500 : 400 }}>
                {section.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Title Suggestions */}
      <div className="card">
        <h3 className="mb-4">Baslik Onerileri</h3>
        <div className="mb-4">
          <strong>Onerilen Uzunluk:</strong>{' '}
          <span className="text-muted">
            {suggestions.titleSuggestions?.recommendedLength || '50-60 karakter'}
          </span>
        </div>

        <div className="mb-4">
          <strong>Sik Kullanilan Kelimeler:</strong>
          <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
            {suggestions.titleSuggestions?.commonWords?.map((word, index) => (
              <span key={index} className="badge badge-info">
                {word}
              </span>
            ))}
          </div>
        </div>

        <div>
          <strong>Ipuclari:</strong>
          <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
            {suggestions.titleSuggestions?.tips?.map((tip, index) => (
              <li key={index} className="text-muted" style={{ marginBottom: '4px' }}>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Structure Suggestions */}
      <div className="card">
        <h3 className="mb-4">Yapi Onerileri</h3>
        <div className="grid grid-2">
          <div>
            <strong>Onerilen Bolumler:</strong>
            <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
              {suggestions.structureSuggestions?.recommendedSections?.map((section, index) => (
                <li key={index} style={{ marginBottom: '4px' }}>
                  {section}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <strong>Genel Ipuclari:</strong>
            <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
              {suggestions.structureSuggestions?.tips?.map((tip, index) => (
                <li key={index} className="text-muted" style={{ marginBottom: '4px' }}>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Competitor Insights */}
      {suggestions.competitorInsights && (
        <div className="card">
          <h3 className="mb-4">Rakip Analizi</h3>
          <div className="grid grid-2">
            <div>
              <strong>En Iyi Rakip:</strong>
              <div className="mt-2 text-small">
                <a
                  href={suggestions.competitorInsights.topCompetitor?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#1a73e8' }}
                >
                  {suggestions.competitorInsights.topCompetitor?.url}
                </a>
                <div className="text-muted mt-2">
                  Kelime: {suggestions.competitorInsights.topCompetitor?.wordCount} |
                  Puan: {suggestions.competitorInsights.topCompetitor?.qualityScore?.toFixed(1)}
                </div>
              </div>
            </div>
            <div>
              <strong>Ortalama Kelime Sayisi:</strong>
              <div className="mt-2" style={{ fontSize: '24px', fontWeight: 600 }}>
                {suggestions.competitorInsights.averageWordCount}
              </div>
            </div>
          </div>

          {suggestions.competitorInsights.commonTopics?.length > 0 && (
            <div className="mt-4">
              <strong>Ortak Konular:</strong>
              <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
                {suggestions.competitorInsights.commonTopics.map((topic, index) => (
                  <span key={index} className="badge badge-info">
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ContentWriter;
