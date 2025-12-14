
import React, { useState } from 'react';
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  Ship, 
  Calendar, 
  Filter, 
  Download, 
  Printer, 
  Search, 
  RefreshCw,
  TrendingUp,
  Anchor,
  Box
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

// --- MOCK DATA ---

const IO_SUMMARY = {
  totalImport: 125000,
  totalExport: 86500,
  vesselCount: 12,
  avgProductivity: 4500 // MT/day
};

const DAILY_TRENDS = [
  { date: '10/12', import: 12000, export: 5000 },
  { date: '11/12', import: 15000, export: 8000 },
  { date: '12/12', import: 8000, export: 12000 },
  { date: '13/12', import: 18000, export: 6000 },
  { date: '14/12', import: 10000, export: 15000 },
  { date: '15/12', import: 5000, export: 9000 },
  { date: '16/12', import: 14000, export: 7000 },
];

const COMMODITY_DISTRIBUTION = [
  { name: 'Than đá (Import)', value: 65000, color: '#3B82F6' }, // Blue
  { name: 'Quặng sắt (Import)', value: 45000, color: '#60A5FA' }, // Light Blue
  { name: 'Clinker (Export)', value: 50000, color: '#F59E0B' }, // Orange
  { name: 'Dăm gỗ (Export)', value: 36500, color: '#FBBF24' }, // Light Orange
  { name: 'Khác', value: 15000, color: '#94A3B8' }, // Gray
];

const VESSEL_LOGS = [
  { id: 1, vessel: 'MV. GLORY STAR', voyage: 'V.2506', type: 'Nhập', cargo: 'Than đá', eta: '10/12/2023', etd: '13/12/2023', quantity: 45000, status: 'Completed' },
  { id: 2, vessel: 'MV. OCEAN DRAGON', voyage: 'V.2201', type: 'Xuất', cargo: 'Clinker', eta: '11/12/2023', etd: '14/12/2023', quantity: 28000, status: 'Completed' },
  { id: 3, vessel: 'MV. PACIFIC GRACE', voyage: 'V.9902', type: 'Nhập', cargo: 'Quặng sắt', eta: '14/12/2023', etd: '18/12/2023', quantity: 55000, status: 'Working' },
  { id: 4, vessel: 'MV. VIET SUN 09', voyage: 'V.1102', type: 'Xuất', cargo: 'Dăm gỗ', eta: '15/12/2023', etd: '17/12/2023', quantity: 15000, status: 'Working' },
  { id: 5, vessel: 'MV. ASIAN PEARL', voyage: 'V.8821', type: 'Nhập', cargo: 'Than đá', eta: '16/12/2023', etd: '19/12/2023', quantity: 25000, status: 'Waiting' },
];

