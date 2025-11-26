import React from 'react';
import { useForm } from 'react-hook-form';

const COUNTRIES = [
  { code: 'tr', name: 'Turkiye' },
  { code: 'us', name: 'ABD' },
  { code: 'gb', name: 'Ingiltere' },
  { code: 'de', name: 'Almanya' },
  { code: 'fr', name: 'Fransa' },
];

const RESULT_COUNTS = [10, 20, 50, 100];

function SearchForm({ onSubmit, isLoading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      keyword: '',
      country: 'tr',
      resultCount: 10,
      includeAds: false,
    },
  });

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      resultCount: parseInt(data.resultCount, 10),
    });
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="search-form">
      <div className="form-group">
        <label className="form-label" htmlFor="keyword">
          Anahtar Kelime
        </label>
        <input
          id="keyword"
          type="text"
          className="form-input"
          placeholder="Ornek: SEO araclari"
          {...register('keyword', {
            required: 'Anahtar kelime zorunludur',
            minLength: {
              value: 2,
              message: 'En az 2 karakter giriniz',
            },
          })}
        />
        {errors.keyword && (
          <span className="text-small" style={{ color: '#c5221f' }}>
            {errors.keyword.message}
          </span>
        )}
      </div>

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="country">
            Ulke
          </label>
          <select
            id="country"
            className="form-select"
            {...register('country')}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="resultCount">
            Sonuc Sayisi
          </label>
          <select
            id="resultCount"
            className="form-select"
            {...register('resultCount')}
          >
            {RESULT_COUNTS.map((count) => (
              <option key={count} value={count}>
                {count} sonuc
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-checkbox">
          <input type="checkbox" {...register('includeAds')} />
          <span>Reklamlari dahil et</span>
        </label>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={isLoading}
        style={{ width: '100%', marginTop: '8px' }}
      >
        {isLoading ? 'Araniyor...' : 'Aramaya Basla'}
      </button>
    </form>
  );
}

export default SearchForm;
