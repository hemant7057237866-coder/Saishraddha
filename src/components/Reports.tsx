import React, { useState } from 'react';
import { RentalRecord, SiteExpenseRecord } from '../types';
import { Download, Filter, Calendar, Search, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ReportsProps {
  rentals: RentalRecord[];
  expenses: SiteExpenseRecord[];
}

export default function Reports({ rentals, expenses }: ReportsProps) {
  const [monthFilter, setMonthFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredRentals = rentals.filter(r => {
    const matchesMonth = monthFilter ? r.date.startsWith(monthFilter) : true;
    return matchesMonth;
  });

  const filteredExpenses = expenses.filter(e => {
    const matchesMonth = monthFilter ? e.date.startsWith(monthFilter) : true;
    return matchesMonth;
  });

  const exportToExcel = (type: 'rentals' | 'expenses' | 'combined') => {
    let data: any[] = [];
    let fileName = '';

    if (type === 'rentals') {
      data = filteredRentals.map(r => ({
        Date: r.date,
        Equipment: r.equipment,
        Mode: r.mode,
        Units: r.units,
        Rate: r.rate,
        Total: r.total,
        Notes: r.notes
      }));
      fileName = `Rentals_Report_${monthFilter || 'All'}.xlsx`;
    } else if (type === 'expenses') {
      data = filteredExpenses.map(e => ({
        Date: e.date,
        Category: e.category,
        Description: e.description,
        Amount: e.amount
      }));
      fileName = `Site_Expenses_Report_${monthFilter || 'All'}.xlsx`;
    } else {
      // Combined
      const combined = [
        ...filteredRentals.map(r => ({
          Date: r.date,
          Type: 'Rental',
          Category: r.equipment,
          Description: `${r.units} ${r.mode} @ ${r.rate}`,
          Amount: r.total
        })),
        ...filteredExpenses.map(e => ({
          Date: e.date,
          Type: 'Site Expense',
          Category: e.category,
          Description: e.description,
          Amount: e.amount
        }))
      ].sort((a, b) => new Date(b.Date).getTime() - new Date(a.Date).getTime());
      
      data = combined;
      fileName = `Combined_Project_Report_${monthFilter || 'All'}.xlsx`;
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="space-y-8">
      {/* Filters Card */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-brand/10 rounded-lg text-brand">
            <Filter size={20} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Report Filters</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Filter by Month</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="month" 
                value={monthFilter}
                onChange={e => setMonthFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none"
              />
            </div>
          </div>
          <div className="flex items-end">
            <button 
              onClick={() => setMonthFilter('')}
              className="text-sm font-medium text-brand hover:text-brand-dark transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { 
            title: 'Rental Ledger', 
            desc: 'Detailed machinery rental records', 
            icon: FileSpreadsheet, 
            color: 'brand',
            count: filteredRentals.length,
            action: () => exportToExcel('rentals')
          },
          { 
            title: 'Site Expenses', 
            desc: 'Operational and site costs', 
            icon: FileSpreadsheet, 
            color: 'blue',
            count: filteredExpenses.length,
            action: () => exportToExcel('expenses')
          },
          { 
            title: 'Combined Report', 
            desc: 'Unified financial statement', 
            icon: Download, 
            color: 'navy',
            count: filteredRentals.length + filteredExpenses.length,
            action: () => exportToExcel('combined')
          }
        ].map((option, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 group hover:border-brand/50 transition-all">
            <div className={`w-12 h-12 rounded-2xl bg-${option.color === 'brand' ? 'brand' : option.color + '-500'}/10 flex items-center justify-center text-${option.color === 'brand' ? 'brand' : option.color + '-500'} mb-4`}>
              <option.icon size={24} />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-1">{option.title}</h4>
            <p className="text-slate-500 text-sm mb-4">{option.desc}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {option.count} Records
              </span>
              <button 
                onClick={option.action}
                className={`px-4 py-2 rounded-xl text-sm font-bold bg-${option.color === 'brand' ? 'brand' : 'navy'} text-white hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-${option.color === 'brand' ? 'brand' : 'navy'}/20`}
              >
                Export Excel
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">Report Preview</h3>
          <p className="text-sm text-slate-500">Showing filtered data ready for export</p>
        </div>
        <div className="p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Search size={32} />
            </div>
            <p className="text-slate-600 font-medium">
              {monthFilter ? `Showing records for ${new Date(monthFilter).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}` : 'Showing all available records'}
            </p>
            <p className="text-slate-400 text-sm">
              Use the export buttons above to download the detailed Excel files for your records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
