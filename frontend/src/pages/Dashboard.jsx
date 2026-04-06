import { useState, useEffect } from 'react';
import api from '../api/api';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, PieChart as PieIcon } from 'lucide-react';

const COLORS = ['#0ea5e9', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6'];

const Dashboard = () => {
  const [stats, setStats] = useState({ income: 0, expense: 0, balance: 0 });
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyCategoryData, setMonthlyCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [distMode, setDistMode] = useState('total');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/dashboard');
        const { income, expense, balance, categoryWise, monthlyCategoryWise, monthlySummary, recentActivity } = res.data.data;

        setStats({ income, expense, balance });
        setCategoryData(categoryWise);
        setMonthlyCategoryData(monthlyCategoryWise);
        setMonthlyData(monthlySummary);
        setRecentActivity(recentActivity);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);


  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const date = new Date(label + '-01');
      const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      return (
        <div className="glass p-4 rounded-xl border border-white/10 shadow-2xl backdrop-blur-md">
          <p className="text-sm font-bold text-white mb-2">{monthName}</p>
          <div className="space-y-1">
            {payload.map((entry, index) => (
              <div key={index} className="flex items-center justify-between gap-8">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></div>
                  <span className="text-xs text-gray-400 capitalize">{entry.name}</span>
                </div>
                <span className="text-xs font-bold text-white">${entry.value.toLocaleString()}</span>
              </div>
            ))}
            <div className="pt-2 mt-2 border-t border-white/5 flex justify-between items-center text-xs">
              <span className="text-gray-500">Net Savings</span>
              <span className={`font-bold ${payload[0].value - payload[1].value >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${(payload[0].value - payload[1].value).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const activeData = distMode === 'monthly' ? monthlyCategoryData : categoryData;
      const total = activeData
        .filter((c) => c.type === 'EXPENSE')
        .reduce((sum, item) => sum + item.total, 0);
      const percentage = total > 0 ? ((data.total / total) * 100).toFixed(1) : 0;

      return (
        <div className="glass p-4 rounded-xl border border-white/10 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: payload[0].fill.includes('url')
                  ? payload[0].color
                  : payload[0].fill,
              }}
            ></div>
            <p className="text-sm font-bold text-white capitalize">
              {data.category}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center gap-4">
              <span className="text-xs text-gray-400">Amount</span>
              <span className="text-xs font-bold text-white">
                ${data.total.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center gap-4">
              <span className="text-xs text-gray-400">Share</span>
              <span className="text-xs font-bold text-primary-400">
                {percentage}%
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };


  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
    </div>
  );

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500 pb-10">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Overview</h1>
        <p className="text-sm md:text-base text-gray-400 mt-1">Real-time financial performance and analytics.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="glass p-5 md:p-6 rounded-2xl card-hover">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 text-green-400 rounded-xl">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-xs md:text-sm text-gray-400">Total Income</p>
              <p className="text-xl md:text-2xl font-bold text-white">${stats.income.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="glass p-5 md:p-6 rounded-2xl card-hover">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 text-red-400 rounded-xl">
              <TrendingDown size={24} />
            </div>
            <div>
              <p className="text-xs md:text-sm text-gray-400">Total Expenses</p>
              <p className="text-xl md:text-2xl font-bold text-white">${stats.expense.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="glass p-5 md:p-6 rounded-2xl border-primary-500/20 card-hover sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-500/10 text-primary-400 rounded-xl">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-xs md:text-sm text-gray-400">Net Balance</p>
              <p className="text-xl md:text-2xl font-bold text-white">${stats.balance.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        {/* Monthly Trend */}
        <div className="glass p-5 md:p-8 rounded-2xl">
          <h3 className="text-base md:text-lg font-semibold text-white mb-6">Monthly Trends</h3>
          <div className="h-64 md:h-80 w-full overflow-x-auto custom-scrollbar">
            <div style={{ minWidth: Math.max(500, monthlyData.length * 80), height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="month" 
                    tickFormatter={(val) => {
                      const date = new Date(val + '-01');
                      return date.toLocaleString('default', { month: 'short' });
                    }}
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={10} 
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    content={<CustomTooltip />}
                  />
                  <Legend 
                    verticalAlign="top" 
                    align="right" 
                    iconType="circle"
                    wrapperStyle={{ paddingBottom: '20px', fontSize: '12px' }}
                  />
                  <Bar 
                    name="Income" 
                    dataKey="income" 
                    fill="url(#colorIncome)" 
                    stroke="#0ea5e9"
                    strokeWidth={1}
                    radius={[4, 4, 0, 0]} 
                    animationDuration={1500}
                  />
                  <Bar 
                    name="Expense" 
                    dataKey="expense" 
                    fill="url(#colorExpense)" 
                    stroke="#f43f5e"
                    strokeWidth={1}
                    radius={[4, 4, 0, 0]} 
                    animationDuration={1500}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="glass p-5 md:p-8 rounded-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h3 className="text-base md:text-lg font-semibold text-white">Expense Distribution</h3>
            
            {/* Monthly / Total Toggle Switch */}
            <div className="flex items-center p-1 bg-white/5 rounded-xl border border-white/10 w-fit">
              <button 
                onClick={() => setDistMode('monthly')}
                className={`px-3 md:px-4 py-1.5 rounded-lg text-[10px] md:text-xs font-bold transition-all ${
                  distMode === 'monthly' ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'text-gray-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button 
                onClick={() => setDistMode('total')}
                className={`px-3 md:px-4 py-1.5 rounded-lg text-[10px] md:text-xs font-bold transition-all ${
                  distMode === 'total' ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'text-gray-400 hover:text-white'
                }`}
              >
                Total
              </button>
            </div>
          </div>

          <div className="h-64 md:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                  <linearGradient id="gradientPie0" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                  </linearGradient>
                  <linearGradient id="gradientPie1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                  </linearGradient>
                  <linearGradient id="gradientPie2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0.2}/>
                  </linearGradient>
                  <linearGradient id="gradientPie3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <Pie
                  data={(distMode === 'monthly' ? monthlyCategoryData : categoryData).filter(c => c.type === 'EXPENSE')}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={window.innerWidth < 640 ? 50 : 60}
                  outerRadius={window.innerWidth < 640 ? 70 : 80}
                  paddingAngle={5}
                  stroke="none"
                >
                  {(distMode === 'monthly' ? monthlyCategoryData : categoryData).filter(c => c.type === 'EXPENSE').map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={`url(#gradientPie${index % 4})`}
                      className="drop-shadow-lg"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass p-5 md:p-8 rounded-2xl">
        <h3 className="text-base md:text-lg font-semibold text-white mb-6">Recent Transactions</h3>
        <div className="space-y-3 md:space-y-4">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity) => (
              <div key={activity._id} className="flex justify-between items-center p-3 md:p-4 rounded-xl hover:bg-white/5 transition-all text-xs md:text-sm border border-white/5">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className={`p-2 rounded-lg ${activity.type === 'INCOME' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {activity.type === 'INCOME' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{activity.category}</p>
                    <p className="text-[10px] md:text-xs text-gray-400">{new Date(activity.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${activity.type === 'INCOME' ? 'text-green-400' : 'text-red-400'}`}>
                    {activity.type === 'INCOME' ? '+' : '-'}${activity.amount.toLocaleString()}
                  </p>
                  <p className="text-[10px] md:text-xs text-gray-500">by {activity.user?.name || 'System'}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-gray-500 border border-dashed border-white/10 rounded-2xl">
              No recent activity found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
