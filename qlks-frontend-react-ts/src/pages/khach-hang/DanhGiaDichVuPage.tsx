import { useState, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { listDonCuaToi, guiDanhGia, listMaDatPhongDaDanhGia } from "../../api/khachHangApi";
import type { DatPhongResponse } from "../../types/auth";
import { Star, MessageSquare, Send, CheckCircle2, Loader2, Calendar, Hotel, ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * DanhGiaDichVuPage: Allows customers to rate their completed stays.
 * Features:
 * - List of checkout-out bookings to select from.
 * - Interactive 5-star rating.
 * - Detailed feedback submission.
 */
export default function DanhGiaDichVuPage() {
  const [bookings, setBookings] = useState<DatPhongResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBookingId, setSelectedBookingId] = useState<number | "">("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await listDonCuaToi();
        const daCheckout = data.filter(b => b.trangThai === "DA_CHECKOUT");

        let daDanhGiaSet = new Set<number>();
        try {
          const daDanhGiaIds = await listMaDatPhongDaDanhGia();
          daDanhGiaSet = new Set(daDanhGiaIds);
        } catch (err) {
          // Neu API nay loi (vd backend chua co endpoint), van hien thi danh sach don
          // binh thuong, chi la se khong loc duoc don da danh gia.
          console.error("Khong lay duoc danh sach da danh gia:", err);
        }

        // Only show bookings that have been checked out AND not rated yet
        setBookings(daCheckout.filter(b => !daDanhGiaSet.has(b.maDatPhong)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBookingId) return;

    setSubmitting(true);
    try {
      const maDatPhongDaGui = Number(selectedBookingId);
      await guiDanhGia({
        maDatPhong: maDatPhongDaGui,
        soSao: rating,
        noiDung: comment
      });
      // Loai bo ngay khoi danh sach de khong con hien thi lai de chon danh gia
      setBookings(prev => prev.filter(b => b.maDatPhong !== maDatPhongDaGui));
      setSuccess(true);
    } catch (err) {
      alert("Gửi đánh giá thất bại, vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <DashboardLayout title="Đánh giá dịch vụ">
        <div className="max-w-2xl mx-auto py-24 text-center space-y-10 animate-in zoom-in-95 duration-1000">
           <div className="w-28 h-28 bg-success/10 rounded-full flex items-center justify-center mx-auto text-success shadow-2xl shadow-success/10">
              <CheckCircle2 size={56} strokeWidth={1.5} />
           </div>
           <div className="space-y-4">
              <h3 className="text-5xl font-serif text-navy tracking-tight">Trân trọng cảm ơn quý khách</h3>
              <p className="text-gray-400 font-light text-xl italic max-w-lg mx-auto leading-relaxed">
                "Phản hồi của quý khách là món quà quý giá giúp Royal Hotel không ngừng nâng tầm chuẩn mực phục vụ."
              </p>
           </div>
           <div className="pt-10">
              <Link to="/khach-hang" className="btn-primary inline-flex items-center gap-4 px-12 py-5 text-xs tracking-[0.3em] uppercase shadow-luxury">
                 <ArrowLeft size={16} /> Về trang chủ
              </Link>
           </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Đánh giá dịch vụ">
      <div className="max-w-5xl mx-auto space-y-16 pb-32">
        {/* Header Section */}
        <header className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-700">
           <div className="flex items-center gap-3 text-gold uppercase tracking-[0.4em] text-[10px] font-bold">
              <Star size={16} className="fill-gold" />
              <span>Guest Satisfaction Survey • Royal Heritage</span>
           </div>
           <h3 className="text-6xl font-serif text-navy tracking-tighter leading-tight">Lắng nghe <br />trải nghiệm của bạn</h3>
           <p className="text-gray-400 font-light text-xl italic leading-relaxed max-w-3xl">
             "Chúng tôi tin rằng sự hoàn hảo đến từ sự thấu hiểu. <br />Hãy chia sẻ những khoảnh khắc đáng nhớ nhất trong chuyến lưu trú vừa qua."
           </p>
        </header>

        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-6 text-gray-200">
             <Loader2 className="animate-spin" size={48} strokeWidth={1} />
             <p className="font-serif italic text-xl tracking-widest uppercase">Đang tải biểu mẫu...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-20 rounded-sm border border-dashed border-gray-200 text-center space-y-8 shadow-sm">
             <Hotel size={64} className="mx-auto text-gray-100" strokeWidth={1} />
             <div className="space-y-2">
                <p className="text-gray-400 font-serif italic text-2xl">Quý khách hiện chưa có đơn phòng nào đã hoàn tất để thực hiện đánh giá.</p>
                <p className="text-sm text-gray-300 uppercase tracking-widest">Hệ thống chỉ ghi nhận đánh giá cho các đơn đã check-out.</p>
             </div>
             <Link to="/khach-hang/dat-phong" className="btn-primary inline-flex px-10 py-4 uppercase tracking-[0.2em] text-xs">Đặt phòng ngay</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-16 animate-in fade-in slide-in-from-bottom-12 duration-1000">
             <div className="lg:col-span-2 space-y-16">
                {/* Section 1: Selection */}
                <section className="space-y-8">
                   <div className="flex items-center gap-6">
                      <div className="w-10 h-10 rounded-full bg-navy text-gold flex items-center justify-center text-sm font-bold shadow-lg">01</div>
                      <h4 className="text-2xl font-serif text-navy">Lựa chọn chuyến lưu trú cần đánh giá</h4>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {bookings.map(b => (
                        <div 
                          key={b.maDatPhong}
                          onClick={() => setSelectedBookingId(b.maDatPhong)}
                          className={`group cursor-pointer p-8 rounded-sm border transition-all duration-700 relative overflow-hidden flex flex-col justify-between min-h-[200px] ${selectedBookingId === b.maDatPhong ? 'bg-navy border-navy text-white shadow-2xl scale-[1.02]' : 'bg-white border-gray-100 text-navy hover:border-gold/50'}`}
                        >
                           {/* Decorative background number */}
                           <span className="absolute -bottom-4 -right-2 text-7xl font-serif font-black opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                              {b.phong.soPhong}
                           </span>

                           <div className="relative z-10 space-y-4">
                              <span className={`text-[10px] font-bold uppercase tracking-[0.4em] ${selectedBookingId === b.maDatPhong ? 'text-gold' : 'text-gray-400'}`}>Room {b.phong.soPhong}</span>
                              <h5 className="font-serif text-2xl font-bold">{b.phong.loaiPhong.tenLoaiPhong}</h5>
                              <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest opacity-60">
                                 <Calendar size={14} className={selectedBookingId === b.maDatPhong ? 'text-gold' : ''} />
                                 <span>{new Date(b.ngayTao).toLocaleDateString('vi-VN')}</span>
                              </div>
                           </div>
                           
                           {selectedBookingId === b.maDatPhong && (
                             <div className="absolute top-6 right-6 animate-in zoom-in-50 duration-500">
                                <CheckCircle2 size={24} className="text-gold" />
                             </div>
                           )}
                        </div>
                      ))}
                   </div>
                </section>

                {/* Section 2: Input */}
                <section className="space-y-8">
                   <div className="flex items-center gap-6">
                      <div className="w-10 h-10 rounded-full bg-navy text-gold flex items-center justify-center text-sm font-bold shadow-lg">02</div>
                      <h4 className="text-2xl font-serif text-navy">Chia sẻ cảm nhận của quý khách</h4>
                   </div>
                   
                   <div className="space-y-10 bg-white p-12 rounded-sm border border-gray-100 shadow-luxury relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-gold/5 rounded-full -mr-20 -mt-20" />
                      
                      <div className="space-y-4 relative z-10">
                         <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.3em]">Xếp hạng dịch vụ (Stars)</label>
                         <div className="flex gap-4">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setRating(s)}
                                className="group/star transition-all active:scale-90"
                                aria-label={`${s} sao`}
                              >
                                <Star 
                                  size={48} 
                                  strokeWidth={1}
                                  className={`transition-all duration-300 ${s <= rating ? 'fill-gold text-gold scale-110 drop-shadow-md' : 'text-gray-100 hover:text-gold/30'}`} 
                                />
                              </button>
                            ))}
                         </div>
                      </div>

                      <div className="space-y-4 relative z-10">
                         <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.3em]">Nhận xét chi tiết</label>
                         <textarea 
                           className="w-full min-h-[200px] p-6 bg-gray-50/50 border border-gray-100 rounded-sm text-base font-light italic text-navy placeholder:text-gray-300 focus:outline-none focus:border-gold focus:bg-white transition-all resize-none leading-relaxed"
                           placeholder="Quý khách tâm đắc nhất điều gì? Có khía cạnh nào chúng tôi cần cải thiện hơn không?"
                           value={comment}
                           onChange={(e) => setComment(e.target.value)}
                           required
                         />
                      </div>
                   </div>
                </section>
             </div>

             {/* Sticky Sidebar */}
             <div className="space-y-10">
                <div className="bg-navy text-white p-12 rounded-sm relative overflow-hidden group shadow-2xl shadow-navy/40 flex flex-col justify-between min-h-[450px]">
                   <div className="absolute inset-0 opacity-10 diagonal-stripes" />
                   
                   <div className="relative z-10 space-y-10">
                      <div className="space-y-6">
                         <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center">
                            <Star size={28} className="text-gold" />
                         </div>
                         <h5 className="text-3xl font-serif text-gold leading-tight tracking-tight">Vinh danh sự tin tưởng</h5>
                         <p className="text-lg font-light text-white/70 leading-relaxed italic">
                           "Mọi ý kiến đóng góp từ quý khách là nền tảng để chúng tôi duy trì Excellence Standard."
                         </p>
                      </div>
                      
                      <div className="p-6 bg-white/5 border border-white/10 rounded-sm space-y-3">
                         <div className="flex items-center gap-3 text-gold">
                            <Sparkles size={16} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Đặc quyền đánh giá</span>
                         </div>
                         <p className="text-xs text-white/50 leading-relaxed">
                           Nhận ngay mã ưu đãi <b className="text-white">ROYAL-VIP-15</b> cho lần đặt phòng tiếp theo sau khi gửi đánh giá.
                         </p>
                      </div>
                   </div>

                   <button 
                     type="submit"
                     disabled={!selectedBookingId || submitting}
                     className="relative z-10 w-full py-6 bg-gold text-navy rounded-sm text-[11px] font-bold uppercase tracking-[0.4em] hover:bg-white transition-all duration-700 flex items-center justify-center gap-4 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed shadow-xl shadow-gold/5 active:scale-95"
                   >
                      {submitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                      Gửi phản hồi
                   </button>
                </div>

                <div className="p-10 border border-gray-100 rounded-sm bg-white space-y-6 shadow-sm">
                   <div className="flex items-center gap-4 text-gold">
                      <MessageSquare size={24} strokeWidth={1.5} />
                      <h6 className="text-[10px] font-bold uppercase tracking-widest text-navy">Hỗ trợ đặc quyền</h6>
                   </div>
                   <p className="text-sm text-gray-500 font-light leading-relaxed italic">
                     Nếu có bất kỳ vấn đề nào cần được xử lý ngay lập tức, đội ngũ Concierge của chúng tôi luôn sẵn sàng hỗ trợ 24/7.
                   </p>
                   <div className="h-px bg-gray-50 w-full" />
                   <p className="text-xs font-bold text-navy uppercase tracking-widest">Hotline: 1900 8888</p>
                </div>
             </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
