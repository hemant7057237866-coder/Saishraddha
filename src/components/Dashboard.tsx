import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { RentalRecord, SiteExpenseRecord } from '../types';
import { TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';

interface DashboardProps {
  rentals: RentalRecord[];
  expenses: SiteExpenseRecord[];
}

export default function Dashboard({ rentals, expenses }: DashboardProps) {
  const totalRentalSpend = rentals.reduce((sum, r) => sum + r.total, 0);
  const totalSiteSpend = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalOverallSpend = totalRentalSpend + totalSiteSpend;

  // Rental by Machine
  const rentalByMachine = rentals.reduce((acc: any, curr) => {
    acc[curr.equipment] = (acc[curr.equipment] || 0) + curr.total;
    return acc;
  }, {});

  const rentalChartData = Object.entries(rentalByMachine).map(([name, value]) => ({ name, value }));

  // Site by Category
  const siteByCategory = expenses.reduce((acc: any, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const siteChartData = Object.entries(siteByCategory).map(([name, value]) => ({ name, value }));

  // Overall Distribution
  const distributionData = [
    { name: 'Rentals', value: totalRentalSpend },
    { name: 'Site Expenses', value: totalSiteSpend },
  ];

  const COLORS = ['#FF6B35', '#0F172A', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-8">
      {/* Financial Summary Header */}
      <div className="bg-navy rounded-3xl p-6 lg:p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="relative z-10">
          <p className="text-slate-400 font-medium uppercase tracking-widest text-xs lg:text-sm mb-2">Overall Project Expenses</p>
          <h1 className="text-3xl lg:text-5xl font-bold mb-6">{formatCurrency(totalOverallSpend)}</h1>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-brand/20 rounded-lg text-brand">
                  <Truck size={20} />
                </div>
                <span className="text-slate-300 text-sm">Rental Spend</span>
              </div>
              <p className="text-xl lg:text-2xl font-bold">{formatCurrency(totalRentalSpend)}</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                  <Wallet size={20} />
                </div>
                <span className="text-slate-300 text-sm">Site Expenses</span>
              </div>
              <p className="text-xl lg:text-2xl font-bold">{formatCurrency(totalSiteSpend)}</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 backdrop-blur-sm sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                  <Activity size={20} />
                </div>
                <span className="text-slate-300 text-sm">Active Records</span>
              </div>
              <p className="text-xl lg:text-2xl font-bold">{rentals.length + expenses.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Rental Analytics */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-brand" />
            Rental Spending by Machine
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rentalChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#FF6B35" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Site Analytics */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <TrendingDown size={20} className="text-blue-500" />
            Site Spending by Category
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={siteChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Distribution Charts */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 lg:col-span-1">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Budget Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Machine Usage & Rates */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 lg:col-span-2 overflow-hidden">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Machine Usage & Rates</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="pb-4 font-semibold">Equipment</th>
                  <th className="pb-4 font-semibold">Total Units</th>
                  <th className="pb-4 font-semibold">Avg Rate</th>
                  <th className="pb-4 font-semibold">Total Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {Object.entries(rentalByMachine).map(([name, total]: [string, any]) => {
                  const machineRentals = rentals.filter(r => r.equipment === name);
                  const totalUnits = machineRentals.reduce((sum, r) => sum + r.units, 0);
                  const avgRate = total / totalUnits || 0;
                  return (
                    <tr key={name} className="group hover:bg-slate-50 transition-colors">
                      <td className="py-4 font-medium text-slate-900">{name}</td>
                      <td className="py-4 text-slate-600">{totalUnits.toFixed(1)}</td>
                      <td className="py-4 text-slate-600">{formatCurrency(avgRate)}</td>
                      <td className="py-4 font-bold text-brand">{formatCurrency(total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper icons for the dashboard
function Truck({ size, className }: { size: number, className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-5l-4-4h-3v10a1 1 0 0 0 1 1Z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>;
}

function Wallet({ size, className }: { size: number, className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>;
}
