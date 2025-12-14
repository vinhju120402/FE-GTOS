
import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Wallet, 
  CreditCard, 
  TrendingUp, 
  DollarSign, 
  ChevronDown,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

// --- MOCK DATA ---

const INVOICES = [
  { id: 'TRX-2312-001', invoiceNo: '0012567', serial: 'C23TA', date: '2023-12-10', customer: 'Công ty TNHH Hưng Thịnh', taxCode: '0312345678', type: 'Thu ngay', amount: 15000000, vat: 1500000, total: 16500000, status: 'Đã phát hành', paymentMethod: 'Tiền mặt' },
  { id: 'TRX-2312-002', invoiceNo: '0012568', serial: 'C23TA', date: '2023-12-10', customer: 'Công ty Thép Hòa Phát', taxCode: '0101234567', type: 'Thu sau', amount: 45000000, vat: 4500000, total: 49500000, status: 'Đã phát hành', paymentMethod: 'Chuyển khoản' },
  { id: 'TRX-2312-003', invoiceNo: '0012569', serial: 'C23TA', date: '2023-12-11', customer: 'Đại lý Hàng Hải Vosa', taxCode: '0300987654', type: 'Thu sau', amount: 22000000, vat: 2200000, total: 24200000, status: 'Chờ ký số', paymentMethod: 'Chuyển khoản' },
  { id: 'TRX-2312-004', invoiceNo: '0012570', serial: 'C23TA', date: '2023-12-11', customer: 'Logistics Vina', taxCode: '0322222222', type: 'Thu ngay', amount: 5000000, vat: 500000, total: 5500000, status: 'Đã phát hành', paymentMethod: 'E-Banking' },
  { id: 'TRX-2312-005', invoiceNo: '0012571', serial: 'C23TA', date: '2023-12-12', customer: 'Xi Măng Hà Tiên', taxCode: '0333333333', type: 'Thu sau', amount: 120000000, vat: 12000000, total: 132000000, status: 'Đã phát hành', paymentMethod: 'Chuyển khoản' },
  { id: 'TRX-2312-006', invoiceNo: '0012572', serial: 'C23TA', date: '2023-12-12', customer: 'Khách lẻ - Nguyễn Văn A', taxCode: '', type: 'Thu ngay', amount: 2000000, vat: 200000, total: 2200000, status: 'Đã phát hành', paymentMethod: 'Tiền mặt' },
  { id: 'TRX-2312-007', invoiceNo: '0012573', serial: 'C23TA', date: '2023-12-13', customer: 'Công ty TNHH ABC', taxCode: '0344444444', type: 'Thu ngay', amount: 8500000, vat: 850000, total: 9350000, status: 'Đã phát hành', paymentMethod: 'Thẻ tín dụng' },
  { id: 'TRX-2312-008', invoiceNo: '0012574', serial: 'C23TA', date: '2023-12-13', customer: 'Tập đoàn Than Khoáng Sản', taxCode: '0105555555', type: 'Thu sau', amount: 250000000, vat: 25000000, total: 275000000, status: 'Đã phát hành', paymentMethod: 'Chuyển khoản' },
];

const CHART_DATA = [
  { date: '10/12', ThuNgay: 16500000, ThuSau: 49500000 },
  { date: '11/12', ThuNgay: 5500000, ThuSau: 24200000 },
  { date: '12/12', ThuNgay: 2200000, ThuSau: 132000000 },
  { date: '13/12', ThuNgay: 9350000, ThuSau: 275000000 },
  { date: '14/12', ThuNgay: 18000000, ThuSau: 85000000 },
];

const PIE_DATA = [
  { name: 'Thu ngay (Tiền mặt/Thẻ)', value: 35, color: '#10B981' }, // Emerald
  { name: 'Thu sau (Công nợ)', value: 65, color: '#F59E0B' }, // Amber
];

