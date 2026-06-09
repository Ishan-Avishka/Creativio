export default function GeneratorForm({
  form,
  loading,
  hydrating,
  error,
  message,
  handleChange,
  handleGenerate,
}) {
  return (
    <section className="hero-panel">
      <div className="hero-copy">
        <span className="eyebrow">Creativio</span>
        <h1>Generate brandable names from a few sharp keywords.</h1>
        <p>
          Turn inputs like tech, smart, and AI into a shortlist of names, then save the ones
          you want to revisit.
        </p>
      </div>

      <form className="generator-card" onSubmit={handleGenerate}>
        <label htmlFor="keywords" className="field-label">
          Keywords
        </label>
        <div className="input-row">
          <input
            id="keywords"
            name="keywords"
            value={form.keywords}
            onChange={handleChange}
            placeholder="tech, smart, ai"
            autoComplete="off"
            maxLength={500}
          />
          <button type="submit" disabled={loading || hydrating}>
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </div>
        <p className="field-help">
          Use commas to separate ideas. The server stores every generation batch.
        </p>
        {message ? <div className="status-banner success">{message}</div> : null}
        {error ? <div className="status-banner error">{error}</div> : null}
      </form>
    </section>
  );
}
