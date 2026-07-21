import DashboardLayout from "../../components/DashboardLayout";
import { Link, useNavigate } from "react-router-dom";
import { Search, Bed, Star, Calendar, Users, MapPin, ArrowRight, Sparkles } from "lucide-react";

interface HomeCard {
  icon: React.ReactNode;
  title: string;
  desc: string;
  status: string;
  isAvailable: boolean;
  span?: string;
  bg?: string;
  textColor?: string;
  image?: string;
  attribution?: string;
  to?: string;
}

const CARDS: HomeCard[] = [
  {
    icon: <Search className="text-gold" size={28} />,
    title: "Tìm & Đặt phòng",
    desc: "Khám phá bộ sưu tập phòng cao cấp, từ Heritage Standard đến Royal Suite với tầm nhìn Panorama tuyệt đẹp và dịch vụ Butler riêng.",
    status: "Sẵn sàng",
    isAvailable: true,
    span: "md:col-span-2 md:row-span-2",
    bg: "bg-navy",
    textColor: "text-white",
    image: "https://images.unsplash.com/photo-1742844552048-410dfdf7b3c7?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTAwNDR8MHwxfHNlYXJjaHwxfHxHcmFuZCUyMGx1eHVyeSUyMGhvdGVsJTIwbG9iYnklMjBvciUyMGFyY2hpdGVjdHVyYWwlMjBleHRlcmlvciUyMHBhbm9yYW1pYyUyMHZpZXclMjBwcmVzdGlnZSUyMGFuZCUyMGVsZWdhbmNlfGVufDB8fHx8MTc4Mzk5MjkxNnww&ixlib=rb-4.1.0&q=85",
    attribution: "Zoshua Colah on Unsplash",
    to: "/khach-hang/dat-phong"
  },
  {
    icon: <Bed className="text-gold" size={24} />,
    title: "Đơn của tôi",
    desc: "Theo dõi trạng thái đơn đặt phòng đã gửi, xem tạm tính và huỷ đơn khi chưa nhận phòng.",
    status: "Sẵn sàng",
    isAvailable: true,
    bg: "bg-white",
    textColor: "text-navy",
    image: "https://images.pexels.com/photos/5379175/pexels-photo-5379175.jpeg",
    attribution: "cottonbro studio on Pexels",
    to: "/khach-hang/don-cua-toi"
  },
  {
    icon: <Star className="text-gold" size={24} />,
    title: "Đánh giá dịch vụ",
    desc: "Chia sẻ trải nghiệm quý báu của bạn để nhận ngay voucher ưu đãi cho lần lưu trú tiếp theo.",
    status: "Sẵn sàng",
    isAvailable: true,
    bg: "bg-white",
    textColor: "text-navy",
    image: "https://images.pexels.com/photos/9335978/pexels-photo-9335978.jpeg",
    attribution: "olia danilevich on Pexels",
    to: "/khach-hang/danh-gia"
  },
];