export const InvoiceReport: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ALL' | 'THU_NGAY' | 'THU_SAU'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate Summaries
  const totalRevenue = INVOICES.reduce((acc, curr) => acc + curr.total, 0);
  const revenueThuNgay = INVOICES.filter(i => i.type === 'Thu ngay').reduce((acc, curr) => acc + curr.total, 0);
  const revenueThuSau = INVOICES.filter(i => i.type === 'Thu sau').reduce((acc, curr) => acc + curr.total, 0);
  
  const countTotal = INVOICES.length;
  const countThuNgay = INVOICES.filter(i => i.type === 'Thu ngay').length;
  const countThuSau = INVOICES.filter(i => i.type === 'Thu sau').length;

  const filteredInvoices = INVOICES.filter(inv => {
    const matchesSearch = inv.customer.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inv.invoiceNo.includes(searchTerm);
    const matchesTab = activeTab === 'ALL' || 
                       (activeTab === 'THU_NGAY' && inv.type === 'Thu ngay') || 
                       (activeTab === 'THU_SAU' && inv.type === 'Thu sau');
    return matchesSearch && matchesTab;
  });

  return (
    <div className="flex flex-col h-full bg-[#F5F7FA]">
      
      {/* HEADER TOOLBAR */}
      <div className="bg-white px-6 py-4 border-b border-gray-200 shrink-0 flex flex-col xl:flex-row xl:items-center justify-between gap-4 sticky top-0 z-20 shadow-sm">
        <div>
           <h2 className="text-xl font-bold text-[#0F1B3D] flex items-center gap-2">
              <FileText className="text-blue-600" size={24} /> Báo Cáo Phát Hành Hóa Đơn
           </h2>
           <p className="text-sm text-gray-500 mt-1">Thống kê chi tiết doanh thu theo phương thức thanh toán</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
           <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1">
              <span className="px-3 text-xs font-semibold text-gray-500">Kỳ báo cáo:</span>
              <input type="date" className="bg-transparent text-sm font-bold text-gray-700 outline-none w-32 cursor-pointer" defaultValue="2023-12-01" />
              <span className="px-2 text-gray-400">-</span>
              <input type="date" className="bg-transparent text-sm font-bold text-gray-700 outline-none w-32 cursor-pointer" defaultValue="2023-12-31" />
           </div>

           <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm shadow-sm">
              <Printer size={16} /> In Báo Cáo
           </button>
           <button className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 shadow-md transition-colors text-sm">
              <Download size={16} /> Xuất Excel
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
         
         {/* KPI CARDS */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Thu Ngay Card */}
            <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm relative overflow-hidden group">
               <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                   <Wallet size={80} className="text-emerald-600" />
               </div>
               <div className="flex items-center gap-3 mb-3">
                   <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Wallet size={20}/></div>
                   <h3 className="font-bold text-gray-700">THU NGAY (Tiền mặt/Thẻ)</h3>
               </div>
               <div className="text-2xl font-bold text-emerald-600 mb-1">{revenueThuNgay.toLocaleString()} <span className="text-sm font-medium text-gray-500">VND</span></div>
               <div className="flex justify-between text-xs text-gray-500 mt-2">
                   <span>Số lượng: <b>{countThuNgay}</b> hóa đơn</span>
                   <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold">{Math.round((revenueThuNgay/totalRevenue)*100)}% Doanh thu</span>
               </div>
            </div>

            {/* Thu Sau Card */}
            <div className="bg-white p-5 rounded-xl border border-amber-100 shadow-sm relative overflow-hidden group">
               <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                   <CreditCard size={80} className="text-amber-600" />
               </div>
               <div className="flex items-center gap-3 mb-3">
                   <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><CreditCard size={20}/></div>
                   <h3 className="font-bold text-gray-700">THU SAU (Công nợ)</h3>
               </div>
               <div className="text-2xl font-bold text-amber-600 mb-1">{revenueThuSau.toLocaleString()} <span className="text-sm font-medium text-gray-500">VND</span></div>
               <div className="flex justify-between text-xs text-gray-500 mt-2">
                   <span>Số lượng: <b>{countThuSau}</b> hóa đơn</span>
                   <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-bold">{Math.round((revenueThuSau/totalRevenue)*100)}% Doanh thu</span>
               </div>
            </div>

            {/* Total Card */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-5 rounded-xl shadow-lg relative overflow-hidden">
               <div className="absolute right-0 top-0 p-4 opacity-10">
                   <DollarSign size={80} />
               </div>
               <div className="flex items-center gap-3 mb-3">
                   <div className="p-2 bg-white/20 rounded-lg"><TrendingUp size={20}/></div>
                   <h3 className="font-bold text-blue-100">TỔNG DOANH THU</h3>
               </div>
               <div className="text-3xl font-bold mb-1">{totalRevenue.toLocaleString()} <span className="text-lg font-medium opacity-80">VND</span></div>
               <div className="mt-4 pt-3 border-t border-white/20 flex justify-between text-xs text-blue-100">
                   <span>Tổng số hóa đơn: <b>{countTotal}</b></span>
                   <span>Tháng 12/2023</span>
               </div>
            </div>
         </div>

         {/* CHARTS SECTION */}
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            
            {/* Bar Chart: Revenue Trend */}
            <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                     <TrendingUp size={18} className="text-blue-500"/> Biểu đồ doanh thu theo ngày
                  </h3>
                  <div className="flex gap-2 text-xs">
                      <div className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-500 rounded-sm"></div> Thu sau</div>
                      <div className="flex items-center gap-1"><div className="w-3 h-3 bg-emerald-500 rounded-sm"></div> Thu ngay</div>
                  </div>
               </div>
               <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={CHART_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${value / 1000000}M`} />
                        <Tooltip 
                            cursor={{fill: '#f3f4f6'}}
                            formatter={(value: number) => new Intl.NumberFormat('vi-VN').format(value)}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="ThuSau" name="Thu sau" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} barSize={40} />
                        <Bar dataKey="ThuNgay" name="Thu ngay" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} barSize={40} />
                     </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Pie Chart: Structure */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
               <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                     <DollarSign size={18} className="text-purple-500"/> Cơ cấu nguồn thu
                  </h3>
               </div>
               <div className="flex-1 min-h-[250px] relative">
                  <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                        <Pie
                           data={PIE_DATA}
                           cx="50%"
                           cy="50%"
                           innerRadius={60}
                           outerRadius={80}
                           paddingAngle={5}
                           dataKey="value"
                        >
                           {PIE_DATA.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                           ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                     </PieChart>
                  </ResponsiveContainer>
                  {/* Center Text */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] text-center pointer-events-none">
                     <div className="text-2xl font-bold text-gray-800">100%</div>
                     <div className="text-xs text-gray-500">Doanh thu</div>
                  </div>
               </div>
            </div>
         </div>

         {/* DETAILED TABLE SECTION */}
         <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[400px]">
            
            {/* Table Tabs & Toolbar */}
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
               
               {/* Tabs */}
               <div className="flex bg-gray-200/60 p-1 rounded-lg">
                   <button 
                      onClick={() => setActiveTab('ALL')}
                      className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'ALL' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                       Tất cả
                   </button>
                   <button 
                      onClick={() => setActiveTab('THU_NGAY')}
                      className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'THU_NGAY' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                       Thu ngay
                   </button>
                   <button 
                      onClick={() => setActiveTab('THU_SAU')}
                      className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'THU_SAU' ? 'bg-white text-amber-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                       Thu sau
                   </button>
               </div>

               {/* Search */}
               <div className="relative w-full md:w-auto">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                     type="text" 
                     placeholder="Tìm tên khách hàng, số hóa đơn..." 
                     className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-full md:w-64 bg-white transition-all"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-x-auto">
               <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-white text-gray-500 font-bold border-b border-gray-100 text-xs uppercase">
                     <tr>
                        <th className="px-6 py-3">Mã Giao Dịch</th>
                        <th className="px-6 py-3">Số Hóa Đơn</th>
                        <th className="px-6 py-3">Ngày HĐ</th>
                        <th className="px-6 py-3">Khách Hàng / Mã Số Thuế</th>
                        <th className="px-6 py-3 text-center">Loại Thu</th>
                        <th className="px-6 py-3 text-right">Tiền Hàng</th>
                        <th className="px-6 py-3 text-right">VAT (10%)</th>
                        <th className="px-6 py-3 text-right">Tổng Cộng</th>
                        <th className="px-6 py-3 text-center">PT Thanh Toán</th>
                        <th className="px-6 py-3 text-center">Trạng Thái</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {filteredInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="px-6 py-4 text-gray-500 font-medium">{inv.id}</td>
                            <td className="px-6 py-4 font-bold text-blue-600">
                                {inv.invoiceNo}
                                <span className="block text-xs text-gray-400 font-normal">{inv.serial}</span>
                            </td>
                            <td className="px-6 py-4 text-gray-600">{inv.date}</td>
                            <td className="px-6 py-4">
                                <div className="font-bold text-gray-800">{inv.customer}</div>
                                <div className="text-xs text-gray-400">{inv.taxCode || 'Khách lẻ'}</div>
                            </td>
                            <td className="px-6 py-4 text-center">
                                {inv.type === 'Thu ngay' ? (
                                    <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded border border-emerald-100">Thu ngay</span>
                                ) : (
                                    <span className="px-2 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded border border-amber-100">Thu sau</span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-right text-gray-600">{inv.amount.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right text-gray-600">{inv.vat.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right font-bold text-[#0F1B3D]">{inv.total.toLocaleString()}</td>
                            <td className="px-6 py-4 text-center text-xs text-gray-500">{inv.paymentMethod}</td>
                            <td className="px-6 py-4 text-center">
                                <div className={`flex items-center justify-center gap-1.5 text-xs font-medium 
                                    ${inv.status === 'Đã phát hành' ? 'text-green-600' : 'text-orange-500'}`}>
                                    {inv.status === 'Đã phát hành' ? <CheckCircle2 size={14}/> : <Clock size={14}/>}
                                    {inv.status}
                                </div>
                            </td>
                        </tr>
                     ))}
                  </tbody>
                  {/* Footer Total */}
                  <tfoot className="bg-gray-50 border-t border-gray-200 font-bold text-sm text-gray-700">
                      <tr>
                          <td colSpan={5} className="px-6 py-4 text-right uppercase">Tổng cộng trang này:</td>
                          <td className="px-6 py-4 text-right">{filteredInvoices.reduce((a, b) => a + b.amount, 0).toLocaleString()}</td>
                          <td className="px-6 py-4 text-right">{filteredInvoices.reduce((a, b) => a + b.vat, 0).toLocaleString()}</td>
                          <td className="px-6 py-4 text-right text-blue-700">{filteredInvoices.reduce((a, b) => a + b.total, 0).toLocaleString()}</td>
                          <td colSpan={2}></td>
                      </tr>
                  </tfoot>
               </table>
            </div>
         </div>

      </div>
    </div>
  );
};
