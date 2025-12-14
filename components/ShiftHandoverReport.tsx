
import React, { useState } from 'react';
import { 
  Clipboard, 
  Calendar, 
  User, 
  Users, 
  Ship, 
  Anchor, 
  Truck, 
  AlertTriangle, 
  CheckSquare, 
  Printer, 
  Download, 
  Save, 
  Clock, 
  CloudRain, 
  Sun, 
  Moon,
  FileText,
  ChevronDown,
  Edit3,
  PenTool,
  CheckCircle2,
  FileSpreadsheet,
  Eye,
  MapPin
} from 'lucide-react';

// --- MOCK DATA ---

const SHIFT_LIST = [
  { id: 'HO-231214-C1', date: '14/12/2023', shift: 'Ca 1 (06:00 - 14:00)', supervisor: 'Nguyễn Văn A', status: 'Completed' },
  { id: 'HO-231214-C2', date: '14/12/2023', shift: 'Ca 2 (14:00 - 22:00)', supervisor: 'Trần Văn B', status: 'Completed' },
  { id: 'HO-231214-C3', date: '14/12/2023', shift: 'Ca 3 (22:00 - 06:00)', supervisor: 'Lê Văn C', status: 'Pending' },
];

const CURRENT_REPORT = {
  id: 'HO-231214-C2',
  date: '14/12/2023',
  shift: 'Ca 2',
  timeRange: '14:00 - 22:00',
  supervisor: 'Trần Văn B',
  receiver: 'Lê Văn C (Ca 3)',
  weather: 'Nắng nhẹ, gió cấp 2',
  manpower: {
    total: 45,
    dockers: 24, // Công nhân bốc xếp
    operators: 12, // Lái cẩu/xe
    tally: 6,
    others: 3
  },
  vessels: [
    { id: 1, name: 'MV. GLORY STAR', cargo: 'Than đá', berth: 'B1', plan: 4500, actual: 4200, remain: 12000, note: 'Hầm 2 dừng 30p do sự cố băng tải.' },
    { id: 2, name: 'MV. OCEAN DRAGON', cargo: 'Thép cuộn', berth: 'B2', plan: 2000, actual: 2150, remain: 500, note: 'Hoàn thành hầm 1, chuyển hầm 3.' },
  ],
  equipment: {
    active: ['Cẩu 01', 'Cẩu 02', 'Cẩu 04', 'Xe xúc 01-05'],
    breakdown: [
      { id: 'C03', name: 'Cẩu 03', time: '16:30', issue: 'Lỗi cáp nâng hạ', status: 'Đang sửa chữa' },
      { id: 'XX06', name: 'Xe xúc 06', time: '14:15', issue: 'Thủng lốp', status: 'Chờ vật tư' }
    ]
  },
  incidents: [
    { type: 'Safety', content: 'Nhắc nhở tổ bốc xếp đội mũ bảo hộ tại Hầm 2.' },
    { type: 'Ops', content: 'Mực nước thủy triều xuống thấp lúc 19:00, giảm tốc độ làm hàng.' }
  ],
  handoverNotes: [
    { id: 1, content: 'Tiếp tục làm hàng MV. GLORY STAR hầm 2 & 4.', priority: 'High' },
    { id: 2, content: 'Theo dõi tiến độ sửa chữa Cẩu 03.', priority: 'Medium' },
    { id: 3, content: 'Vệ sinh cầu bến B2 sau khi MV. OCEAN DRAGON rời bến (dự kiến 23:00).', priority: 'Low' }
  ]
};

