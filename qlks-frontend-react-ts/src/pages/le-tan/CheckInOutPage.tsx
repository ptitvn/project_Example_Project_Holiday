import { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { listAllDatPhong, checkInBooking, getCheckOutSummary, confirmCheckOut } from "../../api/leTanApi";
import type { DatPhongResponse, HoaDon } from "../../types/auth";
import { 
  Search, 
  Key, 
  LogOut, 
  Phone, 
  Printer, 
  Loader2,
  FileText,
  CreditCard,
  Banknote,
  DollarSign,
  ArrowRight,
  Sparkles,
  Zap
} from "lucide-react";
import Modal from "../../components/Modal";

/**
 * CheckInOutPage handles the receptionist's core operations:
 * - Managing arrivals (Check-in)
 * - Managing departures (Check-out)
 * - Generating and printing/downloading invoices
 */
export default function CheckInOutPage() {
  const [bookings, setBookings] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"ARRIVALS" | "DEPARTURES">("ARRIVALS");
  
  // State for Check-in/Check-out processes
  const [selectedBooking, setSelectedBooking] = useState<DatPhongResponse | null>(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showCheckOutModal, setShowCheckOutModal] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [discount, setGiamGia] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("TIEN_MAT");
  const [invoice, setInvoice] = useState<HoaDon | null>(null);

  async function loadBookings() {
    setLoading(true);
    try {
      const data = await listAllDatPhong();
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  const filtered = useMemo(() => {
    return bookings.filter(b => {
      const matchesSearch = b.tenKhach.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           b.soDienThoaiKhach.includes(searchTerm) || 
                           b.phong.soPhong.includes(searchTerm);
      
      if (filterType === "ARRIVALS") {
        // Arrivals: chi hien don DA duoc duyet (DA_XAC_NHAN). Don CHO_XAC_NHAN
        // phai duoc duyet o man hinh Duyet dat phong truoc, khong hien o day
        // de tranh nham lan la da san sang nhan phong.
        return matchesSearch && b.trangThai === "DA_XAC_NHAN";
      } else {
        // Departures: currently staying guests
        return matchesSearch && b.trangThai === "DA_CHECKIN";
      }
    });
  }, [bookings, searchTerm, filterType]);

  async function handleCheckIn() {
    if (!selectedBooking) return;
    try {
      await checkInBooking(selectedBooking.maDatPhong);
      setShowCheckInModal(false);
      setSelectedBooking(null);
      loadBookings();
    } catch (err) {
      alert("Lỗi check-in!");
    }
  }

  async function handleOpenCheckOut(booking: DatPhongResponse) {
    setSelectedBooking(booking);
    try {
      // Fetch calculation from server
      const data = await getCheckOutSummary(booking.maDatPhong);
      setSummary(data);
      setShowCheckOutModal(true);
    } catch (err) {
      alert("Không thể tải thông tin thanh toán!");
    }
  }

  async function handleConfirmCheckOut() {
    if (!selectedBooking) return;
    try {
      const result = await confirmCheckOut(selectedBooking.maDatPhong, { 
        hinhThucThanhToan: paymentMethod, 
        giamGia: discount 
      });
      setInvoice(result);
      setShowCheckOutModal(false);
      loadBookings();
    } catch (err) {
      alert("Lỗi check-out!");
    }
  }

  const formatVND = (val: number) => 
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

  return (
    <DashboardLayout title="Điều phối Vận hành & Thanh toán">
      <div className="space-y-10 pb-24">
        {/* Editorial Action Bar */}
        <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-6 bg-white p-2 rounded-full shadow-luxury border border-gray-100 max-w-2xl w-full">
            <div className="flex bg-navy p-1 rounded-full shrink-0">
              <button 
                onClick={() => setFilterType("ARRIVALS")}
                className={`px-8 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${filterType === 'ARRIVALS' ? 'bg-gold text-navy shadow-lg' : 'text-white/40 hover:text-white'}`}
              >
                Nhận phòng
              </button>
              <button 
                onClick={() => setFilterType("DEPARTURES")}
                className={`px-8 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${filterType === 'DEPARTURES' ? 'bg-gold text-navy shadow-lg' : 'text-white/40 hover:text-white'}`}
              >
                Trả phòng
              </button>
            </div>
            <div className="relative flex-1 pr-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gold" size={18} />
              <input 
                type="text" 
                placeholder="Tìm kiếm khách hàng, phòng hoặc số điện thoại..." 
                className="w-full pl-10 py-2 bg-transparent text-sm font-medium text-navy placeholder:text-gray-300 focus:outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="px-6 py-3 bg-gold/5 border border-gold/20 rounded-sm flex items-center gap-3">
                <Sparkles size={16} className="text-gold" />
                <span className="text-[10px] font-bold text-navy uppercase tracking-widest whitespace-nowrap">
                   Hệ thống trực tuyến • {filtered.length} Yêu cầu
                </span>
             </div>
          </div>
        </header>

        {/* Operational Grid */}
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-6 text-gray-200">
             <Loader2 className="animate-spin" size={48} strokeWidth={1} />
             <p className="font-serif italic text-xl tracking-widest uppercase">Đang truy xuất dữ liệu...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((b, idx) => (
              <div key={b.maDatPhong} className="animate-in fade-in slide-in-from-bottom-8 fill-mode-both" style={{ animationDelay: `${idx * 50}ms` }}>
                <BookingCard 
                  booking={b} 
                  onAction={() => {
                    if (b.trangThai === "DA_CHECKIN") handleOpenCheckOut(b);
                    else { setSelectedBooking(b); setShowCheckInModal(true); }
                  }}
                />
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full py-32 bg-white/40 border border-dashed border-gray-200 rounded-sm flex flex-col items-center justify-center gap-4">
                 <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-200">
                    <Search size={32} />
                 </div>
                 <p className="text-gray-400 font-serif italic text-lg">Không tìm thấy yêu cầu nào phù hợp trong danh mục này.</p>
              </div>
            )}
          </div>
        )}

        {/* Check-in Modal */}
        {showCheckInModal && (
          <Modal 
            onClose={() => setShowCheckInModal(false)} 
            title="Xác nhận Giao phòng"
          >
            {selectedBooking && (
              <div className="space-y-8">
                 <div className="p-6 bg-navy text-white rounded-sm relative overflow-hidden group">
                    <div className="absolute inset-0 opacity-5 diagonal-stripes" />
                    <div className="relative z-10 space-y-4">
                       <div className="flex justify-between items-end border-b border-white/10 pb-4">
                          <div className="space-y-1">
                             <span className="text-[9px] font-bold text-gold uppercase tracking-widest">Khách lưu trú</span>
                             <h4 className="text-2xl font-serif">{selectedBooking.tenKhach}</h4>
                          </div>
                          <div className="text-right">
                             <span className="text-[9px] font-bold text-gold uppercase tracking-widest block mb-1">Mã đặt</span>
                             <span className="text-sm font-mono opacity-50">#{selectedBooking.maDatPhong}</span>
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-6 pt-2">
                          <div className="space-y-1">
                             <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest block">Phòng</span>
                             <span className="text-lg font-bold text-gold">{selectedBooking.phong.soPhong}</span>
                          </div>
                          <div className="space-y-1 text-right">
                             <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest block">Hạng phòng</span>
                             <span className="text-sm font-medium">{selectedBooking.phong.loaiPhong.tenLoaiPhong}</span>
                          </div>
                       </div>
                    </div>
                 </div>
                 
                 <div className="flex items-start gap-4 p-4 bg-amber-50 border border-amber-100 rounded-sm">
                    <Zap size={18} className="text-amber-500 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                       <h6 className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">Nghiệp vụ tiền sảnh</h6>
                       <p className="text-xs text-amber-600 leading-relaxed italic">
                         "Yêu cầu nhân viên đối chiếu thông tin định danh (CMND/CCCD/Hộ chiếu) và bàn giao thẻ từ/chìa khoá vật lý cho khách."
                       </p>
                    </div>
                 </div>

                 <div className="flex gap-4 pt-2">
                    <button className="flex-1 btn-primary py-4 text-xs tracking-[0.2em]" onClick={handleCheckIn}>
                      Xác nhận Check-in & Kích hoạt thẻ
                    </button>
                    <button className="px-8 py-4 border border-gray-200 rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-all" onClick={() => setShowCheckInModal(false)}>Đóng</button>
                 </div>
              </div>
            )}
          </Modal>
        )}

        {/* Check-out Modal */}
        {showCheckOutModal && (
          <Modal 
            onClose={() => setShowCheckOutModal(false)} 
            title="Quyết toán & Trả phòng"
          >
            {selectedBooking && summary && (
              <div className="space-y-10">
                 <div className="space-y-6">
                    <div className="flex items-center gap-3">
                       <div className="h-px flex-1 bg-gold/20" />
                       <h5 className="text-[10px] font-bold text-gold uppercase tracking-[0.3em] whitespace-nowrap">Chi tiết khoản thu</h5>
                       <div className="h-px flex-1 bg-gold/20" />
                    </div>
                    
                    <div className="space-y-4">
                       <SummaryItem label="Tiền phòng (Tạm tính)" value={summary.tienPhong} />
                       <SummaryItem label="Dịch vụ tiêu dùng" value={summary.tienDichVu} />
                       <SummaryItem label="Thuế GTGT (10%)" value={summary.thue} isSub />
                       <div className="h-px bg-gray-100 my-4" />
                       <div className="flex justify-between items-center px-4 py-3 bg-navy text-white rounded-sm shadow-xl">
                          <span className="text-xs font-bold uppercase tracking-widest text-gold">Thành tiền</span>
                          <span className="text-2xl font-serif font-bold">
                             {formatVND(summary.tongTien - discount)}
                          </span>
                       </div>
                    </div>
                 </div>
                 
                 <div className="space-y-6">
                    <div className="flex items-center gap-3">
                       <div className="h-px flex-1 bg-gold/20" />
                       <h5 className="text-[10px] font-bold text-gold uppercase tracking-[0.3em] whitespace-nowrap">Xử lý thanh toán</h5>
                       <div className="h-px flex-1 bg-gold/20" />
                    </div>
                    
                    <div className="space-y-6">
                       <div className="group/field">
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 group-focus-within/field:text-gold transition-colors">Chiết khấu / Giảm giá (VND)</label>
                          <div className="relative">
                             <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-200" size={16} />
                             <input 
                                type="number" 
                                className="input-field pl-10 py-3 font-bold text-navy" 
                                placeholder="0"
                                value={discount}
                                onChange={(e) => setGiamGia(Number(e.target.value))}
                             />
                          </div>
                       </div>
                       
                       <div className="group/field">
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 group-focus-within/field:text-gold transition-colors">Phương thức quyết toán</label>
                          <div className="grid grid-cols-3 gap-2">
                             <PaymentToggle active={paymentMethod === 'TIEN_MAT'} onClick={() => setPaymentMethod('TIEN_MAT')} icon={<Banknote size={16} />} label="Tiền mặt" />
                             <PaymentToggle active={paymentMethod === 'CHUYEN_KHOAN'} onClick={() => setPaymentMethod('CHUYEN_KHOAN')} icon={<FileText size={16} />} label="CK" />
                             <PaymentToggle active={paymentMethod === 'THE'} onClick={() => setPaymentMethod('THE')} icon={<CreditCard size={16} />} label="Thẻ" />
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="pt-6 border-t border-gray-100">
                    <button 
                      className="w-full btn-primary py-5 text-[11px] uppercase tracking-[0.3em] shadow-2xl shadow-navy/20 active:scale-[0.98] transition-all" 
                      onClick={handleConfirmCheckOut}
                    >
                      Hoàn tất thanh toán & In Hoá đơn (Folio)
                    </button>
                 </div>
              </div>
            )}
          </Modal>
        )}

        {/* The Folio (PDF-Like Invoice Overlay) */}
        {invoice && createPortal(
          <div className="fixed inset-0 z-[100] bg-navy/95 backdrop-blur-xl flex flex-col no-print">
             {/* Folio Controls - Sticky Bar at Top */}
             <div className="shrink-0 p-6 border-b border-white/10 flex justify-center gap-4 bg-navy/40 backdrop-blur-md animate-in slide-in-from-top-4 duration-500">
                <button className="flex items-center gap-3 px-8 py-3 bg-gold text-navy rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-all shadow-xl active:scale-95" onClick={() => window.print()}>
                  <Printer size={16} /> In Hoá đơn
                </button>
                <button className="flex items-center gap-3 px-8 py-3 bg-white/10 text-white border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-navy transition-all active:scale-95" onClick={() => setInvoice(null)}>
                  <LogOut size={16} /> Đóng Folio
                </button>
             </div>

             <div className="flex-1 overflow-y-auto p-4 md:p-12 scrollbar-hidden">
                <div className="flex items-center justify-center min-h-full">
                   {/* Physical Paper Simulation */}
                   <div className="bg-white max-w-3xl w-full p-8 md:p-12 shadow-2xl rounded-sm relative animate-in zoom-in-95 duration-700">
                      <div className="space-y-12">
                         {/* Letterhead */}
                         <header className="text-center relative">
                            <div className="h-px w-full bg-gold/30 mb-6" />
                            <div className="space-y-4">
                               <h1 className="text-4xl font-serif tracking-tighter uppercase text-navy">Royal <span className="text-gold">Hotel</span></h1>
                               <div className="flex items-center justify-center gap-6">
                                  <span className="h-px w-12 bg-gray-100" />
                                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.6em]">Management Folio • Invoice</p>
                                  <span className="h-px w-12 bg-gray-100" />
                               </div>
                            </div>
                            <div className="h-px w-full bg-gold/30 mt-6" />
                         </header>
                         
                         {/* Folio Meta */}
                         <div className="flex flex-col md:flex-row justify-between gap-8">
                            <div className="space-y-4">
                               <div className="space-y-1">
                                  <h6 className="text-[9px] font-bold text-gold uppercase tracking-[0.3em]">Billed To</h6>
                                  <p className="text-xl font-serif text-navy">{invoice.tenKhach}</p>
                               </div>
                               <div className="space-y-1">
                                  <h6 className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Accomodation</h6>
                                  <p className="text-xs font-medium text-navy">Room {invoice.soPhong} • {new Date(invoice.ngayCheckIn).toLocaleDateString('vi-VN')} - {new Date(invoice.ngayCheckOut).toLocaleDateString('vi-VN')}</p>
                               </div>
                            </div>
                            <div className="md:text-right space-y-4">
                               <div className="space-y-1">
                                  <h6 className="text-[9px] font-bold text-gold uppercase tracking-[0.3em]">Invoice ID</h6>
                                  <p className="text-xl font-serif text-navy">#RH-{invoice.maHoaDon.toString().padStart(6, '0')}</p>
                               </div>
                               <div className="space-y-1">
                                  <h6 className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Issued Date</h6>
                                  <p className="text-xs font-medium text-navy">{new Date(invoice.ngayTao).toLocaleString('vi-VN')}</p>
                               </div>
                            </div>
                         </div>

                         {/* Ledger Table */}
                         <div className="relative">
                            {/* Botanical Watermark */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                               <FileText size={300} strokeWidth={0.5} />
                            </div>
                            
                            <table className="w-full text-xs relative z-10">
                               <thead className="border-b border-navy/10 text-[9px] font-bold text-gray-400 uppercase tracking-[0.4em] text-left">
                                  <tr>
                                     <th className="py-4">Description of Services</th>
                                     <th className="py-4 text-center">Qty</th>
                                     <th className="py-4 text-right">Unit Price</th>
                                     <th className="py-4 text-right">Total (VND)</th>
                                  </tr>
                               </thead>
                               <tbody className="divide-y divide-gray-50">
                                  {invoice.chiTiet.map((item, idx) => (
                                    <tr key={idx} className="group/row">
                                       <td className="py-4 font-medium text-navy">{item.tenNoiDung}</td>
                                       <td className="py-4 text-center text-gray-400">{item.soLuong}</td>
                                       <td className="py-4 text-right text-gray-400">{formatVND(item.donGia)}</td>
                                       <td className="py-4 text-right font-bold text-navy group-hover/row:text-gold transition-colors">{formatVND(item.thanhTien)}</td>
                                    </tr>
                                  ))}
                               </tbody>
                            </table>
                         </div>

                         {/* Reconciliation */}
                         <div className="flex justify-end pt-6">
                            <div className="w-full md:w-72 space-y-3">
                               <div className="flex justify-between text-[10px] text-gray-400 uppercase tracking-widest">
                                  <span>Subtotal</span>
                                  <span>{formatVND(invoice.tongTienPhong + invoice.tongTienDichVu)}</span>
                               </div>
                               <div className="flex justify-between text-[10px] text-danger uppercase tracking-widest">
                                  <span>Discount Applied</span>
                                  <span>-{formatVND(invoice.giamGia)}</span>
                               </div>
                               <div className="flex justify-between text-[10px] text-gray-400 uppercase tracking-widest">
                                  <span>Taxes (VAT 10%)</span>
                                  <span>{formatVND(invoice.thueVAT)}</span>
                               </div>
                               <div className="h-0.5 w-full bg-gold/10 my-3" />
                               <div className="flex justify-between items-baseline pt-1">
                                  <span className="text-[9px] font-bold text-navy uppercase tracking-[0.4em]">Grand Total</span>
                                  <span className="text-2xl font-serif font-bold text-gold underline underline-offset-8 decoration-gold/20">
                                     {formatVND(invoice.tongThanhToan)}
                                  </span>
                               </div>
                               <div className="pt-6 flex justify-between items-center">
                                  <span className="text-[7px] font-bold text-gray-300 uppercase tracking-widest italic">Payment via: {invoice.hinhThucThanhToan.replace('_', ' ')}</span>
                                  <div className="px-2 py-0.5 border border-success/30 bg-success/5 rounded-full text-[7px] font-bold text-success uppercase tracking-widest">Paid In Full</div>
                               </div>
                            </div>
                         </div>

                         {/* Editorial Footer */}
                         <footer className="pt-12 text-center space-y-4 opacity-30">
                            <p className="text-[8px] text-navy uppercase tracking-[0.8em]">Thank you for choosing Royal Hotel Heritage</p>
                            <div className="flex items-center justify-center gap-4">
                               <div className="h-px w-16 bg-gray-200" />
                               <span className="text-[7px] font-mono">DA LAT • VIETNAM</span>
                               <div className="h-px w-16 bg-gray-200" />
                            </div>
                         </footer>
                      </div>
                   </div>
                </div>
             </div>
          </div>,
          document.body
        )}
      </div>
    </DashboardLayout>
  );
}

function SummaryItem({ label, value, isSub = false }: { label: string, value: number, isSub?: boolean }) {
  return (
    <div className={`flex justify-between items-center ${isSub ? 'text-gray-400 pl-4 border-l border-gray-100' : 'text-navy font-medium'}`}>
       <span className="text-xs uppercase tracking-widest">{label}</span>
       <span className={`font-mono ${isSub ? 'text-xs' : 'text-sm font-bold'}`}>
          {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value)}
       </span>
    </div>
  );
}