export const VesselIOReport: React.FC = () => {
  const [dateRange, setDateRange] = useState('week'); // week, month, year

  return (
    <div className="flex flex-col h-full bg-[#F5F7FA]">
      
      {/* HEADER TOOLBAR */}
      <div className="bg-white px-6 py-4 border-b border-gray-200 shrink-0 flex flex-col xl:flex-row xl:items-center justify-between gap-4 sticky top-0 z-20 shadow-sm">
        <div>
           <h2 className="text-xl font-bold text-[#0F1B3D] flex items-center gap-2">
              <Ship className="text-blue-600" size={24} /> Báo Cáo Nhập Xuất Tàu (Vessel I/O)
           </h2>
           <p className="text-sm text-gray-500 mt-1">Tổng hợp sản lượng thông qua cầu bến</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
           {/* Quick Date Filter */}
           <div className="flex bg-gray-100 p-1 rounded-lg">
              {['Tuần này', 'Tháng này', 'Quý này'].map((label, idx) => (
                  <button 
                    key={idx}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${idx === 0 ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                      {label}
                  </button>
              ))}
           </div>

           <div className="h-8 w-px bg-gray-300 mx-1"></div>

           <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                 type="text" 
                 placeholder="Tìm tên tàu..." 
                 className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-48 bg-white transition-all"
              />
           </div>
           
           <div className="flex items-center gap-2">
               <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm">
                  <Filter size={16} /> Bộ lọc
               </button>
               <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-md transition-colors text-sm">
                  <Download size={16} /> Xuất Excel
               </button>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
         
         {/* 1. KPI CARDS */}
         <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            {/* Total Import */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between relative overflow-hidden group">
               <div className="absolute right-0 top-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity"><ArrowDownLeft size={60} /></div>
               <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-1">Tổng Nhập (Import)</p>
                  <div className="text-2xl font-bold text-blue-700">{IO_SUMMARY.totalImport.toLocaleString()} <span className="text-sm font-medium text-gray-500">Tấn</span></div>
               </div>
               <div className="mt-3 flex items-center gap-2">
                  <span className="bg-blue-50 text-blue-600 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1">
                     <ArrowDownLeft size={12}/> 58%
                  </span>
                  <span className="text-xs text-gray-400">Tỷ trọng</span>
               </div>
            </div>

            {/* Total Export */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between relative overflow-hidden group">
               <div className="absolute right-0 top-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity"><ArrowUpRight size={60} /></div>
               <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-1">Tổng Xuất (Export)</p>
                  <div className="text-2xl font-bold text-orange-600">{IO_SUMMARY.totalExport.toLocaleString()} <span className="text-sm font-medium text-gray-500">Tấn</span></div>
               </div>
               <div className="mt-3 flex items-center gap-2">
                  <span className="bg-orange-50 text-orange-600 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1">
                     <ArrowUpRight size={12}/> 42%
                  </span>
                  <span className="text-xs text-gray-400">Tỷ trọng</span>
               </div>
            </div>

            {/* Vessel Count */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
               <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-1">Lượt tàu cập cầu</p>
                  <div className="text-2xl font-bold text-[#0F1B3D]">{IO_SUMMARY.vesselCount} <span className="text-sm font-medium text-gray-500">Lượt</span></div>
               </div>
               <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: '70%' }}></div>
               </div>
               <div className="mt-2 text-xs text-gray-400">Đạt 85% kế hoạch tuần</div>
            </div>

            {/* Productivity */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
               <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-1">Năng suất TB / Ngày</p>
                  <div className="text-2xl font-bold text-purple-600">{IO_SUMMARY.avgProductivity.toLocaleString()} <span className="text-sm font-medium text-gray-500">Tấn</span></div>
               </div>
               <div className="mt-3 flex items-center gap-1 text-green-600 text-xs font-bold">
                   <TrendingUp size={14} /> +12.5% so với tuần trước
               </div>
            </div>
         </div>

         {/* 2. CHARTS */}
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            
            {/* Bar Chart: Import vs Export Trend */}
            <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                     <Box size={18} className="text-blue-500"/> Xu hướng Nhập/Xuất (7 ngày qua)
                  </h3>
               </div>
               <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={DAILY_TRENDS} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip 
                            cursor={{fill: '#f3f4f6'}}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend />
                        <Bar dataKey="import" name="Nhập khẩu" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={30} />
                        <Bar dataKey="export" name="Xuất khẩu" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={30} />
                     </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Pie Chart: Commodity Breakdown */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
               <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                     <Anchor size={18} className="text-purple-500"/> Cơ cấu hàng hóa
                  </h3>
               </div>
               <div className="flex-1 min-h-[250px] relative">
                  <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                        <Pie
                           data={COMMODITY_DISTRIBUTION}
                           cx="50%"
                           cy="50%"
                           innerRadius={60}
                           outerRadius={80}
                           paddingAngle={5}
                           dataKey="value"
                        >
                           {COMMODITY_DISTRIBUTION.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                           ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                     </PieChart>
                  </ResponsiveContainer>
                  {/* Center Text */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] text-center pointer-events-none">
                     <div className="text-xl font-bold text-gray-800">100%</div>
                     <div className="text-[10px] text-gray-500 uppercase">Tỷ trọng</div>
                  </div>
               </div>
            </div>
         </div>

         {/* 3. DETAILED TABLE */}
         <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
               <h3 className="font-bold text-gray-700 uppercase text-sm">Chi tiết tàu cập cảng</h3>
               <div className="flex gap-2">
                   <button className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-xs font-medium text-gray-600 transition-colors">
                      <RefreshCw size={14} /> Làm mới
                   </button>
               </div>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left text-sm">
                  <thead className="bg-white text-gray-500 font-bold border-b border-gray-100 text-xs uppercase">
                     <tr>
                        <th className="px-6 py-3">Tàu / Chuyến</th>
                        <th className="px-6 py-3 text-center">Loại hình</th>
                        <th className="px-6 py-3">Hàng hóa</th>
                        <th className="px-6 py-3">Thời gian (ETA - ETD)</th>
                        <th className="px-6 py-3 text-right">Sản lượng (Tấn)</th>
                        <th className="px-6 py-3 text-center">Trạng thái</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {VESSEL_LOGS.map((row) => (
                        <tr key={row.id} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="px-6 py-4">
                                <div className="font-bold text-gray-800 flex items-center gap-2">
                                    <Ship size={16} className="text-blue-500"/> {row.vessel}
                                </div>
                                <div className="text-xs text-gray-500 pl-6">{row.voyage}</div>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                                    row.type === 'Nhập' 
                                        ? 'bg-blue-50 text-blue-700 border-blue-100' 
                                        : 'bg-orange-50 text-orange-700 border-orange-100'
                                }`}>
                                    {row.type === 'Nhập' ? 'Nhập khẩu' : 'Xuất khẩu'}
                                </span>
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-700">{row.cargo}</td>
                            <td className="px-6 py-4 text-gray-600 text-xs">
                                <div className="flex items-center gap-1"><Calendar size={12}/> {row.eta}</div>
                                <div className="flex items-center gap-1 mt-1 text-gray-400"><ArrowUpRight size={12}/> {row.etd}</div>
                            </td>
                            <td className="px-6 py-4 text-right font-bold text-[#0F1B3D]">
                                {row.quantity.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-center">
                                {row.status === 'Completed' && <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">Hoàn thành</span>}
                                {row.status === 'Working' && <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100 animate-pulse">Đang làm hàng</span>}
                                {row.status === 'Waiting' && <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded border border-gray-200">Chờ cập</span>}
                            </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
            
            {/* Footer Summary */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-6 text-sm">
               <div className="text-gray-500">Tổng nhập: <span className="font-bold text-blue-700">125,000</span></div>
               <div className="text-gray-500">Tổng xuất: <span className="font-bold text-orange-600">86,500</span></div>
            </div>
         </div>

      </div>
    </div>
  );
};