export default function KhachHangHome() {
  const navigate = useNavigate();

  return (
    <DashboardLayout title="Trang chủ khách hàng">
      {/* Cinematic Hero Section */}
      <section className="-mt-8 -mx-8 mb-16 relative overflow-hidden h-[70vh] min-h-[500px] flex flex-col justify-center">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-[10000ms] scale-110 motion-safe:animate-pulse"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1781455495323-e5a6be9002d7?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTAwNDR8MHwxfHNlYXJjaHwxfHxPY2VhbiUyMHZpZXclMjBmcm9tJTIwYSUyMGx1eHVyeSUyMGhvdGVsJTIwYmFsY29ueSUyMGF0JTIwc3Vuc2V0fGVufDB8fHx8MTc4MzkxNDA4OHww&ixlib=rb-4.1.0&q=85')`,
            animationDuration: '20s'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-navy/20 to-navy/60 z-10" />
        
        <div className="relative z-20 container mx-auto px-10 text-center flex flex-col items-center">
          <div className="flex items-center gap-3 mb-6 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="h-px w-12 bg-gold" />
            <span className="text-gold font-bold uppercase tracking-[0.5em] text-[10px]">
              The Ultimate Escape
            </span>
            <div className="h-px w-12 bg-gold" />
          </div>
          
          <h1 className="text-5xl md:text-8xl font-serif text-white mb-10 leading-tight drop-shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
            Nơi thời gian <br />
            <span className="italic text-gold">ngừng trôi</span>
          </h1>

          {/* Floating Search Bar (Interactive Pattern #input-hero) */}
          <div className="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-1.5 flex flex-col lg:flex-row items-stretch gap-1.5 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500 fill-mode-both">
            <div className="flex-[1.5] flex items-center gap-4 px-6 py-4 bg-gray-50/50 rounded-sm overflow-hidden">
              <MapPin size={22} className="text-gold shrink-0" />
              <div className="flex flex-col items-start min-w-0 w-full overflow-hidden">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Vị trí</span>
                <div className="mask-marquee w-full relative h-5">
                   <div className="animate-marquee inline-flex gap-8 whitespace-nowrap">
                      <span className="text-sm font-bold text-navy">Heritage Boutique & Spa, Da Lat</span>
                      <span className="text-sm font-bold text-navy">Heritage Boutique & Spa, Da Lat</span>
                   </div>
                </div>
              </div>
            </div>

            <div className="flex-1 flex items-center gap-4 px-6 py-4 bg-gray-50/50 rounded-sm">
              <Calendar size={22} className="text-gold shrink-0" />
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Thời gian</span>
                <span className="text-sm font-bold text-navy whitespace-nowrap">
                  {(() => {
                    const today = new Date();
                    const nextWeek = new Date();
                    nextWeek.setDate(today.getDate() + 5);
                    const f = (d: Date) => `${d.getDate()} Th${d.getMonth() + 1}`;
                    return `${f(today)} - ${f(nextWeek)}, ${today.getFullYear()}`;
                  })()}
                </span>
              </div>
            </div>

            <div className="flex-1 flex items-center gap-4 px-6 py-4 bg-gray-50/50 rounded-sm">
              <Users size={22} className="text-gold shrink-0" />
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Khách</span>
                <span className="text-sm font-bold text-navy whitespace-nowrap">02 Người lớn, 01 Trẻ em</span>
              </div>
            </div>

            <button
              onClick={() => navigate("/khach-hang/dat-phong")}
              className="bg-navy text-white px-10 py-5 rounded-sm font-bold text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-navy transition-all duration-500 flex items-center justify-center gap-3 active:scale-95"
            >
              <Search size={16} />
              Kiểm tra phòng
            </button>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <div className="max-w-7xl mx-auto px-6 pb-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-gold mb-4 animate-pulse">
              <Sparkles size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Premium Services</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-serif text-navy mb-6 leading-tight">Dịch vụ cá nhân hoá <br />đến từng chi tiết</h2>
            <p className="text-gray-500 font-light text-lg leading-relaxed italic">
              "Sứ mệnh của chúng tôi không chỉ là mang đến một nơi nghỉ ngơi, <br className="hidden md:block" />
              mà là tạo nên những ký ức vô giá trong hành trình của bạn."
            </p>
          </div>
          <button className="group flex items-center gap-4 text-navy font-bold text-xs tracking-[0.3em] uppercase transition-all hover:text-gold">
            Khám phá thêm <ArrowRight size={20} className="text-gold transition-transform group-hover:translate-x-3" />
          </button>
        </div>

        {/* Asymmetric Bento Grid (Pattern #asymmetric-bento) */}
        <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-8 h-auto lg:min-h-[750px]">
          {CARDS.map((c) => {
            const content = (
              <div
                className={`group relative overflow-hidden rounded-sm p-10 flex flex-col justify-between transition-all duration-700 hover:shadow-2xl hover:-translate-y-2 border border-gray-100 h-full ${c.bg} ${c.textColor} ${c.span || ""} ${c.to ? "cursor-pointer" : ""}`}
              >
                {/* Background Image for Cards */}
                {c.image && (
                  <>
                    <img 
                      src={c.image} 
                      alt={c.attribution} 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-[5000ms] group-hover:scale-110"
                      style={{ width: '100%', height: '100%' }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/40 to-navy/80 z-0" />
                  </>
                )}
                
                {/* Background Accent for Navy Card (pattern only) */}
                {!c.image && c.bg === "bg-navy" && (
                  <div className="absolute inset-0 opacity-5 pointer-events-none diagonal-stripes transition-opacity group-hover:opacity-10" />
                )}
                
                <div className="relative z-10">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-10 transition-transform group-hover:rotate-12 ${c.bg === "bg-navy" || c.image ? "bg-white/10 border border-white/20 backdrop-blur-sm" : "bg-gold/5 border border-gold/10"}`}>
                    {c.icon}
                  </div>
                  
                  <h3 className={`text-3xl font-serif mb-6 leading-tight ${c.bg === "bg-navy" || c.image ? "text-gold" : "text-navy"}`}>
                    {c.title}
                  </h3>
                  <p className={`font-light leading-relaxed text-lg ${c.bg === "bg-navy" || c.image ? "text-white/80" : "text-gray-500"}`}>
                    {c.desc}
                  </p>
                </div>
                
                <div className="relative z-10 pt-10 flex items-center justify-between border-t border-current/20">
                  <span className={`text-[9px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border ${
                    c.isAvailable 
                      ? "bg-success/20 text-success border-success/40" 
                      : "bg-warning/20 text-warning border-warning/40"
                  } backdrop-blur-md`}>
                    {c.status}
                  </span>
                  
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                    c.bg === "bg-navy" || c.image
                      ? "bg-gold text-navy group-hover:bg-white" 
                      : "bg-navy text-white group-hover:bg-gold group-hover:text-navy"
                  }`}>
                    <ArrowRight size={20} />
                  </div>
                </div>
              </div>
            );
            return c.to ? (
              <Link key={c.title} to={c.to} className={`no-underline block ${c.span || ""}`}>{content}</Link>
            ) : (
              <div key={c.title} className={c.span || ""}>{content}</div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
