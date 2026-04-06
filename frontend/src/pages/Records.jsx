import { useState, useEffect } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Filter, Trash2, Calendar, Tag, DollarSign, Pencil } from 'lucide-react';

const Records = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', category: '' });
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [newRecord, setNewRecord] = useState({
    amount: '',
    type: 'EXPENSE',
    category: '',
    note: '',
    date: new Date().toISOString().split('T')[0]
  });

  const fetchRecords = async () => {
    try {
      const res = await api.get('/records', { params: filters });
      setRecords(res.data.data);
    } catch (error) {
      console.error('Failed to fetch records', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [filters]);

  const handleEdit = (record) => {
    setEditMode(true);
    setCurrentId(record._id);
    setNewRecord({
      amount: record.amount,
      type: record.type,
      category: record.category,
      note: record.note || '',
      date: new Date(record.date).toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/records/${currentId}`, newRecord);
      } else {
        await api.post('/records', newRecord);
      }
      setShowModal(false);
      resetForm();
      fetchRecords();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to save record');
    }
  };

  const resetForm = () => {
    setEditMode(false);
    setCurrentId(null);
    setNewRecord({ amount: '', type: 'EXPENSE', category: '', note: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await api.delete(`/records/${id}`);
        fetchRecords();
      } catch (error) {
        alert('Failed to delete record');
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Transactions</h1>
          <p className="text-sm md:text-base text-gray-400 mt-1">Manage and track your financial logs.</p>
        </div>
        
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary-500/20 transition-all active:scale-95"
          >
            <Plus size={20} />
            Add Record
          </button>
        )}
      </header>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center glass p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-2 text-gray-400">
          <Filter size={18} />
          <span className="text-sm font-medium">Filters:</span>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <select
            className="bg-slate-900 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary-500 w-full sm:w-auto"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>

          <input
            placeholder="Category..."
            className="bg-slate-900 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary-500 w-full sm:w-auto"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          />
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-[10px] md:text-xs uppercase tracking-wider">
                <th className="px-4 md:px-6 py-4 font-semibold">Date</th>
                <th className="px-4 md:px-6 py-4 font-semibold">Category</th>
                <th className="px-4 md:px-6 py-4 font-semibold">Type</th>
                <th className="px-4 md:px-6 py-4 font-semibold">Amount</th>
                <th className="px-4 md:px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs md:text-sm">
              {records.map((record) => (
                <tr key={record._id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-4 md:px-6 py-4 text-gray-300">
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-[10px] md:text-xs font-medium border border-white/5">
                      {record.category}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <span className={`text-[10px] md:text-xs font-bold px-2 py-0.5 rounded-md ${
                      record.type === 'INCOME' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {record.type}
                    </span>
                  </td>
                  <td className={`px-4 md:px-6 py-4 font-bold ${record.type === 'INCOME' ? 'text-green-400' : 'text-red-400'}`}>
                    {record.type === 'INCOME' ? '+' : '-'}${record.amount.toLocaleString()}
                  </td>
                  <td className="px-4 md:px-6 py-4 text-right">
                    {user?.role === 'ADMIN' && (
                      <div className="flex justify-end gap-1 md:gap-2">
                        <button 
                          onClick={() => handleEdit(record)}
                          className="p-1.5 md:p-2 text-gray-500 hover:text-primary-400 transition-colors"
                          title="Edit Record"
                        >
                          <Pencil size={16} md={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(record._id)}
                          className="p-1.5 md:p-2 text-gray-500 hover:text-red-400 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 size={16} md={18} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {records.length === 0 && !loading && (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass w-full max-w-lg p-6 md:p-8 rounded-3xl animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <h3 className="text-xl md:text-2xl font-bold text-white mb-6">
              {editMode ? 'Edit Transaction' : 'Create New Record'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 ml-1">Type</label>
                  <select
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none text-sm"
                    value={newRecord.type}
                    onChange={(e) => setNewRecord({ ...newRecord, type: e.target.value })}
                  >
                    <option value="EXPENSE">Expense</option>
                    <option value="INCOME">Income</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 ml-1">Date</label>
                  <input
                    type="date"
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none text-sm"
                    value={newRecord.date}
                    onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="text-xs text-gray-400 ml-1">Category</label>
                <input
                  required
                  placeholder="e.g. Salary, Rent, Food"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none text-sm"
                  value={newRecord.category}
                  onChange={(e) => setNewRecord({ ...newRecord, category: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 ml-1">Amount ($)</label>
                <input
                  required
                  type="number"
                  placeholder="0.00"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none text-sm"
                  value={newRecord.amount}
                  onChange={(e) => setNewRecord({ ...newRecord, amount: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 ml-1">Note (Optional)</label>
                <textarea
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none resize-none text-sm"
                  rows="2"
                  value={newRecord.note}
                  onChange={(e) => setNewRecord({ ...newRecord, note: e.target.value })}
                ></textarea>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="flex-1 bg-white/5 text-gray-400 hover:text-white font-semibold py-3 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 hover:bg-primary-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-primary-500/20 transition-all"
                >
                  {editMode ? 'Update Transaction' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Records;
