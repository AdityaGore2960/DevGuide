import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAdminDocBySlug, createDoc, updateDoc } from '../api';
import './DocFormPage.css';

const EMPTY_EXAMPLES = [
  { title: '', code: '', output: '' },
  { title: '', code: '', output: '' },
  { title: '', code: '', output: '' },
];

// Admin form used to create a new doc or edit an existing doc
function DocFormPage({ user }) {
  const { slug } = useParams();
  const isEdit = Boolean(slug);

  const [docId, setDocId] = useState('');
  const [title, setTitle] = useState('');
  const [docSlug, setDocSlug] = useState('');
  const [category, setCategory] = useState('javascript');
  const [difficulty, setDifficulty] = useState('beginner');
  const [group, setGroup] = useState('');
  const [order, setOrder] = useState(0);
  const [status, setStatus] = useState('published');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [syntax, setSyntax] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [relatedText, setRelatedText] = useState('');
  const [mistakesText, setMistakesText] = useState('');
  const [keyPointsText, setKeyPointsText] = useState('');
  const [examples, setExamples] = useState(EMPTY_EXAMPLES);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load existing doc fields when editing
  useEffect(function () {
    if (!isEdit || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    async function loadDoc() {
      setLoading(true);
      setError('');
      try {
        const data = await getAdminDocBySlug(slug);
        setDocId(data._id);
        setTitle(data.title || '');
        setDocSlug(data.slug || '');
        setCategory(data.category || 'javascript');
        setDifficulty(data.difficulty || 'beginner');
        setGroup(data.group || '');
        setOrder(data.order || 0);
        setStatus(data.status || 'published');
        setSummary(data.summary || '');
        setContent(data.content || '');
        setSyntax(data.syntax || '');
        setTagsText((data.tags || []).join(', '));
        setRelatedText((data.relatedTopics || []).join(', '));
        setMistakesText((data.commonMistakes || []).join('\n'));
        setKeyPointsText((data.keyPoints || []).join('\n'));

        const rows = [];
        for (let i = 0; i < 3; i++) {
          const item = (data.examples || [])[i];
          rows.push(item ? { title: item.title || '', code: item.code || '', output: item.output || '' } : { title: '', code: '', output: '' });
        }
        setExamples(rows);
      } catch (err) {
        setError('Failed to load doc.');
      } finally {
        setLoading(false);
      }
    }

    loadDoc();
  }, [isEdit, slug, user]);

  // Update a single field in one of the 3 example rows
  function handleExampleChange(index, field, value) {
    const updated = examples.map(function (row, i) {
      if (i === index) {
        return { ...row, [field]: value };
      }
      return row;
    });
    setExamples(updated);
  }

  // Save the doc (create or update) and show a status message
  async function handleFormSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const cleanExamples = examples.filter(function (row) {
      return row.title.trim() || row.code.trim() || row.output.trim();
    });

    const payload = {
      title: title,
      slug: docSlug,
      category: category,
      difficulty: difficulty,
      group: group,
      order: Number(order) || 0,
      status: status,
      summary: summary,
      content: content,
      syntax: syntax,
      tags: tagsText.split(',').map(function (s) { return s.trim(); }).filter(Boolean),
      relatedTopics: relatedText.split(',').map(function (s) { return s.trim(); }).filter(Boolean),
      commonMistakes: mistakesText.split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
      keyPoints: keyPointsText.split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
      examples: cleanExamples,
    };

    try {
      if (isEdit) {
        await updateDoc(docId, payload);
        setSuccess('Doc updated successfully.');
      } else {
        await createDoc(payload);
        setSuccess('Doc created successfully.');
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to save doc.');
      }
    } finally {
      setSaving(false);
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="card">
        <h1>Access denied</h1>
        <p style={{ marginTop: '8px' }}>You must be an admin to view this page.</p>
      </div>
    );
  }

  if (loading) {
    return <p className="loading-text">Loading doc...</p>;
  }

  return (
    <div className="card">
      <h1>{isEdit ? 'Edit Doc' : 'Add New Doc'}</h1>
      <p style={{ marginTop: '8px' }}>
        <Link to="/admin">Back to Admin</Link>
      </p>

      <form onSubmit={handleFormSubmit}>
        <div className="form-group">
          <label className="form-label">Title</label>
          <input className="form-input" value={title} onChange={function (e) { setTitle(e.target.value); }} required />
        </div>

        <div className="form-group">
          <label className="form-label">Slug (lowercase, numbers, hyphens)</label>
          <input className="form-input" value={docSlug} onChange={function (e) { setDocSlug(e.target.value); }} required />
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-input" value={category} onChange={function (e) { setCategory(e.target.value); }}>
            <option value="html">html</option>
            <option value="css">css</option>
            <option value="javascript">javascript</option>
            <option value="react">react</option>
            <option value="nodejs">nodejs</option>
            <option value="mongodb">mongodb</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Difficulty</label>
          <select className="form-input" value={difficulty} onChange={function (e) { setDifficulty(e.target.value); }}>
            <option value="beginner">beginner</option>
            <option value="intermediate">intermediate</option>
            <option value="advanced">advanced</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Group (section inside category)</label>
          <input className="form-input" value={group} onChange={function (e) { setGroup(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Order (position in group)</label>
          <input type="number" className="form-input" value={order} onChange={function (e) { setOrder(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-input" value={status} onChange={function (e) { setStatus(e.target.value); }}>
            <option value="published">published</option>
            <option value="draft">draft</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Summary</label>
          <input className="form-input" value={summary} onChange={function (e) { setSummary(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Content (Explanation)</label>
          <textarea className="doc-form-textarea" value={content} onChange={function (e) { setContent(e.target.value); }} required />
        </div>

        <div className="form-group">
          <label className="form-label">Syntax</label>
          <textarea className="doc-form-textarea" value={syntax} onChange={function (e) { setSyntax(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Tags (comma-separated)</label>
          <input className="form-input" value={tagsText} onChange={function (e) { setTagsText(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Related Topics (comma-separated slugs)</label>
          <input className="form-input" value={relatedText} onChange={function (e) { setRelatedText(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Common Mistakes (one per line)</label>
          <textarea className="doc-form-textarea" value={mistakesText} onChange={function (e) { setMistakesText(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Key Points (one per line)</label>
          <textarea className="doc-form-textarea" value={keyPointsText} onChange={function (e) { setKeyPointsText(e.target.value); }} />
        </div>

        <div className="form-group">
          <label className="form-label">Examples (up to 3)</label>
          {examples.map(function (row, index) {
            return (
              <div key={index} className="example-row-box">
                <div className="form-group" style={{ marginTop: 0 }}>
                  <label className="form-label">Example {index + 1} Title</label>
                  <input className="form-input" value={row.title} onChange={function (e) { handleExampleChange(index, 'title', e.target.value); }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Code</label>
                  <textarea className="doc-form-textarea" value={row.code} onChange={function (e) { handleExampleChange(index, 'code', e.target.value); }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Output</label>
                  <input className="form-input" value={row.output} onChange={function (e) { handleExampleChange(index, 'output', e.target.value); }} />
                </div>
              </div>
            );
          })}
        </div>

        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}

        <button type="submit" className="btn" disabled={saving} style={{ marginTop: '16px' }}>
          {saving ? 'Saving...' : 'Save Doc'}
        </button>
      </form>
    </div>
  );
}

export default DocFormPage;

