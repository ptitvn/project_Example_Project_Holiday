import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import RealTimeClock from "../../components/RealTimeClock";
import { Link } from "react-router-dom";
import { listAllDatPhong, listGhiChuCaTruc, themGhiChuCaTruc } from "../../api/leTanApi";
import type { DatPhongResponse, GhiChuCaTruc } from "../../types/auth";
import { 
  Bed, 
  PlusCircle, 
  CheckCircle2, 
  Bell, 
  Users, 
  Key, 
  ArrowRight,
  Clock,
  Sparkles,
  ClipboardList,
  CalendarDays,
  Loader2
} from "lucide-react";

interface HomeCard {
  icon: React.ReactNode;
  title: string;
  desc: string;
  status: string;
  isAvailable: boolean;
  bg?: string;
  textColor?: string;
  to?: string;
}

const CARDS: HomeCard[] = [
  {
    icon: <Bed className="text-gold" size={28} />,
    title: "Sơ đồ phòng (Room Matrix)",
    desc: "Giám sát trực quan trạng thái buồng phòng, điều phối dọn dẹp và kiểm tra phòng trống tức thời theo thời gian thực.",
    status: "Hoạt động",
    isAvailable: true,
    bg: "bg-navy",
    textColor: "text-white",
    to: "/le-tan/so-do-phong"
  },
  {
    icon: <PlusCircle className="text-gold" size={24} />,
    title: "Đặt phòng tại quầy",
    desc: "Tiếp nhận thông tin khách vãng lai, khởi tạo đơn đặt phòng trực tiếp và quản lý cọc tiền nhanh chóng.",
    status: "Hoạt động",
    isAvailable: true,
    bg: "bg-white",
    textColor: "text-navy",
    to: "/le-tan/dat-phong-tai-quay"
  },
  {
    icon: <CheckCircle2 className="text-gold" size={24} />,
    title: "Check-in / Check-out",
    desc: "Thực hiện thủ tục nhận/trả phòng, tính toán chi phí dịch vụ và quyết toán hoá đơn khách hàng chính xác.",
    status: "Hoạt động",
    isAvailable: true,
    bg: "bg-white",
    textColor: "text-navy",
    to: "/le-tan/nghiep-vu"
  },
];

