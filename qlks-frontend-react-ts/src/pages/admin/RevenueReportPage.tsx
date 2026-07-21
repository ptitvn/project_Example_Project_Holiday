import { useEffect, useState, useMemo } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { listHoaDon, getRevenueStats } from "../../api/adminApi";
import type { HoaDon, RevenueStats } from "../../types/auth";
import { 
  Search, 
  DollarSign, 
  FileText, 
  Printer, 
  Filter,
  ArrowUpRight,
  ArrowRight,
  Loader2,
  CalendarDays,
  Zap,
  BarChart3,
  CreditCard,
  Banknote,
  LogOut,
  X
} from "lucide-react";

/**
 * RevenueReportPage for Admin:
 * - Date range selection
 * - Revenue statistics
 * - Detailed invoice table
 */
export default function RevenueReportPage() {
  const [tuNgay, setTuNgay] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [denNgay, setDenNgay] = useState(() => new Date().toISOString().split('T')[0]);
  
  const [invoices, setInvoices] = useState<HoaDon[]>([]);
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<HoaDon | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [invData, statsData] = await Promise.all([
        listHoaDon(tuNgay, denNgay),
        getRevenueStats(tuNgay, denNgay)
      ]);
      setInvoices(invData);
      setStats(statsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [tuNgay, denNgay]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => 
      inv.tenKhach.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.soPhong.includes(searchTerm) ||
      inv.maHoaDon.toString().includes(searchTerm)
    );
  }, [invoices, searchTerm]);

  const formatVND = (val: number) => 
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

  return (
    <>
    <DashboardLayout title="Báo cáo Doanh thu & Hoá đơn">
      <div className="space-y-12 pb-24 animate-in fade-in duration-700">
        
        {/* Editorial Top Section: Filter & Period */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-2xl space-y-4">
             <div className="flex items-center gap-2 text-gold mb-2 uppercase tracking-[0.4em] text-[10px] font-bold">
               <BarChart3 size={16} />
               <span>Financial Operations Intelligence</span>
             </div>
             <h3 className="text-4xl font-serif text-navy leading-tight">Phân tích Hiệu suất <br />Kinh doanh Hệ thống</h3>
             <p className="text-gray-400 font-light italic leading-relaxed">
               "Theo dõi dòng tiền, quản lý biên lợi nhuận và tối ưu hoá doanh thu từ các dịch vụ đặc quyền Royal Service."
             </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-2 rounded-sm border border-gray-100 shadow-luxury">
             <div className="flex items-center gap-3 px-4 py-2 border-r border-gray-100 group">
                <CalendarDays size={18} className="text-gold" />
                <div className="flex flex-col">
                   <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">Từ ngày</span>
                   <input 
                      type="date" 
                      className="text-xs font-bold text-navy focus:outline-none bg-transparent cursor-pointer" 
                      value={tuNgay}
                      onChange={(e) => setTuNgay(e.target.value)}
                   />
                </div>
             </div>
             <div className="flex items-center gap-3 px-4 py-2 group">
                <CalendarDays size={18} className="text-gold" />
                <div className="flex flex-col">
                   <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">Đến ngày</span>
                   <input 
                      type="date" 
                      className="text-xs font-bold text-navy focus:outline-none bg-transparent cursor-pointer" 
                      value={denNgay}
                      onChange={(e) => setDenNgay(e.target.value)}
                   />
                </div>
             </div>
             <button 
               className="p-4 bg-navy text-white hover:bg-gold hover:text-navy transition-all duration-500 rounded-sm"
               onClick={loadData}
             >
                <Filter size={18} />
             </button>
          </div>
        </header>

        {/* Hero Metrics Cluster */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <MetricCard 
              label="Tổng doanh thu" 
              value={stats ? formatVND(stats.tongDoanhThu) : '---'} 
              icon={<DollarSign size={28} />} 
              loading={loading}
              highlight
           />
           <MetricCard 
              label="Lưu trú (Rooms)" 
              value={stats ? formatVND(stats.doanhThuPhong) : '---'} 
              icon={<LogOut size={24} />} 
              loading={loading}
           />
           <MetricCard 
              label="Tiện ích (Services)" 
              value={stats ? formatVND(stats.doanhThuDichVu) : '---'} 
              icon={<Zap size={24} />} 
              loading={loading}
           />
        </div>

        {/* Detailed Ledger Section */}
        <section className="space-y-8">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <h4 className="text-2xl font-serif text-navy whitespace-nowrap">Danh sách Hoá đơn (Folios)</h4>
                <div className="h-px w-40 bg-gradient-to-r from-gray-200 to-transparent" />
              </div>
              
              <div className="relative max-w-sm w-full">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gold" size={16} />
                 <input 
                    type="text" 
                    placeholder="Tìm theo tên khách, phòng, mã số..." 
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-100 rounded-sm text-xs font-medium focus:outline-none focus:border-gold transition-all shadow-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                 />
              </div>
           </div>

           <div className="bg-white border border-gray-100 rounded-sm shadow-luxury overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                   <thead>
                      <tr className="bg-gray-50/50 border-b border-gray-100">
                         <th className="px-8 py-5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Mã Folio</th>
                         <th className="px-8 py-5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Khách hàng / Phòng</th>
                         <th className="px-8 py-5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Thời gian</th>
                         <th className="px-8 py-5 text-right text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Phương thức</th>
                         <th className="px-8 py-5 text-right text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Tổng thanh toán</th>
                         <th className="px-8 py-5 text-center text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Thao tác</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                      {loading ? (
                        <tr>
                           <td colSpan={6} className="px-8 py-32 text-center">
                              <Loader2 className="animate-spin inline-block text-gold mb-4" size={32} strokeWidth={1} />
                              <p className="font-serif italic text-gray-400">Đang đồng bộ dữ liệu sổ cái...</p>
                           </td>
                        </tr>
                      ) : filteredInvoices.map((inv) => (
                        <tr key={inv.maHoaDon} className="group hover:bg-gray-50/50 transition-colors">
                           <td className="px-8 py-6">
                              <span className="font-mono text-xs text-gold">#RH-{inv.maHoaDon.toString().padStart(6, '0')}</span>
                           </td>
                           <td className="px-8 py-6">
                              <div className="flex flex-col">
                                 <span className="font-serif text-base text-navy font-bold">{inv.tenKhach}</span>
                                 <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">Phòng {inv.soPhong}</span>
                              </div>
                           </td>
                           <td className="px-8 py-6 text-xs text-gray-500">
                              {new Date(inv.ngayTao).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}
                           </td>
                           <td className="px-8 py-6 text-right">
                              <PaymentBadge method={inv.hinhThucThanhToan} />
                           </td>
                           <td className="px-8 py-6 text-right">
                              <span className="font-serif text-lg font-bold text-navy">{formatVND(inv.tongThanhToan)}</span>
                           </td>
                           <td className="px-8 py-6">
                              <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button
                                    className="p-2.5 rounded-sm bg-white border border-gray-100 text-gray-400 hover:text-navy hover:border-navy transition-all"
                                    title="In Hoá đơn"
                                    onClick={() => inHoaDon(inv, formatVND)}
                                 >
                                    <Printer size={14} />
                                 </button>
                                 <button
                                    className="p-2.5 rounded-sm bg-navy text-white hover:bg-gold hover:text-navy transition-all"
                                    title="Xem chi tiết"
                                    onClick={() => setSelectedInvoice(inv)}
                                 >
                                    <ArrowRight size={14} />
                                 </button>
                              </div>
                           </td>
                        </tr>
                      ))}
                      {!loading && filteredInvoices.length === 0 && (
                        <tr>
                           <td colSpan={6} className="px-8 py-32 text-center text-gray-400 font-serif italic text-lg">
                              Không có dữ liệu trong khoảng thời gian đã chọn.
                           </td>
                        </tr>
                      )}
                   </tbody>
                </table>
              </div>
              
              {/* Pagination Placeholder */}
              <footer className="px-8 py-6 bg-gray-50/30 border-t border-gray-100 flex items-center justify-between">
                 <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">Hiển thị {filteredInvoices.length} bản ghi</span>
                 <div className="flex gap-2">
                    <button className="px-4 py-2 border border-gray-200 rounded-sm text-[10px] font-bold text-gray-400 disabled:opacity-30" disabled>Trang trước</button>
                    <button className="px-4 py-2 border border-gray-200 rounded-sm text-[10px] font-bold text-gray-400 disabled:opacity-30" disabled>Trang tiếp</button>
                 </div>
              </footer>
           </div>
        </section>
      </div>
    </DashboardLayout>
    {selectedInvoice && (
      <InvoiceDetailModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        onPrint={() => inHoaDon(selectedInvoice, formatVND)}
      />
    )}
    </>
  );
}