function PaymentToggle({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-sm border transition-all duration-300 ${
        active 
          ? 'bg-gold/10 border-gold text-gold shadow-lg shadow-gold/5' 
          : 'bg-white border-gray-100 text-gray-300 hover:border-gray-200 hover:text-gray-400'
      }`}
    >
       {icon}
       <span className="text-[8px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}

function BookingCard({ booking, onAction }: { booking: DatPhongResponse, onAction: () => void }) {
  const isCheckedIn = booking.trangThai === "DA_CHECKIN";
  const checkInDate = new Date(booking.ngayGioNhanDuKien);
  const checkOutDate = new Date(booking.ngayGioTraDuKien);
  
  return (
    <div className="group relative bg-white border border-gray-100 rounded-sm p-8 shadow-sm hover:shadow-luxury transition-all duration-700 overflow-hidden min-h-[380px] flex flex-col justify-between">
       {/* Status strip */}
       <div className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-700 group-hover:w-1.5 ${isCheckedIn ? 'bg-gold' : 'bg-success'}`} />
       
       {/* Background botanical hint */}
       <div className="absolute -bottom-10 -right-10 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity duration-1000 rotate-12">
          {isCheckedIn ? <LogOut size={240} /> : <Key size={240} />}
       </div>

       <div className="relative z-10 space-y-8">
          <div className="flex items-start justify-between">
             <div className="space-y-2">
                <span className="text-[9px] font-bold text-gold uppercase tracking-[0.3em] block">
                   {isCheckedIn ? 'Đang lưu trú' : 'Sắp nhận phòng'}
                </span>
                <h4 className="text-2xl font-serif text-navy line-clamp-1 group-hover:text-gold transition-colors duration-500">{booking.tenKhach}</h4>
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                   <Phone size={12} className="text-gray-200" /> {booking.soDienThoaiKhach}
                </div>
             </div>
             <div className="w-14 h-14 rounded-full bg-navy text-white flex flex-col items-center justify-center font-serif shadow-xl group-hover:bg-gold group-hover:text-navy transition-all duration-700 border border-gold/10">
                <span className="text-[8px] font-sans font-bold uppercase tracking-tighter opacity-50">Room</span>
                <span className="text-lg font-bold leading-none">{booking.phong.soPhong}</span>
             </div>
          </div>

          <div className="space-y-4 py-6 border-y border-gray-50 relative">
             <div className="flex justify-between items-center">
                <div className="space-y-1">
                   <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest block">Check-in</span>
                   <span className="text-xs font-bold text-navy">{checkInDate.toLocaleDateString('vi-VN')}</span>
                </div>
                <ArrowRight size={14} className="text-gold/30" />
                <div className="space-y-1 text-right">
                   <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest block">Check-out</span>
                   <span className="text-xs font-bold text-navy">{checkOutDate.toLocaleDateString('vi-VN')}</span>
                </div>
             </div>
             <div className="flex justify-between items-center pt-2">
                <div className="flex items-center gap-2 text-[9px] font-bold text-navy/40 uppercase tracking-widest">
                   <Sparkles size={10} className="text-gold" /> {booking.phong.loaiPhong.tenLoaiPhong}
                </div>
                <div className="px-3 py-1 bg-gray-50 rounded-full text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                   {booking.hinhThucThue === 'THEO_GIO' ? 'Theo giờ' : 'Theo ngày'}
                </div>
             </div>
          </div>
       </div>

       <button 
         className={`relative z-10 w-full py-4 rounded-sm text-[10px] font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-3 transition-all duration-500 group-hover:gap-5 ${
           isCheckedIn 
             ? 'bg-navy text-white hover:bg-gold hover:text-navy shadow-xl shadow-navy/20' 
             : 'bg-white border border-success/20 text-success hover:bg-success hover:text-white'
         }`}
         onClick={onAction}
       >
          {isCheckedIn ? <LogOut size={16} /> : <Key size={16} />}
          {isCheckedIn ? 'Quyết toán & Trả phòng' : 'Xác nhận Nhận phòng'}
       </button>
    </div>
  );
}