import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminDocs, deleteDoc } from '../api';
import './AdminPage.css';

// Admin dashboard listing all docs (paginated) with Add, Edit, and Delete actions
function AdminPage({ user }) {
  const [docs, setDocs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load paginated docs when an admin visits or changes page
  useEffect(function () {
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    async function loadDocs() {
      setLoading(true);
      setError('');
      try {
        const data = await getAdminDocs(page, 10);
        setDocs(data.docs || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError('Failed to load docs.');
      } finally {
        setLoading(false);
      }
    }

    loadDocs();
  }, [user, page]);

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
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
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
                      <td>{doc.status || 'published'}</td>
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

          {totalPages > 1 && (
            <div className="admin-pagination">
              <button type="button" className="btn" disabled={page <= 1} onClick={function () { setPage(page - 1); }}>
                Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button type="button" className="btn" disabled={page >= totalPages} onClick={function () { setPage(page + 1); }}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AdminPage;