function MetricCard({ label, value, icon, loading, highlight = false }: any) {
  return (
    <div className={`group relative p-10 rounded-sm border transition-all duration-700 hover:shadow-luxury flex flex-col gap-10 overflow-hidden ${highlight ? 'bg-navy border-navy text-white shadow-2xl shadow-navy/20' : 'bg-white border-gray-100 text-navy'}`}>
       {/* Visual Accent */}
       <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-125 duration-1000 ${highlight ? 'bg-gold/10' : 'bg-gold/5'}`} />
       
       <div className="flex items-center justify-between relative z-10">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-700 group-hover:scale-110 group-hover:rotate-12 border ${highlight ? 'bg-white/5 border-white/10 text-gold' : 'bg-gold/5 border-gold/10 text-gold'}`}>
             {icon}
          </div>
          <ArrowUpRight size={20} className={highlight ? 'text-white/20' : 'text-gray-100'} />
       </div>

       <div className="space-y-2 relative z-10">
          <p className={`text-[10px] font-bold uppercase tracking-[0.4em] ${highlight ? 'text-white/40' : 'text-gray-400'}`}>{label}</p>
          <h5 className={`text-4xl font-serif font-bold tracking-tighter ${loading ? 'animate-pulse opacity-20' : ''} ${highlight ? 'text-gold' : 'text-navy'}`}>
            {value}
          </h5>
       </div>

       <div className="absolute inset-0 opacity-5 pointer-events-none diagonal-stripes" />
    </div>
  );
}