export const ShiftHandoverReport: React.FC = () => {
  const [selectedReportId, setSelectedReportId] = useState(SHIFT_LIST[1].id);
  const [activeTab, setActiveTab] = useState<'view' | 'edit'>('view');

  const getShiftIcon = (shift: string) => {
    if (shift.includes('Ca 1')) return <Sun size={18} className="text-orange-500" />;
    if (shift.includes('Ca 2')) return <CloudRain size={18} className="text-blue-500" />;
    return <Moon size={18} className="text-indigo-500" />;
  };

  const handleExportExcel = () => {
    // 1. Prepare Data for CSV
    const rows = [
      ['BAO CAO GIAO CA (SHIFT HANDOVER REPORT)', ''],
      ['CANG QUOC TE TAN CANG', ''],
      [''],
      ['Ngay:', CURRENT_REPORT.date],
      ['Ca:', CURRENT_REPORT.shift],
      ['Truong ca:', CURRENT_REPORT.supervisor],
      [''],
      ['1. TINH HINH KHAI THAC TAU'],
      ['Tau', 'Hang hoa', 'KH Ca (Tan)', 'Thuc Hien (Tan)', '% Dat', 'Ghi chu'],
      ...CURRENT_REPORT.vessels.map(v => [
        v.name, 
        v.cargo, 
        v.plan.toString(), 
        v.actual.toString(), 
        Math.round((v.actual / v.plan) * 100) + '%',
        v.note
      ]),
      [''],
      ['2. TINH TRANG THIET BI'],
      ['Thiet bi su co', 'Thoi gian', 'Loi', 'Trang thai'],
      ...CURRENT_REPORT.equipment.breakdown.map(eq => [
        eq.name, eq.time, eq.issue, eq.status
      ]),
      [''],
      ['3. NHAN SU'],
      ['Tong so', 'Boc xep', 'Co gioi', 'Tally'],
      [CURRENT_REPORT.manpower.total, CURRENT_REPORT.manpower.dockers, CURRENT_REPORT.manpower.operators, CURRENT_REPORT.manpower.tally]
    ];

    // 2. Convert to CSV string
    const csvContent = rows.map(e => e.join(",")).join("\n");
    
    // 3. Create Blob with BOM for Unicode (Vietnamese) support in Excel
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // 4. Trigger Download
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `BaoCaoGiaoCa_${CURRENT_REPORT.date.replace(/\//g, '-')}_${CURRENT_REPORT.shift.replace(/ /g,'_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F7FA]">
      
      {/* HEADER TOOLBAR */}
      <div className="bg-white px-6 py-4 border-b border-gray-200 shrink-0 flex flex-col xl:flex-row xl:items-center justify-between gap-4 sticky top-0 z-20 shadow-sm">
        <div>
           <h2 className="text-xl font-bold text-[#0F1B3D] flex items-center gap-2">
              <Clipboard className="text-blue-600" size={24} /> Báo Cáo Giao Ca
           </h2>
           <p className="text-sm text-gray-500 mt-1">Tổng hợp số liệu sản xuất và tình trạng khai thác trong ca</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
           <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1">
              <button className="p-1.5 hover:bg-white rounded-md transition-colors"><ChevronDown size={16} className="rotate-90 text-gray-500"/></button>
              <div className="flex items-center gap-2 px-2">
                  <Calendar size={14} className="text-gray-500"/>
                  <span className="text-sm font-bold text-gray-700">14/12/2023</span>
              </div>
              <button className="p-1.5 hover:bg-white rounded-md transition-colors"><ChevronDown size={16} className="-rotate-90 text-gray-500"/></button>
           </div>

           <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm shadow-sm">
              <Printer size={16} /> In Báo Cáo
           </button>
           
           <button 
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 shadow-md transition-colors text-sm"
           >
              <FileSpreadsheet size={16} /> Xuất Excel
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        
        {/* LEFT SIDEBAR: LIST OF SHIFTS */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-700 text-sm uppercase mb-2">Danh sách ca trong ngày</h3>
                <div className="relative">
                    <input className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" placeholder="Tìm kiếm..." />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {SHIFT_LIST.map(item => (
                    <div 
                        key={item.id}
                        onClick={() => setSelectedReportId(item.id)}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            selectedReportId === item.id 
                            ? 'bg-blue-50 border-blue-200 shadow-sm' 
                            : 'bg-white border-gray-100 hover:bg-gray-50 hover:border-gray-200'
                        }`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className="font-bold text-gray-800 text-sm">{item.shift}</span>
                            {item.status === 'Completed' 
                                ? <CheckCircle2 size={16} className="text-green-500" />
                                : <Clock size={16} className="text-orange-500" />
                            }
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                            <User size={12} /> {item.supervisor}
                        </div>
                        <div className="text-[10px] text-gray-400 text-right">{item.date}</div>
                    </div>
                ))}
            </div>
        </div>

        {/* MAIN CONTENT: REPORT FORM */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#F5F7FA]">
            {/* Report Paper Container */}
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden min-h-[800px]">
                
                {/* 1. REPORT HEADER (Formal Document Style) */}
                <div className="p-10 pb-6 border-b border-gray-200">
                    <div className="flex justify-between items-start mb-8">
                        <div className="flex flex-col">
                            <h3 className="font-bold text-gray-800 uppercase text-xs tracking-wider">CẢNG QUỐC TẾ TÂN CẢNG</h3>
                            <span className="text-[10px] text-gray-500 uppercase">Hệ thống quản lý khai thác GTOS</span>
                            <div className="mt-2 flex items-center gap-1 text-[10px] text-gray-400">
                                <MapPin size={10} /> Cát Lái, TP. Thủ Đức, TP.HCM
                            </div>
                        </div>
                        <div className="text-right">
                             <div className="text-[10px] text-gray-400">Mã báo cáo</div>
                             <div className="font-mono text-xs font-bold text-gray-700">{CURRENT_REPORT.id}</div>
                        </div>
                    </div>
                    
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-black text-[#0F1B3D] uppercase mb-1 tracking-tight">BÁO CÁO GIAO CA</h1>
                        <span className="text-xs text-gray-500 font-bold uppercase tracking-[0.2em]">Shift Handover Report</span>
                    </div>

                    {/* Meta Info Bar */}
                    <div className="flex justify-center gap-8 text-sm">
                        <div className="flex flex-col items-center">
                            <span className="text-[10px] text-gray-400 uppercase font-bold">Ngày báo cáo</span>
                            <span className="font-bold text-gray-800">{CURRENT_REPORT.date}</span>
                        </div>
                        <div className="w-px bg-gray-200 h-8"></div>
                        <div className="flex flex-col items-center">
                            <span className="text-[10px] text-gray-400 uppercase font-bold">Ca làm việc</span>
                            <span className="font-bold text-gray-800">{CURRENT_REPORT.shift}</span>
                        </div>
                        <div className="w-px bg-gray-200 h-8"></div>
                        <div className="flex flex-col items-center">
                            <span className="text-[10px] text-gray-400 uppercase font-bold">Trưởng ca</span>
                            <span className="font-bold text-gray-800">{CURRENT_REPORT.supervisor}</span>
                        </div>
                    </div>
                </div>

                {/* 2. REPORT BODY */}
                <div className="p-10 space-y-10">
                    
                    {/* General Summary */}
                    <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <div>
                            <span className="text-xs font-bold text-gray-400 uppercase block mb-1">Thời gian trực</span>
                            <div className="font-medium text-gray-800">{CURRENT_REPORT.timeRange}</div>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-gray-400 uppercase block mb-1">Thời tiết</span>
                            <div className="font-medium text-gray-800">{CURRENT_REPORT.weather}</div>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-gray-400 uppercase block mb-1">Nhân sự thực tế</span>
                            <div className="font-medium text-gray-800">{CURRENT_REPORT.manpower.total} người <span className="text-gray-400 text-xs font-normal">(BX: {CURRENT_REPORT.manpower.dockers}, CG: {CURRENT_REPORT.manpower.operators})</span></div>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-gray-400 uppercase block mb-1">Người nhận ca</span>
                            <div className="font-medium text-gray-800">{CURRENT_REPORT.receiver}</div>
                        </div>
                    </div>

                    {/* 3. VESSEL OPERATIONS */}
                    <section>
                        <h3 className="font-bold text-gray-800 uppercase text-sm border-b-2 border-gray-100 pb-2 mb-4 flex items-center gap-2">
                            <span className="bg-blue-600 text-white w-5 h-5 flex items-center justify-center rounded text-xs">1</span> Tình hình khai thác tàu
                        </h3>
                        <div className="overflow-hidden rounded border border-gray-200">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-600 font-bold text-xs uppercase">
                                    <tr>
                                        <th className="px-4 py-3 border-b border-gray-200">Tàu / Cầu bến</th>
                                        <th className="px-4 py-3 border-b border-gray-200">Hàng hóa</th>
                                        <th className="px-4 py-3 border-b border-gray-200 text-right">KH Ca (Tấn)</th>
                                        <th className="px-4 py-3 border-b border-gray-200 text-right">Thực hiện</th>
                                        <th className="px-4 py-3 border-b border-gray-200 text-center">% Đạt</th>
                                        <th className="px-4 py-3 border-b border-gray-200">Ghi chú</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {CURRENT_REPORT.vessels.map((v) => {
                                        const percent = Math.round((v.actual / v.plan) * 100);
                                        return (
                                            <tr key={v.id}>
                                                <td className="px-4 py-3">
                                                    <div className="font-bold text-gray-800">{v.name}</div>
                                                    <div className="text-xs text-gray-500">{v.berth}</div>
                                                </td>
                                                <td className="px-4 py-3 text-gray-700">{v.cargo}</td>
                                                <td className="px-4 py-3 text-right text-gray-500">{v.plan.toLocaleString()}</td>
                                                <td className="px-4 py-3 text-right font-bold text-gray-800">{v.actual.toLocaleString()}</td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${percent >= 90 ? 'text-green-700 bg-green-50' : 'text-orange-700 bg-orange-50'}`}>
                                                        {percent}%
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-500 italic max-w-xs">{v.note}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* 4. EQUIPMENT STATUS */}
                    <section>
                        <h3 className="font-bold text-gray-800 uppercase text-sm border-b-2 border-gray-100 pb-2 mb-4 flex items-center gap-2">
                            <span className="bg-blue-600 text-white w-5 h-5 flex items-center justify-center rounded text-xs">2</span> Tình trạng phương tiện
                        </h3>
                        
                        <div className="grid grid-cols-1 gap-4">
                            <div className="flex items-start gap-4">
                                <div className="w-32 text-sm font-bold text-green-700 shrink-0 mt-1">Hoạt động tốt:</div>
                                <div className="flex flex-wrap gap-2">
                                    {CURRENT_REPORT.equipment.active.map(eq => (
                                        <span key={eq} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded border border-gray-200">
                                            {eq}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-start gap-4 mt-2">
                                <div className="w-32 text-sm font-bold text-red-600 shrink-0 mt-1">Sự cố / Sửa chữa:</div>
                                <div className="flex-1 space-y-2">
                                    {CURRENT_REPORT.equipment.breakdown.map(eq => (
                                        <div key={eq.id} className="flex items-center gap-2 text-sm text-gray-700">
                                            <span className="font-bold">{eq.name}</span>
                                            <span className="text-gray-400">|</span>
                                            <span className="text-red-600 font-medium">{eq.issue}</span>
                                            <span className="text-gray-500 text-xs italic">({eq.time} - {eq.status})</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 5. HANDOVER TASKS */}
                    <section>
                        <h3 className="font-bold text-gray-800 uppercase text-sm border-b-2 border-gray-100 pb-2 mb-4 flex items-center gap-2">
                            <span className="bg-blue-600 text-white w-5 h-5 flex items-center justify-center rounded text-xs">3</span> Lưu ý bàn giao
                        </h3>
                        <ul className="list-disc list-outside ml-5 space-y-2">
                            {CURRENT_REPORT.handoverNotes.map((note, idx) => (
                                <li key={note.id} className="text-sm text-gray-800 pl-1">
                                    <span className="font-medium">{note.content}</span>
                                    <span className={`ml-2 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border
                                        ${note.priority === 'High' ? 'text-red-600 border-red-200 bg-red-50' : 'text-gray-500 border-gray-200'}
                                    `}>
                                        {note.priority === 'High' ? 'Ưu tiên' : ''}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* 6. SIGNATURES */}
                    <div className="grid grid-cols-2 gap-12 pt-12 mt-8">
                        <div className="text-center">
                            <p className="font-bold text-gray-800 text-sm uppercase mb-16">Người lập báo cáo</p>
                            <p className="font-bold text-gray-800 text-lg">{CURRENT_REPORT.supervisor}</p>
                        </div>
                        <div className="text-center">
                            <p className="font-bold text-gray-800 text-sm uppercase mb-16">Người nhận bàn giao</p>
                            <div className="w-32 h-px bg-gray-300 mx-auto"></div>
                        </div>
                    </div>

                </div>
            </div>
        </div>

      </div>
    </div>
  );
};
