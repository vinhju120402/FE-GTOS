
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, Plus, Save, Trash2, Ship, Anchor, Calendar, 
  ChevronDown, Filter, MoreHorizontal, Maximize2, 
  MapPin, Clock, Truck, User, ArrowRight, LayoutGrid,
  CheckCircle2, AlertCircle, FileText, Image as ImageIcon,
  MoveUp, MoveDown, Globe, Map as MapIcon, Link as LinkIcon,
  LayoutList, BarChart3, CheckSquare, X, History, RefreshCcw,
  Sparkles, Play, LogOut, AlertTriangle, ArrowLeftRight,
  CalendarDays, ChevronRight, ChevronsRight, Timer,
  Ruler, Scale, Info, Layers, GanttChart, Activity,
  PlayCircle, PauseCircle, StopCircle, UserCog, Users,
  PenTool, Eye, Box, Move, GripVertical, Check,
  List
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';

interface OperationPlanProps {
  viewId: string;
}

// --- CONSTANTS FOR VALIDATION ---
const BERTH_SPECS: Record<string, { name: string, type: string, maxLoa: number, maxDraft: number, maxDwt: number, depth: number, status: 'Operational' | 'Maintenance' }> = {
    'B1': { name: 'Bến 1', type: 'Hàng rời', maxLoa: 230, maxDraft: 12.0, maxDwt: 50000, depth: 13.5, status: 'Operational' },
    'B2': { name: 'Bến 2', type: 'Tổng hợp', maxLoa: 160, maxDraft: 8.5, maxDwt: 30000, depth: 9.0, status: 'Operational' },
    'B3': { name: 'Bến 3', type: 'Container', maxLoa: 200, maxDraft: 10.5, maxDwt: 40000, depth: 11.0, status: 'Maintenance' },
};

// --- SUB-COMPONENTS FOR SPECIFIC SCREENS ---

// 1. KẾ HOẠCH BÃI (YARD PLAN) - REDESIGNED INTERACTIVE DRAG & DROP
const YardPlanView = () => {
  // --- MOCK DATA ---
  const VESSELS = [
    { id: 'v1', name: 'MV. GLORY STAR (V.2506)' },
    { id: 'v2', name: 'MV. OCEAN DRAGON (V.2201)' },
  ];

  const INITIAL_CARGO = [
    { id: 'c1', name: 'Than đá (Coal)', weight: 500, units: 1, hold: 'H1', status: 'pending', color: 'bg-gray-800' },
    { id: 'c2', name: 'Thép cuộn (Coils)', weight: 120, units: 20, hold: 'H2', status: 'pending', color: 'bg-blue-600' },
    { id: 'c3', name: 'Thép tấm (Plate)', weight: 300, units: 15, hold: 'H2', status: 'pending', color: 'bg-blue-500' },
    { id: 'c4', name: 'Gỗ dăm (Wood)', weight: 450, units: 1, hold: 'H3', status: 'pending', color: 'bg-amber-600' },
    { id: 'c5', name: 'Phân bón (Fert)', weight: 200, units: 4000, hold: 'H4', status: 'pending', color: 'bg-green-600' },
  ];

  const INITIAL_SLOTS = Array.from({ length: 24 }).map((_, i) => ({
    id: `slot-${i + 1}`,
    code: `${String.fromCharCode(65 + Math.floor(i / 6))}${String(i % 6 + 1).padStart(2, '0')}`,
    status: i === 3 || i === 14 ? 'occupied' : (i === 23 ? 'locked' : 'empty') as 'empty' | 'occupied' | 'locked',
    cargo: i === 3 ? { name: 'Than đá', weight: 2000 } : (i === 14 ? { name: 'Cát', weight: 1500 } : null)
  }));

  // --- STATE ---
  const [selectedVessel, setSelectedVessel] = useState(VESSELS[0].id);
  const [cargoList, setCargoList] = useState(INITIAL_CARGO);
  const [slots, setSlots] = useState(INITIAL_SLOTS);
  
  // Drag & Drop State
  const [draggingItem, setDraggingItem] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  
  // Confirmation State
  const [pendingAllocation, setPendingAllocation] = useState<{ cargoId: string, slotId: string } | null>(null);

  // --- HANDLERS ---

  const handleDragStart = (e: React.DragEvent, cargoId: string) => {
    e.dataTransfer.setData('cargoId', cargoId);
    e.dataTransfer.effectAllowed = 'copyMove';
    setDraggingItem(cargoId);
  };

  const handleDragOver = (e: React.DragEvent, slotId: string, status: string) => {
    e.preventDefault(); // Necessary to allow dropping
    if (status !== 'empty') return;
    setDragOverSlot(slotId);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if we are actually leaving the slot, simplified for this demo
    // Ideally check relatedTarget
  };

  const handleDrop = (e: React.DragEvent, slotId: string, status: string) => {
    e.preventDefault();
    setDraggingItem(null);
    setDragOverSlot(null);

    if (status !== 'empty') return;

    const cargoId = e.dataTransfer.getData('cargoId');
    if (cargoId) {
      setPendingAllocation({ cargoId, slotId });
    }
  };

  const confirmAllocation = () => {
    if (!pendingAllocation) return;

    const { cargoId, slotId } = pendingAllocation;
    const cargo = cargoList.find(c => c.id === cargoId);

    // Update Slots
    setSlots(prev => prev.map(s => s.id === slotId ? { 
        ...s, 
        status: 'occupied', 
        cargo: { name: cargo?.name || '', weight: cargo?.weight || 0 } 
    } : s));

    // Update Cargo List (Mark as allocated or reduce qty - simplified here to remove from list)
    setCargoList(prev => prev.filter(c => c.id !== cargoId));

    setPendingAllocation(null);
  };

  const cancelAllocation = () => {
    setPendingAllocation(null);
  };

  const pendingCargo = pendingAllocation ? cargoList.find(c => c.id === pendingAllocation.cargoId) : null;
  const pendingSlot = pendingAllocation ? slots.find(s => s.id === pendingAllocation.slotId) : null;

  return (
    <div className="flex h-full bg-[#F0F4F8] overflow-hidden">
      
      {/* COLUMN 1: SOURCE (25%) */}
      <div className="w-[300px] flex flex-col bg-white border-r border-gray-200 z-10 shadow-sm">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 bg-gray-50">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Chọn Tàu & Hàng</label>
            <div className="relative">
                <select 
                    value={selectedVessel} 
                    onChange={(e) => setSelectedVessel(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-blue-900 bg-white shadow-sm focus:border-blue-500 outline-none appearance-none"
                >
                    {VESSELS.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
                <Ship size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none" />
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
        </div>

        {/* Filter */}
        <div className="px-4 py-2 flex gap-2 border-b border-gray-100">
            <input placeholder="Lọc mã hàng..." className="flex-1 text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-blue-400" />
            <button className="bg-gray-100 p-1.5 rounded text-gray-500 hover:bg-gray-200"><Filter size={14}/></button>
        </div>

        {/* Cargo List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFBFC]">
            {cargoList.length === 0 ? (
                <div className="text-center py-10 text-gray-400 text-sm">Đã xếp hết hàng</div>
            ) : (
                cargoList.map(item => (
                    <div 
                        key={item.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item.id)}
                        className={`bg-white p-3 rounded-lg border border-gray-200 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md hover:border-blue-300 transition-all group relative overflow-hidden
                            ${pendingAllocation?.cargoId === item.id ? 'opacity-50 ring-2 ring-orange-400' : ''}
                        `}
                    >
                        {/* Drag Handle */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 group-hover:w-1.5 transition-all"></div>
                        
                        <div className="flex justify-between items-start mb-2 pl-2">
                            <h4 className="font-bold text-gray-700 text-sm">{item.name}</h4>
                            <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{item.hold}</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 pl-2">
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <Box size={12} className="text-blue-400" />
                                <span>{item.units} pcs</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <Scale size={12} className="text-orange-400" />
                                <span>{item.weight} T</span>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* COLUMN 2: YARD MAP (50%) */}
      <div className="flex-1 flex flex-col relative bg-[#F0F4F8]">
         {/* Map Toolbar */}
         <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
             <h2 className="font-bold text-gray-800 flex items-center gap-2">
                 <MapIcon size={18} className="text-blue-600"/> Sơ Đồ Bãi (Yard Map)
             </h2>
             <div className="flex items-center gap-4">
                 <div className="flex items-center gap-1.5 text-xs">
                     <div className="w-3 h-3 bg-white border border-gray-300 rounded-sm"></div> Trống
                     <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded-sm ml-2"></div> Có hàng
                     <div className="w-3 h-3 bg-red-50 border border-red-200 rounded-sm ml-2 relative overflow-hidden">
                        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.1)_25%,rgba(0,0,0,0.1)_50%,transparent_50%,transparent_75%,rgba(0,0,0,0.1)_75%,rgba(0,0,0,0.1)_100%)] bg-[length:4px_4px]"></div>
                     </div> Khóa
                 </div>
                 <div className="h-4 w-px bg-gray-300"></div>
                 <div className="relative">
                     <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"/>
                     <input className="pl-7 pr-3 py-1 text-xs border border-gray-300 rounded-full focus:outline-none focus:border-blue-500 w-32" placeholder="Tìm vị trí..." />
                 </div>
             </div>
         </div>

         {/* Map Grid */}
         <div className="flex-1 p-6 overflow-auto flex items-center justify-center">
             <div className="grid grid-cols-4 md:grid-cols-6 gap-4 w-full max-w-5xl">
                 {slots.map((slot) => {
                     const isDragOver = dragOverSlot === slot.id;
                     const isTarget = pendingAllocation?.slotId === slot.id;
                     const isOccupied = slot.status === 'occupied';
                     const isLocked = slot.status === 'locked';

                     return (
                         <div 
                            key={slot.id}
                            onDragOver={(e) => handleDragOver(e, slot.id, slot.status)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, slot.id, slot.status)}
                            className={`
                                relative aspect-square rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center p-2
                                ${isDragOver ? 'bg-green-50 border-green-500 scale-105 shadow-lg z-10' : ''}
                                ${isTarget ? 'bg-orange-50 border-orange-400 ring-4 ring-orange-100 scale-100 z-10' : ''}
                                ${isOccupied && !isTarget ? 'bg-blue-50 border-blue-200 hover:border-blue-400' : ''}
                                ${isLocked ? 'bg-gray-100 border-gray-200 opacity-70 cursor-not-allowed' : ''}
                                ${!isOccupied && !isLocked && !isDragOver && !isTarget ? 'bg-white border-dashed border-gray-300 hover:border-blue-300 text-gray-400 hover:bg-blue-50/50' : ''}
                            `}
                         >  
                            {/* Grid Pattern for locked slots */}
                            {isLocked && <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.05)_25%,rgba(0,0,0,0.05)_50%,transparent_50%,transparent_75%,rgba(0,0,0,0.05)_75%,rgba(0,0,0,0.05)_100%)] bg-[length:10px_10px] pointer-events-none rounded-lg"></div>}

                            <span className={`text-xs font-bold mb-1 ${isOccupied ? 'text-blue-700' : 'text-inherit'}`}>{slot.code}</span>
                            
                            {isOccupied && (
                                <div className="text-center w-full">
                                    <div className="w-8 h-8 mx-auto bg-blue-200 text-blue-600 rounded-full flex items-center justify-center mb-1">
                                        <Box size={16} />
                                    </div>
                                    <div className="text-[10px] font-medium text-blue-800 truncate px-1 w-full">{slot.cargo?.name}</div>
                                    <div className="text-[9px] text-blue-500">{slot.cargo?.weight} T</div>
                                </div>
                            )}

                            {!isOccupied && !isLocked && (
                                <Plus size={20} className={`opacity-20 ${isDragOver ? 'opacity-50 text-green-600 scale-125' : ''} transition-all`} />
                            )}

                            {isTarget && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center shadow-sm animate-bounce">
                                    <ArrowLeftRight size={12} />
                                </div>
                            )}
                         </div>
                     )
                 })}
             </div>
         </div>
      </div>

      {/* COLUMN 3: DETAILS & CONFIRMATION (25%) */}
      <div className={`w-[300px] bg-white border-l border-gray-200 z-10 shadow-xl transition-transform duration-300 flex flex-col ${pendingAllocation ? 'translate-x-0' : 'translate-x-full absolute right-0 top-0 bottom-0'}`}>
         
         <div className="bg-orange-50 border-b border-orange-100 p-4 flex items-center gap-2">
             <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                 <CheckSquare size={18} />
             </div>
             <div>
                 <h3 className="font-bold text-orange-800 text-sm">Xác nhận gán bãi</h3>
                 <p className="text-[10px] text-orange-600">Vui lòng kiểm tra thông tin</p>
             </div>
         </div>

         <div className="flex-1 p-6 space-y-6 overflow-y-auto">
             
             {/* Visual Connector */}
             <div className="flex items-center justify-between text-gray-400 px-4">
                 <div className="flex flex-col items-center gap-1">
                     <div className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center bg-white shadow-sm">
                         <Box size={20} className="text-blue-500"/>
                     </div>
                     <span className="text-[10px] font-bold">Hàng hóa</span>
                 </div>
                 <div className="flex-1 border-t-2 border-dashed border-gray-200 mx-2 relative">
                     <ArrowRight size={14} className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-300" />
                 </div>
                 <div className="flex flex-col items-center gap-1">
                     <div className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center bg-white shadow-sm">
                         <MapPin size={20} className="text-orange-500"/>
                     </div>
                     <span className="text-[10px] font-bold">Vị trí</span>
                 </div>
             </div>

             {/* Details Cargo */}
             <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                 <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 border-b border-gray-200 pb-1">Hàng hóa</h4>
                 <div className="space-y-2">
                     <div className="flex justify-between">
                         <span className="text-sm text-gray-600">Tên hàng:</span>
                         <span className="text-sm font-bold text-gray-800 text-right">{pendingCargo?.name}</span>
                     </div>
                     <div className="flex justify-between">
                         <span className="text-sm text-gray-600">Trọng lượng:</span>
                         <span className="text-sm font-bold text-blue-600">{pendingCargo?.weight} Tấn</span>
                     </div>
                     <div className="flex justify-between">
                         <span className="text-sm text-gray-600">Số lượng:</span>
                         <span className="text-sm font-bold text-gray-800">{pendingCargo?.units}</span>
                     </div>
                     <div className="flex justify-between">
                         <span className="text-sm text-gray-600">Hầm:</span>
                         <span className="text-xs font-bold bg-gray-200 px-2 rounded text-gray-700">{pendingCargo?.hold}</span>
                     </div>
                 </div>
             </div>

             {/* Details Slot */}
             <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                 <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 border-b border-gray-200 pb-1">Vị trí đích</h4>
                 <div className="space-y-2">
                     <div className="flex justify-between items-center">
                         <span className="text-sm text-gray-600">Mã vị trí:</span>
                         <span className="text-xl font-black text-orange-600 bg-orange-100 px-3 py-1 rounded-lg">{pendingSlot?.code}</span>
                     </div>
                     <div className="flex justify-between">
                         <span className="text-sm text-gray-600">Khu vực:</span>
                         <span className="text-sm font-bold text-gray-800">Khu A - Bãi Rời</span>
                     </div>
                 </div>
             </div>

         </div>

         {/* Footer Actions */}
         <div className="p-4 border-t border-gray-100 bg-gray-50 space-y-3">
             <button 
                onClick={confirmAllocation}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-md shadow-green-200 transition-all flex items-center justify-center gap-2"
             >
                 <Check size={18} /> Xác nhận gán
             </button>
             <button 
                onClick={cancelAllocation}
                className="w-full py-3 bg-white border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-xl font-bold transition-all"
             >
                 Hủy bỏ
             </button>
         </div>

      </div>

    </div>
  );
};

