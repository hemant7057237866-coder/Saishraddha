import React, { useState } from 'react';
import { RentalRecord, EquipmentType, RentalMode } from '../types';
import { Plus, Edit2, Trash2, Search, Filter, Calendar, Info } from 'lucide-react';
import { motion } from 'motion/react';
import DeleteModal from './DeleteModal';

interface RentalManagementProps {
  rentals: RentalRecord[];
  onAdd: (data: Omit<RentalRecord, 'id' | 'total'>) => void;
  onUpdate: (id: number, data: Omit<RentalRecord, 'id' | 'total'>) => void;
  onDelete: (id: number) => void;
}

const EQUIPMENT_TYPES: EquipmentType[] = ['Tipper 1', 'Tipper 2', 'Excavator', 'Tractor', 'Dozer', 'Vibrator Roller'];
const MODES: RentalMode[] = ['Month', 'Day', 'Hour'];

export default function RentalManagement({ rentals, onAdd, onUpdate, onDelete }: RentalManagementProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    equipment: EQUIPMENT_TYPES[0],
    mode: MODES[0],
    units: '' as any,
    rate: '' as any,
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      units: parseFloat(formData.units),
      rate: parseFloat(formData.rate)
    };

    if (editingId) {
      onUpdate(editingId, data);
    } else {
      onAdd(data);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      equipment: EQUIPMENT_TYPES[0],
      mode: MODES[0],
      units: '',
      rate: '',
      date: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEdit = (record: RentalRecord) => {
    setFormData({
      equipment: record.equipment,
      mode: record.mode,
      units: record.units.toString(),
      rate: record.rate.toString(),
      date: record.date,
      notes: record.notes
    });
    setEditingId(record.id);
    setIsFormOpen(true);
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);

  const stats = {
    totalSpend: rentals.reduce((sum, r) => sum + r.total, 0),
    activeMachines: new Set(rentals.map(r => r.equipment)).size,
    totalUnits: rentals.reduce((sum, r) => sum + r.units, 0),
    avgRate: rentals.reduce((sum, r) => sum + r.rate, 0) / (rentals.length || 1)
  };

  return (
    <div className="space-y-6">
      {/* Mini Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Rental Spend', value: formatCurrency(stats.totalSpend), color: 'brand' },
          { label: 'Active Machines', value: stats.activeMachines, color: 'blue' },
          { label: 'Total Units Logged', value: stats.totalUnits.toFixed(1), color: 'emerald' },
          { label: 'Avg. Rental Rate', value: formatCurrency(stats.avgRate), color: 'amber' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <p className="text-slate-500 text-sm font-medium mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold text-${stat.color === 'brand' ? 'brand' : stat.color + '-600'}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search rentals..." 
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
          />
        </div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-brand text-white px-6 py-2.5 rounded-xl font-bold hover:bg-brand-dark shadow-lg shadow-brand/20 transition-all active:scale-95"
        >
          <Plus size={20} />
          Add New Rental
        </button>
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-navy/40 backdrop-blur-sm"
            onClick={resetForm}
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-xl font-bold text-slate-900">
                {editingId ? 'Edit Rental Record' : 'New Rental Entry'}
              </h3>
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 lg:p-8 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Equipment</label>
                  <select 
                    value={formData.equipment}
                    onChange={e => setFormData({...formData, equipment: e.target.value as EquipmentType})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none"
                  >
                    {EQUIPMENT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Mode</label>
                  <select 
                    value={formData.mode}
                    onChange={e => setFormData({...formData, mode: e.target.value as RentalMode})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none"
                  >
                    {MODES.map(mode => <option key={mode} value={mode}>{mode}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Units</label>
                  <input 
                    type="number"
                    step="0.1"
                    required
                    placeholder="Enter units..."
                    value={formData.units}
                    onChange={e => setFormData({...formData, units: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Rate (₹)</label>
                  <input 
                    type="number"
                    required
                    placeholder="Enter rate..."
                    value={formData.rate}
                    onChange={e => setFormData({...formData, rate: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Notes</label>
                  <input 
                    type="text"
                    placeholder="Optional notes..."
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-500">
                  <Info size={18} />
                  <span className="text-sm">Auto-calculated Total:</span>
                </div>
                <span className="text-xl font-bold text-brand">
                  {formatCurrency((parseFloat(formData.units) || 0) * (parseFloat(formData.rate) || 0))}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button 
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-xl font-bold bg-brand text-white hover:bg-brand-dark shadow-lg shadow-brand/20 transition-all active:scale-95 order-1 sm:order-2"
                >
                  {editingId ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Ledger Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="px-6 py-4 font-bold">Date</th>
                <th className="px-6 py-4 font-bold">Equipment</th>
                <th className="px-6 py-4 font-bold">Mode</th>
                <th className="px-6 py-4 font-bold">Units</th>
                <th className="px-6 py-4 font-bold">Rate</th>
                <th className="px-6 py-4 font-bold">Total</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rentals.map((record) => (
                <tr key={record.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar size={14} className="text-slate-400" />
                      {new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{record.equipment}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                      {record.mode}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{record.units}</td>
                  <td className="px-6 py-4 text-slate-600">{formatCurrency(record.rate)}</td>
                  <td className="px-6 py-4 font-bold text-brand">{formatCurrency(record.total)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(record)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => setDeleteId(record.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="lg:hidden divide-y divide-slate-100">
          {rentals.map((record) => (
            <div key={record.id} className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">
                    {new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                  <h4 className="font-bold text-slate-900">{record.equipment}</h4>
                </div>
                <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-600 uppercase">
                  {record.mode}
                </span>
              </div>
              <div className="flex justify-between items-end">
                <div className="text-sm text-slate-500">
                  <p>{record.units} units @ {formatCurrency(record.rate)}</p>
                  <p className="text-brand font-bold text-lg mt-1">{formatCurrency(record.total)}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEdit(record)}
                    className="p-2.5 text-blue-600 bg-blue-50 rounded-xl"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => setDeleteId(record.id)}
                    className="p-2.5 text-red-600 bg-red-50 rounded-xl"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {rentals.length === 0 && (
          <div className="px-6 py-12 text-center text-slate-400">
            No rental records found. Click "Add New Rental" to get started.
          </div>
        )}
      </div>

      <DeleteModal 
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && onDelete(deleteId)}
      />
    </div>
  );
}

function X({ size, className }: { size: number, className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
}
