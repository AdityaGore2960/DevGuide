import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllDocs, deleteDoc } from '../api';
import './AdminPage.css';

// Admin dashboard listing all docs with Add, Edit, and Delete actions
function AdminPage({ user }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load all docs when an admin visits this page
  useEffect(function () {
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    async function loadDocs() {
      setLoading(true);
      setError('');
      try {
        const data = await getAllDocs();
        setDocs(data);
      } catch (err) {
        setError('Failed to load docs.');
      } finally {
        setLoading(false);
      }
    }

    loadDocs();
  }, [user]);

  // Confirm and delete a doc by its ID
  async function handleDeleteClick(id, title) {
    const confirmed = window.confirm('Delete "' + title + '"?');
    if (!confirmed) {
      return;
    }

    try {
      await deleteDoc(id);
      setDocs(docs.filter(function (doc) { return doc._id !== id; }));
    } catch (err) {
      setError('Failed to delete doc.');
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

  return (
    <div className="card">
      <div className="admin-header">
        <h1>Admin Docs</h1>
        <Link to="/admin/new" className="btn">
          Add New Doc
        </Link>
      </div>

      {loading && <p className="loading-text">Loading docs...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <div className="admin-table-wrap">
          <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Slug</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {docs.map(function (doc) {
              return (
                <tr key={doc._id}>
                  <td>{doc.title}</td>
                  <td>{doc.category}</td>
                  <td>{doc.slug}</td>
                  <td className="admin-actions">
                    <Link to={'/admin/edit/' + doc.slug}>Edit</Link>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={function () { handleDeleteClick(doc._id, doc.title); }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}

export default AdminPage;