function PaymentBadge({ method }: { method: string }) {
  const configs: any = {
    TIEN_MAT: { label: 'Tiền mặt', icon: <Banknote size={10} />, bg: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    CHUYEN_KHOAN: { label: 'Chuyển khoản', icon: <FileText size={10} />, bg: 'bg-blue-50 text-blue-600 border-blue-100' },
    THE: { label: 'Thẻ ATM/Visa', icon: <CreditCard size={10} />, bg: 'bg-purple-50 text-purple-600 border-purple-100' },
  };
  const c = configs[method] || configs.TIEN_MAT;
  
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[9px] font-bold uppercase tracking-widest ${c.bg}`}>
       {c.icon}
       {c.label}
    </div>
  );
}

function InvoiceDetailModal({ invoice, onClose, onPrint }: { invoice: HoaDon; onClose: () => void; onPrint: () => void }) {
  const formatVND = (val: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 backdrop-blur-sm p-6" onClick={onClose}>
      <div
        className="bg-white rounded-sm shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">Hoá đơn</span>
            <h3 className="text-2xl font-serif text-navy font-bold">#RH-{invoice.maHoaDon.toString().padStart(6, '0')}</h3>
          </div>
          <button className="p-2 rounded-sm hover:bg-gray-100 text-gray-400 hover:text-navy transition-colors" onClick={onClose}>
            <X size={18} />
          </button>
        </header>

        <div className="px-8 py-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mb-1">Khách hàng</p>
              <p className="font-serif text-navy font-bold">{invoice.tenKhach}</p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mb-1">Phòng</p>
              <p className="font-serif text-navy font-bold">{invoice.soPhong}</p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mb-1">Check-in</p>
              <p className="text-sm text-gray-600">
                {invoice.ngayCheckIn ? new Date(invoice.ngayCheckIn).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mb-1">Check-out</p>
              <p className="text-sm text-gray-600">
                {invoice.ngayCheckOut ? new Date(invoice.ngayCheckOut).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
              </p>
            </div>
          </div>

          {invoice.chiTiet.length > 0 && (
            <div>
              <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mb-3">Dịch vụ đã sử dụng</p>
              <div className="border border-gray-100 rounded-sm divide-y divide-gray-50">
                {invoice.chiTiet.map((ct) => (
                  <div key={ct.maCTHD} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="text-gray-600">{ct.tenNoiDung} <span className="text-gray-300">× {ct.soLuong}</span></span>
                    <span className="font-medium text-navy">{formatVND(ct.thanhTien)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-gray-100 pt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Tiền phòng</span>
              <span className="text-navy font-medium">{formatVND(invoice.tongTienPhong)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Tiền dịch vụ</span>
              <span className="text-navy font-medium">{formatVND(invoice.tongTienDichVu)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Thuế VAT</span>
              <span className="text-navy font-medium">{formatVND(invoice.thueVAT)}</span>
            </div>
            {invoice.giamGia > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Giảm giá</span>
                <span className="text-danger font-medium">-{formatVND(invoice.giamGia)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-lg pt-2 border-t border-gray-100">
              <span className="font-serif text-navy font-bold">Tổng thanh toán</span>
              <span className="font-serif text-gold font-bold">{formatVND(invoice.tongThanhToan)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <PaymentBadge method={invoice.hinhThucThanhToan} />
            <span className="text-xs text-gray-400">
              Lập lúc {new Date(invoice.ngayTao).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}
            </span>
          </div>
        </div>

        <footer className="px-8 py-5 border-t border-gray-100 flex justify-end gap-3">
          <button
            className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 rounded-sm text-xs font-bold text-navy hover:border-navy transition-all"
            onClick={onPrint}
          >
            <Printer size={14} /> In hoá đơn
          </button>
          <button
            className="px-5 py-2.5 bg-navy text-white rounded-sm text-xs font-bold hover:bg-gold hover:text-navy transition-all"
            onClick={onClose}
          >
            Đóng
          </button>
        </footer>
      </div>
    </div>
  );
}

/** Mo cua so in rieng cho 1 hoa don, dinh dang gon gang, khong phu thuoc CSS cua trang chinh. */
function inHoaDon(invoice: HoaDon, formatVND: (val: number) => string) {
  const cuaSo = window.open("", "_blank", "width=480,height=700");
  if (!cuaSo) return;

  const dongDichVu = invoice.chiTiet
    .map(
      (ct) => `
        <tr>
          <td style="padding:4px 0;">${ct.tenNoiDung} × ${ct.soLuong}</td>
          <td style="padding:4px 0; text-align:right;">${formatVND(ct.thanhTien)}</td>
        </tr>`
    )
    .join("");

  cuaSo.document.write(`
    <html>
      <head>
        <title>Hoá đơn #RH-${invoice.maHoaDon.toString().padStart(6, "0")}</title>
        <style>
          body { font-family: Georgia, serif; padding: 24px; color: #1a2440; }
          h1 { font-size: 18px; margin-bottom: 4px; }
          .muted { color: #888; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
          .total-row td { border-top: 1px solid #ccc; padding-top: 8px; font-weight: bold; font-size: 16px; }
          hr { border: none; border-top: 1px solid #eee; margin: 12px 0; }
        </style>
      </head>
      <body>
        <h1>ROYAL HOTEL</h1>
        <div class="muted">Hoá đơn #RH-${invoice.maHoaDon.toString().padStart(6, "0")}</div>
        <hr />
        <div><strong>Khách hàng:</strong> ${invoice.tenKhach}</div>
        <div><strong>Phòng:</strong> ${invoice.soPhong}</div>
        <div><strong>Ngày lập:</strong> ${new Date(invoice.ngayTao).toLocaleString("vi-VN")}</div>
        <table>
          ${dongDichVu}
          <tr><td style="padding:4px 0;">Tiền phòng</td><td style="text-align:right;">${formatVND(invoice.tongTienPhong)}</td></tr>
          <tr><td style="padding:4px 0;">Tiền dịch vụ</td><td style="text-align:right;">${formatVND(invoice.tongTienDichVu)}</td></tr>
          <tr><td style="padding:4px 0;">Thuế VAT</td><td style="text-align:right;">${formatVND(invoice.thueVAT)}</td></tr>
          ${invoice.giamGia > 0 ? `<tr><td style="padding:4px 0;">Giảm giá</td><td style="text-align:right;">-${formatVND(invoice.giamGia)}</td></tr>` : ""}
          <tr class="total-row"><td>Tổng thanh toán</td><td style="text-align:right;">${formatVND(invoice.tongThanhToan)}</td></tr>
        </table>
      </body>
    </html>
  `);
  cuaSo.document.close();
  cuaSo.focus();
  cuaSo.print();
}