export default function LeTanHome() {
  const [bookings, setBookings] = useState<DatPhongResponse[]>([]);
  const [loadingArrivals, setLoadingArrivals] = useState(true);

  const [notes, setNotes] = useState<GhiChuCaTruc[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    async function loadArrivals() {
      try {
        const data = await listAllDatPhong();
        setBookings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingArrivals(false);
      }
    }
    async function loadNotes() {
      try {
        const data = await listGhiChuCaTruc();
        setNotes(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingNotes(false);
      }
    }
    loadArrivals();
    loadNotes();
  }, []);

  // Khach sap nhan phong: don CHUA check-in, gio nhan du kien trong vong 24h toi, gan nhat truoc.
  const arrivals = useMemo(() => {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    return bookings
      .filter(b => b.trangThai === "CHO_XAC_NHAN" || b.trangThai === "DA_XAC_NHAN")
      .filter(b => {
        const t = new Date(b.ngayGioNhanDuKien);
        return t >= now && t <= in24h;
      })
      .sort((a, b) => new Date(a.ngayGioNhanDuKien).getTime() - new Date(b.ngayGioNhanDuKien).getTime())
      .slice(0, 4);
  }, [bookings]);

  async function handleAddNote() {
    if (!newNoteText.trim()) return;
    setSavingNote(true);
    try {
      const created = await themGhiChuCaTruc(newNoteText.trim());
      setNotes(prev => [created, ...prev].slice(0, 10));
      setNewNoteText("");
      setShowNoteForm(false);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "Thêm ghi chú thất bại, vui lòng thử lại.");
    } finally {
      setSavingNote(false);
    }
  }
  return (
    <DashboardLayout title="Bảng điều khiển Lễ tân">
      <div className="space-y-12 pb-24">
        {/* Header Section */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-gold mb-4 uppercase tracking-[0.4em] text-[10px] font-bold">
              <Clock size={16} className="animate-pulse" />
              <span>Front Desk Operations • Global Standard</span>
            </div>
            <h3 className="text-5xl font-serif text-navy leading-tight mb-4 uppercase tracking-tighter">Điều phối <br />Vận hành Tiền sảnh</h3>
            <p className="text-gray-400 font-light text-lg italic leading-relaxed max-w-2xl">
              "Nghệ thuật của lòng hiếu khách là khi khách hàng cảm thấy sự ấm áp trong từng cử chỉ phục vụ. Chúc bạn một ca làm việc thành công rực rỡ."
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="px-6 py-3 bg-white border border-gray-100 rounded-sm shadow-sm flex items-center gap-4 group cursor-default">
                <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold">
                   <Users size={16} />
                </div>
                <div className="flex flex-col">
                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Đang trực ca</span>
                   <span className="text-xs font-bold text-navy">03 Thành viên</span>
                </div>
             </div>
             <div className="px-6 py-3 bg-white border border-gray-100 rounded-sm shadow-sm flex items-center gap-4">
                <CalendarDays size={16} className="text-gold" />
                <span className="text-[10px] font-bold text-navy uppercase tracking-widest whitespace-nowrap">
                   <RealTimeClock includeYear={false} />
                </span>
             </div>
          </div>
        </header>

        {/* Operational Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
           {CARDS.map((c) => {
             const content = (
               <div 
                 className={`group relative overflow-hidden rounded-sm p-12 flex flex-col justify-between transition-all duration-700 hover:shadow-2xl hover:-translate-y-2 border border-gray-100 min-h-[420px] h-full ${c.bg} ${c.textColor} ${c.to ? "cursor-pointer" : ""}`}
               >
                  {/* Background Pattern for Navy Card */}
                  {c.bg === "bg-navy" && (
                    <div className="absolute inset-0 opacity-5 pointer-events-none diagonal-stripes transition-opacity group-hover:opacity-10 duration-1000" />
                  )}
                  
                  {/* Visual Accent for White Cards */}
                  {c.bg === "bg-white" && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-1000" />
                  )}
                  
                  <div className="relative z-10">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-10 transition-all duration-500 group-hover:scale-110 ${c.bg === "bg-navy" ? "bg-white/5 border border-white/10" : "bg-gold/5 border border-gold/10"}`}>
                      {c.icon}
                    </div>
                    
                    <h3 className={`text-3xl font-serif mb-8 leading-tight tracking-tight ${c.bg === "bg-navy" ? "text-gold" : "text-navy"}`}>
                      {c.title}
                    </h3>
                    <p className={`font-light leading-relaxed text-lg italic ${c.bg === "bg-navy" ? "text-white/60" : "text-gray-500"}`}>
                      "{c.desc}"
                    </p>
                  </div>
                  
                  <div className="relative z-10 pt-10 flex items-center justify-between border-t border-current/10">
                    <div className="flex items-center gap-2">
                      {!c.isAvailable && <div className="w-1.5 h-1.5 bg-warning rounded-full animate-pulse" />}
                      <span className={`text-[9px] font-bold uppercase tracking-[0.3em] ${
                        c.isAvailable ? "text-success" : "text-warning"
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-700 ${
                      c.bg === "bg-navy" 
                        ? "bg-gold text-navy group-hover:bg-white" 
                        : "bg-navy text-white group-hover:bg-gold group-hover:text-navy"
                    }`}>
                      <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
               </div>
             );
             return c.to ? (
               <Link key={c.title} to={c.to} className="no-underline block h-full">{content}</Link>
             ) : (
               <div key={c.title} className="h-full">{content}</div>
             );
           })}
        </div>

        {/* Quick Insights & Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
           <div className="bg-white rounded-sm border border-gray-100 shadow-sm p-12 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-80 h-80 bg-gold/5 rounded-full -mr-40 -mt-40 transition-transform group-hover:scale-125 duration-1000" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-12">
                   <div className="flex flex-col gap-1">
                      <h5 className="text-3xl font-serif text-navy">Khách sắp nhận phòng</h5>
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Expected Arrivals</span>
                   </div>
                   <span className="text-[10px] font-bold text-gold uppercase tracking-[0.2em] px-4 py-1.5 bg-gold/5 border border-gold/10 rounded-full">Trong 24h tới</span>
                </div>
                
                <div className="space-y-6">
                   {loadingArrivals ? (
                     <div className="py-16 flex items-center justify-center text-gray-300">
                        <Loader2 className="animate-spin" size={28} strokeWidth={1.5} />
                     </div>
                   ) : arrivals.length === 0 ? (
                     <p className="text-sm text-gray-400 italic text-center py-10">Không có khách nào dự kiến nhận phòng trong 24h tới.</p>
                   ) : (
                     arrivals.map(b => (
                       <ArrivalItem
                         key={b.maDatPhong}
                         name={b.tenKhach}
                         room={`${b.phong.loaiPhong.tenLoaiPhong} ${b.phong.soPhong}`}
                         time={new Date(b.ngayGioNhanDuKien).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                         status={b.trangThai === "DA_XAC_NHAN" ? "Đã xác nhận" : "Chờ xác nhận"}
                       />
                     ))
                   )}
                </div>
                
                <Link to="/le-tan/nghiep-vu" className="mt-14 group flex items-center gap-4 text-[10px] font-bold text-navy uppercase tracking-[0.3em] hover:text-gold transition-all">
                   Truy cập danh sách đầy đủ <ArrowRight size={16} className="text-gold transition-transform group-hover:translate-x-2" />
                </Link>
              </div>
           </div>

           <div className="bg-navy text-white rounded-sm p-12 flex flex-col justify-between relative overflow-hidden group shadow-2xl shadow-navy/40">
              <div className="absolute inset-0 opacity-10 diagonal-stripes pointer-events-none transition-opacity group-hover:opacity-20 duration-1000" />
              <div className="relative z-10 h-full flex flex-col">
                <div className="flex items-center justify-between mb-12">
                   <div className="flex flex-col gap-1">
                      <h5 className="text-3xl font-serif text-gold">Lưu ý nghiệp vụ</h5>
                      <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Daily Internal Notes</span>
                   </div>
                   <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                      <ClipboardList size={22} className="text-gold/50" />
                   </div>
                </div>
                
                <div className="space-y-10 flex-1">
                   {loadingNotes ? (
                     <div className="py-10 flex items-center justify-center text-white/30">
                        <Loader2 className="animate-spin" size={28} strokeWidth={1.5} />
                     </div>
                   ) : notes.length === 0 ? (
                     <p className="text-sm text-white/40 italic text-center py-10">Chưa có ghi chú bàn giao ca nào.</p>
                   ) : (
                     notes.map((n, idx) => (
                       <NoteItem
                         key={n.maGhiChu}
                         icon={[<Sparkles size={16} />, <Bell size={16} />, <Key size={16} />][idx % 3]}
                         text={n.noiDung}
                         meta={`${n.tenNguoiTao} • ${new Date(n.ngayTao).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}`}
                       />
                     ))
                   )}
                </div>

                {showNoteForm && (
                  <div className="relative z-10 mt-8 space-y-4">
                     <textarea
                       className="w-full min-h-[100px] p-4 bg-white/5 border border-white/10 rounded-sm text-sm font-light text-white placeholder:text-white/30 focus:outline-none focus:border-gold transition-all resize-none"
                       placeholder="Nhập nội dung ghi chú bàn giao ca..."
                       value={newNoteText}
                       onChange={(e) => setNewNoteText(e.target.value)}
                     />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => (showNoteForm ? handleAddNote() : setShowNoteForm(true))}
                  disabled={savingNote || (showNoteForm && !newNoteText.trim())}
                  className="relative z-10 mt-14 w-full py-6 bg-gold/10 border border-gold/30 rounded-sm text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-gold hover:text-navy transition-all duration-700 shadow-xl shadow-gold/5 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                   {savingNote && <Loader2 className="animate-spin" size={16} />}
                   {showNoteForm ? "Lưu ghi chú" : "Thêm ghi chú ca trực mới"}
                </button>
              </div>
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function ArrivalItem({ name, room, time, status }: any) {
  return (
    <div className="flex items-center justify-between p-5 bg-gray-50/30 hover:bg-gray-50 rounded-sm border border-gray-100 transition-all duration-500 group/item cursor-pointer hover:shadow-lg">
       <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-full bg-navy text-gold flex items-center justify-center font-serif font-bold text-xl group-hover/item:bg-gold group-hover/item:text-navy transition-all duration-500 border border-gold/20 shadow-lg">
             {name.charAt(0)}
          </div>
          <div className="flex flex-col gap-1">
             <span className="text-base font-bold text-navy tracking-tight">{name}</span>
             <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{room}</span>
          </div>
       </div>
       <div className="flex flex-col items-end gap-2">
          <span className="text-sm font-bold text-navy">{time}</span>
          <span className={`text-[8px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-sm border ${
             status === 'Đã xác nhận' ? 'bg-success/5 text-success border-success/10' : 
             status === 'Sắp đến' ? 'bg-navy/5 text-navy border-navy/10' : 'bg-danger/5 text-danger border-danger/10'
          }`}>{status}</span>
       </div>
    </div>
  );
}

function NoteItem({ icon, text, meta }: any) {
  return (
    <div className="flex items-start gap-6 group/note cursor-pointer">
       <div className="mt-1 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold group-hover/note:bg-gold group-hover/note:text-navy transition-all duration-500 border border-gold/10">
          {icon}
       </div>
       <div className="flex-1 space-y-2">
          <p className="text-base font-light text-white/70 group-hover/note:text-white transition-colors leading-relaxed italic">
             "{text}"
          </p>
          {meta && (
            <span className="block text-[9px] font-bold text-gold/50 uppercase tracking-widest">{meta}</span>
          )}
          <div className="h-px w-0 bg-gold group-hover/note:w-full transition-all duration-1000 opacity-30" />
       </div>
    </div>
  );
}