// 2. ĐỊNH NGHĨA TÀU (VESSEL DEFINITION)
const VesselDefinitionView = () => {
    // REALISTIC MOCK DATA
    const MOCK_VESSELS = [
        {id:1, code:'GLSTR', name:'MV. GLORY STAR', type:'Bulk Carrier', country:'Panama', imo:'9345678', callSign:'3FQA2', loa:189.99, beam:32.26, draft:11.5, dwt:56000, grt:31000, holds: 5},
        {id:2, code:'OCDR', name:'MV. OCEAN DRAGON', type:'General Cargo', country:'Vietnam', imo:'9567812', callSign:'3WBC', loa:136.4, beam:20.2, draft:8.5, dwt:12500, grt:8600, holds: 3},
        {id:3, code:'PCGR', name:'MV. PACIFIC GRACE', type:'Wood Chip Carrier', country:'Liberia', imo:'9778893', callSign:'D5KL3', loa:199.9, beam:32.24, draft:10.8, dwt:49500, grt:38000, holds: 6},
        {id:4, code:'VNSUN', name:'MV. VIET SUN 09', type:'Container Ship', country:'Vietnam', imo:'9334567', callSign:'XJ45L', loa:145.0, beam:24.0, draft:9.2, dwt:15000, grt:10500, holds: 0},
    ];

    const [vessels, setVessels] = useState(MOCK_VESSELS);
    const [selectedId, setSelectedId] = useState<number | null>(MOCK_VESSELS[0].id);
    const [formData, setFormData] = useState(MOCK_VESSELS[0]);
    const [activeTab, setActiveTab] = useState<'info' | 'call' | 'realtime'>('info');

    // Handle row selection
    const handleSelectRow = (vessel: any) => {
        setSelectedId(vessel.id);
        setFormData(vessel);
        setActiveTab('info'); // Reset to info tab on switch
    };

    const handleAddNew = () => {
        const newVessel = {
            id: Date.now(),
            code: 'NEW',
            name: 'New Vessel',
            type: 'Bulk Carrier',
            country: 'Vietnam',
            imo: '',
            callSign: '',
            loa: 0,
            beam: 0,
            draft: 0,
            dwt: 0,
            grt: 0,
            holds: 0
        };
        setVessels(prev => [...prev, newVessel]);
        setSelectedId(newVessel.id);
        setFormData(newVessel);
        setActiveTab('info');
    };

    // --- SUB-COMPONENTS FOR TABS ---

    const GeneralInfoTab = () => (
        <div className="space-y-8 animate-fade-in">
             {/* 1. BẢNG TỔNG HỢP (GRID SUMMARY) */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-blue-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-blue-800 uppercase text-sm flex items-center gap-2">
                        <List size={18} className="text-blue-600"/> Bảng Tổng Hợp Đội Tàu (Fleet Summary)
                    </h3>
                    <div className="text-xs text-gray-500 font-medium">Tổng số: <span className="font-bold text-gray-800">{vessels.length}</span></div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                        <thead className="bg-gray-100 text-gray-600 font-semibold text-xs uppercase">
                            <tr>
                                <th className="px-4 py-3 border-b border-gray-200 min-w-[150px]">Tên tàu</th>
                                <th className="px-4 py-3 border-b border-gray-200">Mã</th>
                                <th className="px-4 py-3 border-b border-gray-200">Loại</th>
                                <th className="px-4 py-3 border-b border-gray-200">Quốc gia</th>
                                <th className="px-4 py-3 border-b border-gray-200">Call Sign</th>
                                <th className="px-4 py-3 border-b border-gray-200">IMO</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-right">LOA (m)</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-right">Beam (m)</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-right">Draft (m)</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-center">Hầm</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-right">GRT (T)</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-right">DWT (T)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {vessels.map((v, idx) => (
                                <tr key={v.id} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="px-4 py-3 font-bold text-gray-800">{v.name}</td>
                                    <td className="px-4 py-3 text-blue-600 font-medium">{v.code}</td>
                                    <td className="px-4 py-3">{v.type}</td>
                                    <td className="px-4 py-3 text-gray-600">{v.country}</td>
                                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{v.callSign}</td>
                                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{v.imo}</td>
                                    <td className="px-4 py-3 text-right">{v.loa}</td>
                                    <td className="px-4 py-3 text-right">{v.beam}</td>
                                    <td className="px-4 py-3 text-right">{v.draft}</td>
                                    <td className="px-4 py-3 text-center">{v.holds > 0 ? v.holds : '-'}</td>
                                    <td className="px-4 py-3 text-right">{v.grt.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-right font-bold text-gray-700">{v.dwt.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
             </div>

             {/* 2. BẢNG CHI TIẾT RIÊNG (INDIVIDUAL SPECS) */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {vessels.map(v => (
                    <div key={`detail-${v.id}`} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                        {/* Card Header */}
                        <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                                    {v.code.substring(0, 2)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 text-sm">{v.name}</h4>
                                    <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">{v.type}</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-1.5 text-gray-400 hover:text-blue-600 bg-white border border-gray-200 rounded hover:bg-blue-50 transition-colors" title="Chỉnh sửa">
                                    <PenTool size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Specs Grid */}
                        <div className="p-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">Quốc tịch (Flag)</span>
                                <span className="font-medium text-gray-800">{v.country}</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">Mã hiệu (Call Sign)</span>
                                <span className="font-medium text-gray-800">{v.callSign}</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">IMO Number</span>
                                <span className="font-medium text-gray-800">{v.imo}</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">Chiều dài (LOA)</span>
                                <span className="font-medium text-gray-800">{v.loa} m</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">Chiều rộng (Beam)</span>
                                <span className="font-medium text-gray-800">{v.beam} m</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">Mớn nước (Draft)</span>
                                <span className="font-medium text-gray-800">{v.draft} m</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">Số hầm (Holds)</span>
                                <span className="font-medium text-gray-800">{v.holds > 0 ? v.holds : 'N/A'}</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-100 pb-1">
                                <span className="text-gray-500 text-xs">Tổng dung tích (GRT)</span>
                                <span className="font-medium text-gray-800">{v.grt.toLocaleString()} T</span>
                            </div>
                            <div className="col-span-2 flex justify-between bg-blue-50/50 p-2 rounded border border-blue-100 mt-2">
                                <span className="text-blue-700 text-xs font-bold uppercase">Trọng tải (DWT)</span>
                                <span className="font-bold text-blue-800">{v.dwt.toLocaleString()} Tấn</span>
                            </div>
                        </div>
                    </div>
                ))}
             </div>
        </div>
    );

    const VesselCallTab = () => {
        // Mock Activity
        const activities = [
            { id: 1, action: 'Neo đậu (Anchoring)', hold: '--', start: '08:00 12/12', end: '09:00 12/12', note: 'Chờ hoa tiêu' },
            { id: 2, action: 'Cập cầu (Berthing)', hold: '--', start: '09:30 12/12', end: '10:30 12/12', note: 'Bến B1' },
            { id: 3, action: 'Mở hầm hàng (Opening)', hold: 'Hold 1', start: '10:45 12/12', end: '11:15 12/12', note: '' },
            { id: 4, action: 'Bốc hàng (Discharging)', hold: 'Hold 1', start: '11:15 12/12', end: 'Đang làm', note: 'Crane 01, 02' },
        ];

        // Mock Production Data
        const prodData = [
            { name: 'Hold 1', Plan: 5000, Actual: 4200 },
            { name: 'Hold 2', Plan: 6000, Actual: 1500 },
            { name: 'Hold 3', Plan: 4500, Actual: 0 },
            { name: 'Hold 4', Plan: 5500, Actual: 0 },
            { name: 'Hold 5', Plan: 4000, Actual: 0 },
        ];
        
        // Equipment Stats
        const eqpStats = [
            { id: 'C01', name: 'Crane 01', hours: 4.5, tons: 1200, downtime: 0, reason: '--' },
            { id: 'C02', name: 'Crane 02', hours: 4.2, tons: 1100, downtime: 15, reason: 'Chờ xe' },
            { id: 'HT01', name: 'Phễu 01', hours: 8.0, tons: 2300, downtime: 0, reason: '--' },
        ];

        return (
            <div className="grid grid-cols-12 gap-6 animate-fade-in">
                {/* Summary Cards */}
                <div className="col-span-12 grid grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                        <div className="text-xs text-gray-400 font-bold uppercase mb-1">Thời gian khai thác</div>
                        <div className="text-2xl font-bold text-gray-800">12.5 <span className="text-sm font-medium">Giờ</span></div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                        <div className="text-xs text-gray-400 font-bold uppercase mb-1">Tổng sản lượng</div>
                        <div className="text-2xl font-bold text-green-600">5,700 <span className="text-sm font-medium">Tấn</span></div>
                    </div>
                     <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                        <div className="text-xs text-gray-400 font-bold uppercase mb-1">Dừng do thời tiết</div>
                        <div className="text-2xl font-bold text-blue-500">0 <span className="text-sm font-medium">Phút</span></div>
                    </div>
                     <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                        <div className="text-xs text-gray-400 font-bold uppercase mb-1">Dừng kỹ thuật</div>
                        <div className="text-2xl font-bold text-red-500">15 <span className="text-sm font-medium">Phút</span></div>
                    </div>
                </div>

                {/* Left: Production Chart */}
                <div className="col-span-12 lg:col-span-7 bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-blue-500"/> Sản lượng theo Hầm (Kế hoạch vs Thực tế)</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={prodData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <RechartsTooltip cursor={{fill: 'transparent'}} />
                                <Legend />
                                <Bar dataKey="Actual" fill="#10B981" radius={[4, 4, 0, 0]} name="Thực tế" />
                                <Bar dataKey="Plan" fill="#E5E7EB" radius={[4, 4, 0, 0]} name="Kế hoạch" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-sm text-left">
                             <thead className="bg-gray-50 text-gray-600 font-bold">
                                 <tr>
                                     <th className="px-3 py-2">Hold</th>
                                     <th className="px-3 py-2 text-right">Kế hoạch</th>
                                     <th className="px-3 py-2 text-right">Thực tế</th>
                                     <th className="px-3 py-2 text-right">Độ lệch</th>
                                 </tr>
                             </thead>
                             <tbody className="divide-y divide-gray-100">
                                 {prodData.map(d => (
                                     <tr key={d.name}>
                                         <td className="px-3 py-2 font-medium">{d.name}</td>
                                         <td className="px-3 py-2 text-right text-gray-500">{d.Plan.toLocaleString()}</td>
                                         <td className="px-3 py-2 text-right font-bold text-green-600">{d.Actual.toLocaleString()}</td>
                                         <td className="px-3 py-2 text-right text-xs">
                                             {d.Plan > 0 ? Math.round((d.Actual/d.Plan)*100) : 0}%
                                         </td>
                                     </tr>
                                 ))}
                             </tbody>
                        </table>
                    </div>
                </div>

                {/* Right: Activity & Equipment */}
                <div className="col-span-12 lg:col-span-5 space-y-6">
                    {/* Activity Timeline */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><History size={18} className="text-orange-500"/> Nhật ký hoạt động</h3>
                        <div className="space-y-3 relative">
                            {/* Vertical Line */}
                            <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-100"></div>
                            {activities.map(act => (
                                <div key={act.id} className="relative pl-6">
                                    <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-blue-100 border-2 border-blue-500"></div>
                                    <div className="flex justify-between items-start">
                                        <span className="text-sm font-bold text-gray-800">{act.action}</span>
                                        <span className="text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">{act.hold}</span>
                                    </div>
                                    <div className="text-xs text-gray-500 mt-0.5 flex gap-2">
                                        <span>{act.start}</span> <ArrowRight size={10} className="mt-0.5"/> <span>{act.end}</span>
                                    </div>
                                    {act.note && <div className="text-xs text-gray-400 italic mt-0.5">{act.note}</div>}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Equipment Usage */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                         <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Truck size={18} className="text-purple-500"/> Thiết bị sử dụng</h3>
                         <table className="w-full text-xs text-left">
                             <thead className="bg-gray-50 text-gray-600">
                                 <tr>
                                     <th className="px-2 py-1.5">Thiết bị</th>
                                     <th className="px-2 py-1.5 text-right">Giờ</th>
                                     <th className="px-2 py-1.5 text-right">Tấn</th>
                                     <th className="px-2 py-1.5 text-right">Dừng (p)</th>
                                 </tr>
                             </thead>
                             <tbody className="divide-y divide-gray-100">
                                 {eqpStats.map(eq => (
                                     <tr key={eq.id}>
                                         <td className="px-2 py-1.5 font-medium">{eq.name}</td>
                                         <td className="px-2 py-1.5 text-right">{eq.hours}</td>
                                         <td className="px-2 py-1.5 text-right font-bold">{eq.tons}</td>
                                         <td className={`px-2 py-1.5 text-right ${eq.downtime > 0 ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
                                             {eq.downtime}
                                         </td>
                                     </tr>
                                 ))}
                             </tbody>
                         </table>
                    </div>
                </div>

                {/* Recommendations */}
                <div className="col-span-12 bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                    <h3 className="font-bold text-gray-800 mb-2">Kiến nghị / Ghi chú chuyến tàu</h3>
                    <textarea className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:border-blue-500 outline-none h-20" placeholder="Nhập ghi chú quan trọng, sự cố hoặc đề xuất cho chuyến sau..."></textarea>
                </div>
            </div>
        );
    };

    const RealtimeStatusTab = () => {
        // Mock Realtime Data
        const [currentStatus, setCurrentStatus] = useState<'WAITING' | 'WORKING' | 'PAUSED' | 'COMPLETED'>('WORKING');
        
        const milestones = [
            { id: 'ETA', label: 'ETA', time: '12/12 08:00', status: 'done' },
            { id: 'ATA', label: 'Neo', time: '12/12 08:30', status: 'done' },
            { id: 'BERTH', label: 'Cập cầu', time: '12/12 09:30', status: 'done' },
            { id: 'START', label: 'Bắt đầu', time: '12/12 11:15', status: 'done' },
            { id: 'END', label: 'Kết thúc', time: '--', status: 'pending' },
            { id: 'DEP', label: 'Rời cảng', time: '--', status: 'pending' },
        ];

        // Productivity Last 6 Hours
        const productivityData = [
            { time: '08:00', rate: 0 },
            { time: '09:00', rate: 0 },
            { time: '10:00', rate: 0 },
            { time: '11:00', rate: 150 },
            { time: '12:00', rate: 450 },
            { time: '13:00', rate: 420 },
        ];

        const getStatusColor = () => {
            switch(currentStatus) {
                case 'WAITING': return 'bg-yellow-500';
                case 'WORKING': return 'bg-green-500';
                case 'PAUSED': return 'bg-red-500';
                case 'COMPLETED': return 'bg-blue-500';
                default: return 'bg-gray-400';
            }
        };

        const getStatusLabel = () => {
             switch(currentStatus) {
                case 'WAITING': return 'ĐANG CHỜ';
                case 'WORKING': return 'ĐANG LÀM HÀNG';
                case 'PAUSED': return 'TẠM DỪNG';
                case 'COMPLETED': return 'HOÀN THÀNH';
                default: return 'KHÔNG XÁC ĐỊNH';
            }
        };

        return (
            <div className="grid grid-cols-12 gap-6 animate-fade-in">
                {/* 1. Big Status Badge & Milestones */}
                <div className="col-span-12 bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-center gap-8">
                    {/* Status Badge */}
                    <div className={`w-40 h-40 rounded-full flex flex-col items-center justify-center text-white shadow-lg ${getStatusColor()} shrink-0 ring-4 ring-offset-2 ring-gray-100`}>
                        <Activity size={32} className="mb-1 animate-pulse" />
                        <span className="text-sm font-medium opacity-90">Trạng thái</span>
                        <span className="text-xl font-black text-center leading-tight px-2">{getStatusLabel()}</span>
                    </div>

                    {/* Milestones Stepper */}
                    <div className="flex-1 w-full">
                        <div className="flex justify-between items-center relative">
                            {/* Connector Line */}
                            <div className="absolute left-0 right-0 top-3 h-1 bg-gray-100 -z-0"></div>
                            
                            {milestones.map((m, i) => (
                                <div key={m.id} className="flex flex-col items-center relative z-10">
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 mb-2 
                                        ${m.status === 'done' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300 text-gray-300'}
                                    `}>
                                        {m.status === 'done' ? <CheckCircle2 size={14} /> : <div className="w-2 h-2 rounded-full bg-gray-200"></div>}
                                    </div>
                                    <span className={`text-xs font-bold ${m.status === 'done' ? 'text-gray-800' : 'text-gray-400'}`}>{m.label}</span>
                                    <span className="text-[10px] text-gray-500 mt-0.5 font-mono">{m.time}</span>
                                </div>
                            ))}
                        </div>

                        {/* Control Buttons if Active */}
                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                             {currentStatus === 'WORKING' && (
                                <button onClick={() => setCurrentStatus('PAUSED')} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 font-bold text-sm">
                                    <PauseCircle size={16}/> Tạm dừng
                                </button>
                             )}
                             {currentStatus === 'PAUSED' && (
                                <button onClick={() => setCurrentStatus('WORKING')} className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 border border-green-200 rounded-lg hover:bg-green-100 font-bold text-sm">
                                    <PlayCircle size={16}/> Tiếp tục
                                </button>
                             )}
                             <button onClick={() => setCurrentStatus('COMPLETED')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-sm shadow-md">
                                <StopCircle size={16}/> Kết thúc
                             </button>
                        </div>
                    </div>
                </div>

                {/* 2. Realtime Productivity Chart */}
                <div className="col-span-12 lg:col-span-8 bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                     <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Activity size={18} className="text-blue-500"/> Năng suất làm hàng (Tấn/Giờ)</h3>
                        <div className="flex items-center gap-2 text-xs">
                             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Live update
                        </div>
                     </div>
                     <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={productivityData}>
                                <defs>
                                    <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="time" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <RechartsTooltip />
                                <Area type="monotone" dataKey="rate" stroke="#3B82F6" fillOpacity={1} fill="url(#colorRate)" name="Năng suất (T/h)" />
                            </AreaChart>
                        </ResponsiveContainer>
                     </div>
                </div>

                {/* 3. Downtime / Active Status */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    {currentStatus === 'PAUSED' ? (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-5">
                             <h3 className="text-red-700 font-bold text-lg flex items-center gap-2 mb-2"><AlertCircle size={20}/> TÀU ĐANG TẠM DỪNG</h3>
                             <div className="space-y-3">
                                <div>
                                    <label className="text-xs font-bold text-red-500 uppercase">Lý do</label>
                                    <div className="text-gray-800 font-medium">Thời tiết xấu (Mưa lớn)</div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-red-500 uppercase">Thời gian dừng</label>
                                    <div className="text-3xl font-mono font-bold text-red-600">00:45:12</div>
                                </div>
                                <button className="w-full py-2 bg-white border border-red-300 text-red-600 font-bold rounded shadow-sm hover:bg-red-50">Cập nhật lý do</button>
                             </div>
                        </div>
                    ) : (
                         <div className="bg-green-50 border border-green-200 rounded-xl p-5">
                             <h3 className="text-green-700 font-bold text-lg flex items-center gap-2 mb-4"><CheckCircle2 size={20}/> THIẾT BỊ ĐANG HOẠT ĐỘNG</h3>
                             <ul className="space-y-3">
                                 {[
                                     {name: 'Cẩu 01', status: 'OK', load: '85%'},
                                     {name: 'Cẩu 02', status: 'OK', load: '90%'},
                                     {name: 'Băng tải T1', status: 'OK', load: '100%'}
                                 ].map((item, idx) => (
                                     <li key={idx} className="flex justify-between items-center bg-white p-2 rounded border border-green-100">
                                         <span className="font-bold text-gray-700 text-sm">{item.name}</span>
                                         <div className="flex gap-3 text-xs">
                                             <span className="text-gray-500">Tải: {item.load}</span>
                                             <span className="text-green-600 font-bold bg-green-100 px-1.5 rounded">{item.status}</span>
                                         </div>
                                     </li>
                                 ))}
                             </ul>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
      <div className="flex flex-col h-full bg-[#F0F4F8] overflow-hidden">
        {/* Top: Vessel Selection (Master) - Collapsible or Compact */}
        <div className="bg-white border-b border-gray-200 p-4 shrink-0 shadow-sm z-20">
             <div className="flex items-center justify-between mb-2">
                 <h2 className="text-lg font-bold text-[#0F1B3D] flex items-center gap-2">
                     <Ship size={20} className="text-blue-600"/> Định Nghĩa & Quản Lý Tàu
                 </h2>
                 <div className="flex items-center gap-2">
                     <span className="text-xs text-gray-500 font-medium hidden md:inline">Đang chọn:</span>
                     <div className="px-3 py-1 bg-blue-50 text-blue-700 font-bold rounded-full text-sm border border-blue-100 flex items-center gap-2">
                         {formData.name} <span className="text-blue-400 font-normal">({formData.code})</span>
                     </div>
                 </div>
             </div>
             
             {/* Horizontal Vessel Scroll List */}
             <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                 {vessels.map(v => (
                     <button 
                        key={v.id}
                        onClick={() => handleSelectRow(v)}
                        className={`flex flex-col items-start min-w-[180px] p-3 rounded-lg border transition-all text-left
                            ${selectedId === v.id 
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-105' 
                                : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                            }
                        `}
                     >
                         <div className="font-bold text-sm truncate w-full">{v.name}</div>
                         <div className={`text-xs mt-1 ${selectedId === v.id ? 'text-blue-100' : 'text-gray-500'}`}>{v.code} | {v.dwt.toLocaleString()} DWT</div>
                     </button>
                 ))}
                 <button onClick={handleAddNew} className="flex flex-col items-center justify-center min-w-[50px] rounded-lg border border-dashed border-gray-300 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                     <Plus size={20} />
                 </button>
             </div>
        </div>

        {/* Middle: Tabs */}
        <div className="bg-white border-b border-gray-200 px-6 pt-2 shrink-0">
             <div className="flex gap-6">
                 {[
                     { id: 'info', label: 'Thông tin chung', icon: Info },
                     { id: 'call', label: '1. Quản lý hồ sơ tàu', icon: History },
                     { id: 'realtime', label: '2. Cập nhật trạng thái tàu', icon: Activity }
                 ].map(tab => (
                     <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 pb-3 border-b-2 transition-all font-medium text-sm
                            ${activeTab === tab.id 
                                ? 'border-blue-600 text-blue-600' 
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                            }
                        `}
                     >
                         <tab.icon size={16} /> {tab.label}
                     </button>
                 ))}
             </div>
        </div>

        {/* Bottom: Tab Content Area */}
        <div className="flex-1 overflow-auto p-6 bg-[#F0F4F8]">
            {activeTab === 'info' && <GeneralInfoTab />}
            {activeTab === 'call' && <VesselCallTab />}
            {activeTab === 'realtime' && <RealtimeStatusTab />}
        </div>
      </div>
    );
};

// 3. QUẢN LÝ KẾ HOẠCH CẦU BẾN (BERTH OPERATIONS)
const BerthOperationsView = () => {
    // --- STATE ---
    const [activeView, setActiveView] = useState<'monitor' | 'register' | 'actual'>('monitor');
    const [selectedVesselId, setSelectedVesselId] = useState<number | null>(null);

    // Mock Data
    const [schedule, setSchedule] = useState([
        { id: 1, vessel: 'MV. GLORY STAR', berth: 'B1', eta: '2025-12-12 08:00', etb: '2025-12-12 09:30', etd: '2025-12-15 18:00', status: 'At Berth', color: 'bg-blue-600', bittStart: 10, bittEnd: 25 },
        { id: 2, vessel: 'MV. OCEAN DRAGON', berth: 'B2', eta: '2025-12-13 14:00', etb: '2025-12-13 15:30', etd: '2025-12-14 20:00', status: 'Incoming', color: 'bg-orange-500', bittStart: 30, bittEnd: 42 },
        { id: 3, vessel: 'MV. PACIFIC GRACE', berth: 'B1', eta: '2025-12-16 06:00', etb: '2025-12-16 08:00', etd: '2025-12-18 12:00', status: 'Planned', color: 'bg-slate-400', bittStart: 5, bittEnd: 22 },
    ]);

    // Form State (Reusable for Register & Actual)
    const [formData, setFormData] = useState<any>({
        vessel: '', berth: 'B1', bittStart: '', bittEnd: '',
        isEstimated: true, eta: '', etb: '', etw: '', etd: '',
        isActual: false, ata: '', atb: '', atw: '', atc: '', atd: '',
        importTrips: 0, exportTrips: 0, route: '', agent: '', note: ''
    });

    // --- HANDLERS ---
    const handleEdit = (vessel: any) => {
        setSelectedVesselId(vessel.id);
        setFormData({
            ...vessel,
            isEstimated: true, isActual: vessel.status === 'Completed' || vessel.status === 'At Berth'
        });
        setActiveView('register'); // Go to edit mode
    };

    const handleActualUpdate = (vessel: any) => {
        setSelectedVesselId(vessel.id);
        setFormData({
            ...vessel,
            isActual: true
        });
        setActiveView('actual');
    };

    // --- SUB-RENDERERS ---

    const renderDashboard = () => (
        <div className="space-y-6 animate-fade-in">
            {/* 1. Berth Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(BERTH_SPECS).map(([code, spec]) => {
                    const currentVessel = schedule.find(s => s.berth === code && s.status === 'At Berth');
                    const isMaintenance = spec.status === 'Maintenance';

                    return (
                        <div key={code} className={`bg-white rounded-xl border shadow-sm relative overflow-hidden flex flex-col ${isMaintenance ? 'border-red-200' : 'border-gray-200'}`}>
                             {/* Status Strip */}
                             <div className={`h-1.5 w-full ${isMaintenance ? 'bg-red-500' : 'bg-blue-600'}`}></div>
                             
                             <div className="p-5 flex-1">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-800">{spec.name}</h3>
                                        <span className="text-xs text-gray-500 font-medium">{spec.type}</span>
                                    </div>
                                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded border ${isMaintenance ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-600 border-green-100'}`}>
                                        {spec.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-4 bg-gray-50 p-2 rounded">
                                    <div>Max LOA: <span className="font-bold">{spec.maxLoa}m</span></div>
                                    <div>Max Draft: <span className="font-bold">{spec.maxDraft}m</span></div>
                                    <div>Max DWT: <span className="font-bold">{spec.maxDwt/1000}k T</span></div>
                                    <div>Depth: <span className="font-bold">{spec.depth}m</span></div>
                                </div>

                                {currentVessel ? (
                                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 relative overflow-hidden">
                                        <div className="absolute right-0 top-0 p-2 opacity-10"><Ship size={40}/></div>
                                        <div className="text-[10px] text-blue-500 font-bold uppercase mb-1">Đang làm hàng</div>
                                        <div className="font-bold text-blue-800 text-sm truncate">{currentVessel.vessel}</div>
                                        <div className="flex justify-between mt-2 text-xs text-blue-700">
                                            <span>Bitt: {currentVessel.bittStart}-{currentVessel.bittEnd}</span>
                                            <span>ETD: {currentVessel.etd.split(' ')[1]}</span>
                                        </div>
                                        {/* Progress bar mock */}
                                        <div className="w-full bg-blue-200 h-1 mt-2 rounded-full overflow-hidden">
                                            <div className="bg-blue-600 h-full w-[65%]"></div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-[86px] flex items-center justify-center text-gray-400 text-xs italic border border-dashed border-gray-200 rounded-lg">
                                        Bến đang trống
                                    </div>
                                )}
                             </div>
                        </div>
                    );
                })}
            </div>

            {/* 2. Visual Timeline */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2"><GanttChart size={18} className="text-blue-600"/> Biểu đồ Kế hoạch Bến (72h tới)</h3>
                    <div className="flex gap-4 text-xs">
                        <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-blue-600 rounded"></div> At Berth</div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-orange-500 rounded"></div> Incoming</div>
                        <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-slate-400 rounded"></div> Planned</div>
                    </div>
                </div>
                
                <div className="relative">
                    {/* Time Axis (Mock) */}
                    <div className="flex border-b border-gray-200 pb-2 mb-2">
                        <div className="w-20 shrink-0"></div>
                        {['00:00', '06:00', '12:00', '18:00', '00:00 (+1)', '06:00 (+1)', '12:00 (+1)', '18:00 (+1)'].map((t, i) => (
                            <div key={i} className="flex-1 text-xs text-gray-400 text-center border-l border-gray-100 h-4">{t}</div>
                        ))}
                    </div>

                    {/* Rows */}
                    {Object.keys(BERTH_SPECS).map(berth => (
                        <div key={berth} className="flex h-12 mb-3 relative group">
                            <div className="w-20 shrink-0 flex items-center font-bold text-gray-600 text-sm border-r border-gray-100 bg-gray-50 px-2 rounded-l">
                                {berth}
                            </div>
                            <div className="flex-1 bg-gray-50/50 rounded-r relative overflow-hidden">
                                {/* Grid Lines */}
                                <div className="absolute inset-0 flex pointer-events-none">
                                    {[...Array(8)].map((_, i) => <div key={i} className="flex-1 border-r border-gray-100 border-dashed"></div>)}
                                </div>
                                {/* Vessel Blocks */}
                                {schedule.filter(s => s.berth === berth).map((v, i) => {
                                    // Mock positioning logic
                                    const width = v.status === 'At Berth' ? '30%' : '20%';
                                    const left = v.status === 'At Berth' ? '0%' : (v.status === 'Incoming' ? '35%' : '60%');
                                    return (
                                        <div 
                                            key={v.id}
                                            className={`absolute top-2 bottom-2 rounded px-2 flex items-center text-xs font-bold text-white shadow-sm cursor-pointer hover:opacity-90 transition-opacity ${v.color}`}
                                            style={{ left, width }}
                                            title={`${v.vessel} (${v.eta} - ${v.etd})`}
                                        >
                                            <span className="truncate">{v.vessel}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. Schedule Table */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h3 className="font-bold text-gray-700 uppercase text-sm">Danh sách tàu</h3>
                    <div className="flex gap-2">
                        <input className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-500" placeholder="Tìm tên tàu..." />
                        <button className="p-1.5 bg-white border border-gray-200 rounded hover:bg-gray-50 text-gray-600"><Filter size={16}/></button>
                    </div>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-white text-gray-500 font-bold border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-3">Tàu</th>
                            <th className="px-6 py-3">Cầu bến / Bitt</th>
                            <th className="px-6 py-3">ETA (Dự kiến đến)</th>
                            <th className="px-6 py-3">ETD (Dự kiến đi)</th>
                            <th className="px-6 py-3">Trạng thái</th>
                            <th className="px-6 py-3 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {schedule.map(row => (
                            <tr key={row.id} className="hover:bg-blue-50/50 group">
                                <td className="px-6 py-3 font-bold text-gray-800 flex items-center gap-2">
                                    <Ship size={16} className="text-gray-400"/> {row.vessel}
                                </td>
                                <td className="px-6 py-3">
                                    <span className="bg-gray-100 px-2 py-1 rounded font-mono text-xs font-bold mr-2">{row.berth}</span>
                                    <span className="text-gray-500 text-xs">({row.bittStart}-{row.bittEnd})</span>
                                </td>
                                <td className="px-6 py-3 text-gray-600">{row.eta}</td>
                                <td className="px-6 py-3 text-gray-600">{row.etd}</td>
                                <td className="px-6 py-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${row.color}`}>
                                        {row.status}
                                    </span>
                                </td>
                                <td className="px-6 py-3 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleActualUpdate(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Cập nhật thực tế"><CheckCircle2 size={16}/></button>
                                        <button onClick={() => handleEdit(row)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded" title="Chỉnh sửa"><PenTool size={16}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="p-4 border-t border-gray-100 flex justify-center">
                    <button className="text-xs text-blue-600 font-bold hover:underline">Xem tất cả lịch sử</button>
                </div>
            </div>
        </div>
    );

    const renderRegistrationForm = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-100 bg-blue-50 flex justify-between items-center">
                <h3 className="font-bold text-blue-800 text-lg flex items-center gap-2">
                    <CalendarDays size={20}/> {selectedVesselId ? 'Chỉnh Sửa Kế Hoạch' : 'Đăng Ký Kế Hoạch Mới'}
                </h3>
                <button onClick={() => setActiveView('monitor')} className="text-gray-500 hover:text-red-500"><X size={20}/></button>
            </div>
            
            <div className="p-6 space-y-6">
                
                {/* 1. VESSEL INFO SECTION (Grid 12) */}
                <div className="grid grid-cols-12 gap-6">
                    {/* Vessel Select: 6 cols (50%) */}
                    <div className="col-span-12 md:col-span-6">
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Thông tin tàu</label>
                        <select className="w-full h-9 px-3 border border-gray-300 rounded text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                            <option>MV. GLORY STAR</option>
                            <option>MV. OCEAN DRAGON</option>
                            <option>MV. PACIFIC GRACE</option>
                        </select>
                    </div>
                    {/* Agent Select: 6 cols (50%) */}
                    <div className="col-span-12 md:col-span-6">
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Đại lý</label>
                        <select className="w-full h-9 px-3 border border-gray-300 rounded text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                            <option>Sea Star Agency</option>
                            <option>Global Marine</option>
                        </select>
                    </div>
                </div>

                {/* 2. LOCATION SECTION (Grouped in Gray Box) */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200">
                        <Anchor size={16} className="text-blue-600" />
                        <span className="text-xs font-bold text-gray-800 uppercase">Vị trí & Cầu Bến</span>
                    </div>
                    <div className="grid grid-cols-12 gap-4">
                        {/* Berth: 6 cols (50%) */}
                        <div className="col-span-12 md:col-span-6">
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Cầu bến dự kiến</label>
                            <select className="w-full h-9 px-2 border border-gray-300 rounded text-sm bg-white font-bold text-blue-700 focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="B1">Bến 1 - Hàng rời</option>
                                <option value="B2">Bến 2 - Tổng hợp</option>
                                <option value="B3">Bến 3 - Container</option>
                            </select>
                        </div>
                        {/* Bitt Start: 3 cols (25%) */}
                        <div className="col-span-6 md:col-span-3">
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Từ Bitt số</label>
                            <input type="number" className="w-full h-9 px-2 border border-gray-300 rounded text-sm text-center focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ex: 10"/>
                        </div>
                        {/* Bitt End: 3 cols (25%) */}
                        <div className="col-span-6 md:col-span-3">
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Đến Bitt số</label>
                            <input type="number" className="w-full h-9 px-2 border border-gray-300 rounded text-sm text-center focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ex: 25"/>
                        </div>
                    </div>
                </div>

                {/* 3. TIME SCHEDULE (Grouped in Blue Box) */}
                <div className="p-4 bg-blue-50/50 rounded-lg border border-blue-100">
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200/50">
                        <div className="flex items-center gap-2">
                            <Clock size={16} className="text-blue-600" />
                            <span className="text-xs font-bold text-gray-800 uppercase">Thời gian Kế hoạch (Estimated)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-blue-300 cursor-pointer"/>
                            <span className="text-[10px] font-bold text-blue-700 uppercase">Khóa kế hoạch</span>
                        </div>
                    </div>
                    {/* 4 Columns for Time: 25% each */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">ETA (Dự kiến đến)</label>
                            <input type="datetime-local" className="w-full h-9 px-2 border border-blue-200 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"/>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">ETB (Dự kiến cập)</label>
                            <input type="datetime-local" className="w-full h-9 px-2 border border-blue-200 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"/>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">ETW (Bắt đầu làm)</label>
                            <input type="datetime-local" className="w-full h-9 px-2 border border-blue-200 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"/>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">ETD (Dự kiến rời)</label>
                            <input type="datetime-local" className="w-full h-9 px-2 border border-blue-200 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"/>
                        </div>
                    </div>
                </div>

                {/* 4. VOYAGE & CARGO (Grid 12) */}
                <div className="grid grid-cols-12 gap-6">
                    {/* Route: 6 cols (50%) */}
                    <div className="col-span-12 md:col-span-6">
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Hành trình (Route)</label>
                        <input type="text" className="w-full h-9 px-3 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="VD: INDONESIA - HAI PHONG"/>
                    </div>
                    {/* Import Trips: 3 cols (25%) */}
                    <div className="col-span-6 md:col-span-3">
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Số chuyến Nhập</label>
                        <input type="number" className="w-full h-9 px-3 border border-gray-300 rounded text-sm text-right focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0"/>
                    </div>
                    {/* Export Trips: 3 cols (25%) */}
                    <div className="col-span-6 md:col-span-3">
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Số chuyến Xuất</label>
                        <input type="number" className="w-full h-9 px-3 border border-gray-300 rounded text-sm text-right focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0"/>
                    </div>
                </div>
            </div>

            {/* Actions Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0">
                <button onClick={() => setActiveView('monitor')} className="px-6 py-2 bg-white border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-100 transition-colors text-sm">
                    Hủy bỏ
                </button>
                <button className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-md transition-colors flex items-center gap-2 text-sm">
                    <Save size={18}/> {selectedVesselId ? 'Cập nhật Kế hoạch' : 'Đăng ký Mới'}
                </button>
            </div>
        </div>
    );

    const renderActualUpdateForm = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-100 bg-orange-50 flex justify-between items-center">
                <div className="flex flex-col">
                    <h3 className="font-bold text-orange-800 text-lg flex items-center gap-2">
                        <CheckCircle2 size={20}/> Xác Nhận Thực Tế (Actual)
                    </h3>
                    <p className="text-xs text-orange-600 ml-7">Cập nhật thời gian hoạt động thực tế của tàu</p>
                </div>
                <button onClick={() => setActiveView('monitor')} className="text-gray-500 hover:text-red-500"><X size={20}/></button>
            </div>

            <div className="p-6 space-y-6">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm">
                        <Ship size={24} className="text-blue-600"/>
                    </div>
                    <div>
                        <div className="font-bold text-lg text-gray-800">MV. GLORY STAR</div>
                        <div className="text-sm text-gray-500">Bến 1 | Bitt: 10-25</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* PLAN COLUMN */}
                    <div className="space-y-4 opacity-70 pointer-events-none">
                        <h4 className="font-bold text-gray-500 border-b pb-2">KẾ HOẠCH (ESTIMATED)</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase">ETA</label>
                                <input value="2025-12-12 08:00" readOnly className="w-full p-2 border border-gray-200 bg-gray-50 rounded text-sm"/>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase">ETB</label>
                                <input value="2025-12-12 09:30" readOnly className="w-full p-2 border border-gray-200 bg-gray-50 rounded text-sm"/>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase">ETW</label>
                                <input value="2025-12-12 10:00" readOnly className="w-full p-2 border border-gray-200 bg-gray-50 rounded text-sm"/>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase">ETD</label>
                                <input value="2025-12-15 18:00" readOnly className="w-full p-2 border border-gray-200 bg-gray-50 rounded text-sm"/>
                            </div>
                        </div>
                    </div>

                    {/* ACTUAL COLUMN */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-orange-600 border-b border-orange-200 pb-2 flex justify-between">
                            THỰC TẾ (ACTUAL)
                            <span className="text-xs font-normal bg-orange-100 px-2 py-0.5 rounded text-orange-700">Đang cập nhật</span>
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-orange-700 uppercase mb-1">ATA (Thực tế đến)</label>
                                <input type="datetime-local" className="w-full p-2 border border-orange-300 rounded text-sm bg-white focus:ring-2 focus:ring-orange-200 outline-none"/>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-orange-700 uppercase mb-1">ATB (Thực tế cập)</label>
                                <input type="datetime-local" className="w-full p-2 border border-orange-300 rounded text-sm bg-white focus:ring-2 focus:ring-orange-200 outline-none"/>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-orange-700 uppercase mb-1">ATW (Bắt đầu làm)</label>
                                <input type="datetime-local" className="w-full p-2 border border-orange-300 rounded text-sm bg-white focus:ring-2 focus:ring-orange-200 outline-none"/>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-orange-700 uppercase mb-1">ATC (Kết thúc làm)</label>
                                <input type="datetime-local" className="w-full p-2 border border-orange-300 rounded text-sm bg-white focus:ring-2 focus:ring-orange-200 outline-none"/>
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-bold text-orange-700 uppercase mb-1">ATD (Thực tế rời)</label>
                                <input type="datetime-local" className="w-full p-2 border border-orange-300 rounded text-sm bg-white focus:ring-2 focus:ring-orange-200 outline-none"/>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3">
                    <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18}/>
                    <div>
                        <div className="text-sm font-bold text-red-700">Phát hiện sai lệch</div>
                        <p className="text-xs text-red-600 mt-1">Tàu cập trễ 1 giờ 30 phút so với kế hoạch. Vui lòng nhập lý do.</p>
                        <input className="mt-2 w-full p-2 border border-red-200 rounded text-sm bg-white placeholder:text-red-200" placeholder="Nhập ghi chú sai lệch..."/>
                    </div>
                </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                <button onClick={() => setActiveView('monitor')} className="px-6 py-2 bg-white border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-100 transition-colors">
                    Hủy
                </button>
                <button className="px-6 py-2 bg-orange-600 text-white font-bold rounded-lg hover:bg-orange-700 shadow-md transition-colors flex items-center gap-2">
                    <Save size={18}/> Xác nhận Thực tế
                </button>
            </div>
        </div>
    );

    const renderActualList = () => (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm animate-fade-in">
            <div className="px-6 py-4 border-b border-gray-100 bg-orange-50 flex justify-between items-center">
                <h3 className="font-bold text-orange-800 uppercase text-sm">Danh sách tàu chờ xác nhận</h3>
                <div className="flex gap-2">
                    <input className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-500" placeholder="Tìm tên tàu..." />
                    <button className="p-1.5 bg-white border border-gray-200 rounded hover:bg-gray-50 text-gray-600"><Filter size={16}/></button>
                </div>
            </div>
            <table className="w-full text-left text-sm">
                <thead className="bg-white text-gray-500 font-bold border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-3">Tàu</th>
                        <th className="px-6 py-3">Cầu bến</th>
                        <th className="px-6 py-3">ETA (Dự kiến đến)</th>
                        <th className="px-6 py-3">Trạng thái</th>
                        <th className="px-6 py-3 text-right">Thao tác</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {schedule.map(row => (
                        <tr key={row.id} className="hover:bg-orange-50/30 group">
                            <td className="px-6 py-3 font-bold text-gray-800 flex items-center gap-2">
                                <Ship size={16} className="text-gray-400"/> {row.vessel}
                            </td>
                            <td className="px-6 py-3">
                                <span className="bg-gray-100 px-2 py-1 rounded font-mono text-xs font-bold">{row.berth}</span>
                            </td>
                            <td className="px-6 py-3 text-gray-600">{row.eta}</td>
                            <td className="px-6 py-3">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${row.color}`}>
                                    {row.status}
                                </span>
                            </td>
                            <td className="px-6 py-3 text-right">
                                <button onClick={() => handleActualUpdate(row)} className="px-3 py-1.5 bg-white border border-orange-200 text-orange-600 hover:bg-orange-50 rounded text-xs font-bold shadow-sm">
                                    Cập nhật
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="flex flex-col h-full bg-[#F0F4F8]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white shadow-sm z-10 sticky top-0">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg font-bold text-[#0F1B3D] flex items-center gap-2">
                        <Anchor size={20} className="text-blue-600"/> Quản lý Kế Hoạch Cầu Bến
                    </h2>
                    {/* View Switcher */}
                    <div className="bg-gray-100 p-1 rounded-lg flex gap-1">
                        <button 
                            onClick={() => setActiveView('monitor')}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeView === 'monitor' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Giám sát
                        </button>
                        <button 
                            onClick={() => { setSelectedVesselId(null); setActiveView('register'); }}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeView === 'register' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Đăng ký
                        </button>
                        <button 
                            onClick={() => { setSelectedVesselId(null); setActiveView('actual'); }}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeView === 'actual' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Xác nhận Thực tế
                        </button>
                    </div>
                </div>
                
                {activeView === 'monitor' && (
                    <div className="flex gap-2">
                        <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
                            <Calendar size={14} className="text-gray-400 mr-2"/>
                            <span className="text-sm font-medium text-gray-700">Tuần này</span>
                            <ChevronDown size={14} className="text-gray-400 ml-2"/>
                        </div>
                        <button 
                            onClick={() => { setSelectedVesselId(null); setActiveView('register'); }}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shadow-md"
                        >
                            <Plus size={16} /> Đăng ký tàu
                        </button>
                    </div>
                )}
            </div>

            <div className="p-6 overflow-auto max-w-7xl mx-auto w-full">
                {activeView === 'monitor' && renderDashboard()}
                {activeView === 'register' && renderRegistrationForm()}
                {activeView === 'actual' && !selectedVesselId && renderActualList()}
                {activeView === 'actual' && selectedVesselId && renderActualUpdateForm()}
            </div>
        </div>
    );
};

// 4. ĐIỀU HÀNH PHƯƠNG TIỆN & THIẾT BỊ TẬP TRUNG (UNIFIED EQUIPMENT PLANNING BOARD)
interface EquipmentAllocation {
  id: number;
  code: string; // Số xe
  name: string;
  owner: 'Nội bộ' | 'Thuê';
  allocations: {
    h1: boolean;
    h2: boolean;
    h3: boolean;
    h4: boolean;
  };
}

const EquipmentPlanningBoard = () => {
    const [activeTab, setActiveTab] = useState('XE_DAU_KEO');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedVessel, setSelectedVessel] = useState('v1');
    
    // Mock Vessel List
    const VESSELS = [
        { id: 'v1', name: 'MV. GLORY STAR (V.2506)' },
        { id: 'v2', name: 'MV. OCEAN DRAGON (V.2201)' },
    ];

    // Mock Data generator
    const generateMockData = (type: string, count: number) => {
        return Array.from({ length: count }).map((_, i) => ({
            id: i + 1,
            code: `${type === 'XE_DAU_KEO' ? 'GW' : type === 'ROMOOC' ? 'R' : 'T'}-${String(i+1).padStart(2, '0')}`,
            name: `Equipment ${i+1}`,
            owner: Math.random() > 0.3 ? 'Nội bộ' : 'Thuê' as 'Nội bộ' | 'Thuê',
            allocations: {
                h1: Math.random() > 0.8,
                h2: Math.random() > 0.8,
                h3: Math.random() > 0.8,
                h4: Math.random() > 0.8,
            }
        }));
    };

    const [equipmentList, setEquipmentList] = useState<EquipmentAllocation[]>(generateMockData('XE_DAU_KEO', 20));

    // Tabs Configuration
    const tabs = [
        { id: 'XE_DAU_KEO', label: 'Xe Dầu Kéo' },
        { id: 'ROMOOC', label: 'Romooc' },
        { id: 'XE_NANG_BAI', label: 'Xe Nâng Bãi' },
        { id: 'XE_NANG_HAM', label: 'Xe Nâng Hầm' },
        { id: 'XE_NANG_DAU_CAN', label: 'Xe Nâng Đầu Cần' },
        { id: 'CAU', label: 'Cẩu xếp dỡ' },
        { id: 'TO_CNBX', label: 'Tổ CNBX' },
    ];

    // Handle Tab Change
    const handleTabChange = (id: string) => {
        setActiveTab(id);
        setEquipmentList(generateMockData(id, 20));
    };

    // Toggle allocation
    const toggleAllocation = (id: number, hatch: keyof EquipmentAllocation['allocations']) => {
        setEquipmentList(prev => prev.map(item => {
            if (item.id === id) {
                return {
                    ...item,
                    allocations: {
                        ...item.allocations,
                        [hatch]: !item.allocations[hatch]
                    }
                };
            }
            return item;
        }));
    };

    const handleAssignAll = () => {
        alert("Đã tự động phân bổ thiết bị cho các hầm!");
    };

    const filteredList = equipmentList.filter(item => 
        item.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full bg-[#F5F7FA]">
            {/* Header: Equipment Types */}
            <div className="bg-white px-6 py-4 border-b border-[#E0E0E0] shrink-0">
                <h2 className="text-lg font-bold text-[#333333] mb-4 flex items-center gap-2">
                    <Truck className="text-[#2196F3]" size={24} /> Kế hoạch Cơ giới & Nhân sự
                </h2>
                <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                    {tabs.map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => handleTabChange(tab.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border
                                ${activeTab === tab.id 
                                    ? 'bg-[#2196F3] text-white border-[#2196F3] shadow-md' 
                                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                }
                            `}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Toolbar */}
            <div className="px-6 py-3 flex items-center justify-between bg-white border-b border-[#E0E0E0] shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-4">
                    {/* Vessel Filter Dropdown */}
                    <div className="relative border-r border-gray-200 pr-4">
                        <Ship size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none" />
                        <select 
                            value={selectedVessel}
                            onChange={(e) => setSelectedVessel(e.target.value)}
                            className="pl-9 pr-8 py-2 bg-blue-50/50 border border-blue-100 rounded-lg text-sm font-bold text-blue-800 outline-none focus:border-blue-300 hover:bg-blue-50 cursor-pointer appearance-none min-w-[200px]"
                        >
                            {VESSELS.map(v => (
                                <option key={v.id} value={v.id}>{v.name}</option>
                            ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-6 top-1/2 -translate-y-1/2 text-blue-400 pointer-events-none" />
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm thiết bị..." 
                            className="pl-9 pr-4 py-2 border border-[#E0E0E0] rounded-lg text-sm focus:outline-none focus:border-[#2196F3] focus:ring-1 focus:ring-[#2196F3] w-64 bg-[#F5F7FA] transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                
                <div className="flex items-center gap-6 text-sm">
                    <span className="text-gray-500 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                        Số dòng: <b className="text-[#333333]">{filteredList.length}</b>
                    </span>
                    <button 
                        onClick={handleAssignAll}
                        className="text-[#2196F3] font-semibold hover:text-blue-700 hover:underline flex items-center gap-1 transition-colors"
                    >
                        Phân bổ tất cả <ArrowRight size={16} />
                    </button>
                </div>
            </div>

            {/* Table - Compact View */}
            <div className="flex-1 overflow-auto p-4 bg-[#F5F7FA]">
                <div className="bg-white rounded-lg shadow-sm border border-[#E0E0E0] overflow-hidden">
                    <table className="w-full text-left border-collapse table-auto">
                        <thead className="sticky top-0 z-10 bg-[#E3F2FD] text-[#333333]">
                            <tr className="text-xs uppercase tracking-tight">
                                <th className="px-2 py-2 font-bold border-b border-[#B3E5FC] text-center whitespace-nowrap">STT</th>
                                <th className="px-4 py-2 font-bold border-b border-[#B3E5FC] cursor-pointer hover:bg-blue-100 transition-colors text-center">
                                    <div className="flex items-center justify-center gap-1">Số xe / Mã <ChevronDown size={12} className="opacity-50"/></div>
                                </th>
                                <th className="px-2 py-2 font-bold border-b border-[#B3E5FC] whitespace-nowrap">Thuê / Sở hữu</th>
                                {/* Compact Checkbox Columns */}
                                <th className="px-2 py-2 font-bold border-b border-[#B3E5FC] text-center w-16 bg-blue-100/50 border-l border-blue-100">Hầm 1</th>
                                <th className="px-2 py-2 font-bold border-b border-[#B3E5FC] text-center w-16 border-l border-blue-100">Hầm 2</th>
                                <th className="px-2 py-2 font-bold border-b border-[#B3E5FC] text-center w-16 bg-blue-100/50 border-l border-blue-100">Hầm 3</th>
                                <th className="px-2 py-2 font-bold border-b border-[#B3E5FC] text-center w-16 border-l border-blue-100">Hầm 4</th>
                                <th className="px-2 py-2 border-b border-[#B3E5FC]"></th> {/* Spacer */}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {filteredList.map((item, index) => (
                                <tr key={item.id} className="hover:bg-[#F0F8FF] transition-colors group">
                                    <td className="px-2 py-1.5 text-center text-gray-500 font-medium whitespace-nowrap">{index + 1}</td>
                                    <td className="px-4 py-1.5 font-bold text-[#333333] group-hover:text-[#2196F3] transition-colors text-center whitespace-nowrap">{item.code}</td>
                                    <td className="px-2 py-1.5 whitespace-nowrap">
                                        <div className="relative">
                                            <select 
                                                className={`w-full py-0.5 px-2 border rounded text-xs outline-none appearance-none cursor-pointer font-medium transition-colors
                                                    ${item.owner === 'Nội bộ' 
                                                        ? 'bg-green-50 text-green-700 border-green-200 hover:border-green-300' 
                                                        : 'bg-orange-50 text-orange-700 border-orange-200 hover:border-orange-300'
                                                    }
                                                `}
                                                value={item.owner}
                                                onChange={(e) => {
                                                    const val = e.target.value as 'Nội bộ' | 'Thuê';
                                                    setEquipmentList(prev => prev.map(p => p.id === item.id ? { ...p, owner: val } : p));
                                                }}
                                            >
                                                <option value="Nội bộ">Nội bộ</option>
                                                <option value="Thuê">Thuê ngoài</option>
                                            </select>
                                        </div>
                                    </td>
                                    {['h1', 'h2', 'h3', 'h4'].map((h) => (
                                        <td key={h} className={`px-2 py-1.5 text-center border-l border-gray-100 ${['h1','h3'].includes(h) ? 'bg-gray-50/50' : ''}`}>
                                            <div className="flex justify-center items-center h-full">
                                                <label className="relative flex items-center justify-center cursor-pointer p-1 rounded-full hover:bg-blue-100/50 transition-colors">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={item.allocations[h as keyof typeof item.allocations]}
                                                        onChange={() => toggleAllocation(item.id, h as any)}
                                                        className="peer sr-only"
                                                    />
                                                    <div className="w-4 h-4 border-2 border-gray-300 rounded transition-all peer-checked:bg-[#2196F3] peer-checked:border-[#2196F3]"></div>
                                                    <Check size={10} className="absolute text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" strokeWidth={4} />
                                                </label>
                                            </div>
                                        </td>
                                    ))}
                                    <td></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    {/* Empty State */}
                    {filteredList.length === 0 && (
                        <div className="p-12 text-center text-gray-400">
                            <Search size={48} className="mx-auto mb-4 opacity-20" />
                            <p>Không tìm thấy thiết bị nào phù hợp.</p>
                        </div>
                    )}
                </div>
                
                {/* Pagination (Mock) */}
                <div className="mt-4 flex justify-end items-center gap-2 text-xs text-gray-600">
                    <button className="px-2 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>Trước</button>
                    <span className="px-2 font-medium text-[#2196F3]">1</span>
                    <button className="px-2 py-1 border border-gray-300 rounded hover:bg-gray-50">Sau</button>
                </div>
            </div>
        </div>
    )
}

const VoyagePlanView = () => (
    <div className="flex items-center justify-center h-full flex-col text-gray-400">
        <MapIcon size={48} className="mb-4 opacity-20"/>
        <p>Hành trình tàu</p>
    </div>
);

// --- MAIN EXPORT COMPONENT ---
export const OperationPlan: React.FC<OperationPlanProps> = ({ viewId }) => {
  switch (viewId) {
    case 'plan-yard':
      return <YardPlanView />;
    case 'plan-vessel-def':
      return <VesselDefinitionView />;
    case 'plan-berth-ops':
      return <BerthOperationsView />;
    case 'plan-eqp-unified':
      return <EquipmentPlanningBoard />;
    case 'plan-voyage':
      return <VoyagePlanView />;
    default:
      return (
        <div className="flex items-center justify-center h-full text-gray-400">
           Module {viewId} đang được phát triển
        </div>
      );
  }
};
