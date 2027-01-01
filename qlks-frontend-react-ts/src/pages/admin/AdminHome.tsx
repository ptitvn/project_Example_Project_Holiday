import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { formatVND } from "../../components/FolioModal";
import { listNhanVien, getRevenueGrowth } from "../../api/adminApi";
import { getTongQuanVanHanh } from "../../api/leTanApi";
import type { RevenueGrowth, TongQuanVanHanh } from "../../types/auth";
import { ArrowUpRight, BedDouble, CalendarPlus, ClipboardCheck, KeyRound,
  LayoutGrid, RefreshCw, Star, Users, Wallet, Clock3 } from "lucide-react";

const shortcuts = [
  ["/le-tan/dat-phong-tai-quay", "Đặt phòng", CalendarPlus],
  ["/le-tan/so-do-phong", "Sơ đồ phòng", LayoutGrid],
  ["/le-tan/nghiep-vu", "Nhận / trả phòng", KeyRound],
  ["/le-tan/duyet-dat-phong", "Duyệt đơn", ClipboardCheck],
] as const;

function Revenue({ data }: { data: RevenueGrowth | null }) {
  const days = data?.danhSachNgay ?? [];
  const total = days.reduce((sum,d) => sum + Number(d.doanhThu), 0);
  const max = Math.max(1, ...days.map(d => d.doanhThu));
  const compact = new Intl.NumberFormat("vi-VN", {notation:"compact", maximumFractionDigits:1});
  return (
    <section className="rw-panel rw-revenue">
      <div className="rw-between">
        <h2>Doanh thu 7 ngày</h2>
        <Link to="/admin/bao-cao-doanh-thu">Báo cáo <ArrowUpRight size={15}/></Link>
      </div>
      {data && days.length ? <>
        <div className="rw-total">
          <strong>{formatVND(total)}</strong>
          <span className={data.phanTramTangTruong < 0 ? "loss" : ""}>
            {data.phanTramTangTruong > 0 ? "+" : ""}{data.phanTramTangTruong.toLocaleString("vi-VN")}% so với 7 ngày trước
          </span>
        </div>
        <div className="rw-chart">
          {days.map(d => {
            const date = d.ngay.slice(5,10).split("-").reverse().join("/");
            return <div key={d.ngay} tabIndex={0} className="rw-day" aria-label={date + ", " + formatVND(d.doanhThu)}>
              <span>{compact.format(d.doanhThu)}</span>
              <div className="rw-plot">
                <div className="rw-column" style={{height:(100 * d.doanhThu / max) + "%"}} />
              </div>
              <small>{date}</small>
              <b>{formatVND(d.doanhThu)}</b>
            </div>;
          })}
        </div>
      </> : <p className="rw-empty">{data ? "Chưa có dữ liệu trong kỳ." : "Chưa tải được báo cáo doanh thu."}</p>}
    </section>
  );
}

function RoomStatus({ overview: o }: { overview: TongQuanVanHanh }) {
  const states = [
    ["Đang ở", o.phongDangO, "#155c50"],
    ["Đã đặt", o.phongDaDat, "#d8a866"],
    ["Đang dọn", o.phongDangDon, "#8496b4"],
    ["Còn trống", o.phongTrong, "#dde9e4"],
  ] as const;
  let end = 0;
  const segments = states.map(([,count,color]) => {
    const start = end;
    end += 100 * count / Math.max(1,o.tongSoPhong);
    return color + " " + start + "% " + end + "%";
  });
  return (
    <section className="rw-panel">
      <div className="rw-between">
        <h2>Tình trạng phòng</h2>
        <Link to="/le-tan/so-do-phong">Sơ đồ <ArrowUpRight size={15}/></Link>
      </div>
      <div className="rw-occupancy">
        <div className="rw-wheel" style={{background:o.tongSoPhong ? "conic-gradient("+segments.join(",")+")" : "#e4ebe8"}}>
          <div><strong>{o.tongSoPhong}</strong>phòng</div>
        </div>
        <ul>{states.map(([name,count,color])=><li key={name}><i style={{background:color}}/>{name}<b>{count}</b></li>)}</ul>
      </div>
    </section>
  );
}

export default function AdminHome() {
  const [overview, setOverview] = useState<TongQuanVanHanh | null>(null);
  const [staff, setStaff] = useState<number | null>(null);
  const [growth, setGrowth] = useState<RevenueGrowth | null>(null);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      getTongQuanVanHanh().catch(() => null),
      listNhanVien().catch(() => null),
      getRevenueGrowth().catch(() => null),
    ]).then(([ov, nvs, gr]) => {
      if (!active) return;
      setOverview(ov);
      setStaff(nvs?.length ?? null);
      setGrowth(gr);
      setLoading(false);
    });
    return () => { active = false; };
  }, [reload]);

  const o = overview;
  const metrics = [
    ["Doanh thu tháng", o ? formatVND(o.doanhThuThangNay) : "—", o ? "Hôm nay · " + formatVND(o.doanhThuHomNay) : "", Wallet, "/admin/bao-cao-doanh-thu"],
    ["Công suất phòng", o ? o.congSuatPhanTram + "%" : "—", o ? o.phongDangO + " / " + o.tongSoPhong + " phòng đang ở" : "", BedDouble, "/le-tan/so-do-phong"],
    ["Điểm đánh giá", o?.tongSoDanhGia ? o.diemDanhGiaTrungBinh + " / 5" : "—", o ? o.tongSoDanhGia + " lượt đánh giá" : "", Star, "/le-tan/danh-gia"],
    ["Nhân sự", staff ?? "—", staff === null ? "Chưa tải được nhân sự" : "Xem danh sách nhân viên", Users, "/admin/nhan-vien"],
  ] as const;
  return (
    <DashboardLayout title="Tổng quan khách sạn">
      <div className="rw-admin" aria-busy={loading}>
        <div className="rw-head">
          <div><p className="rw-eyebrow">Royal Hotel</p><h2>Hoạt động hôm nay</h2></div>
          <div className="rw-actions">
            <button aria-label="Làm mới dữ liệu" title="Làm mới dữ liệu" disabled={loading} onClick={()=>{setLoading(true);setReload(n=>n+1);}}>
              <RefreshCw size={17} className={loading ? "animate-spin" : ""}/>
            </button>
            <Link to="/le-tan/duyet-dat-phong"><ClipboardCheck size={17}/>Đơn chờ duyệt {o && <b>{o.donChoXacNhan}</b>}</Link>
          </div>
        </div>
        {!loading && !o && <p role="alert">Không tải được dữ liệu vận hành. Hãy thử làm mới.</p>}
        <div className="rw-metrics">
          {metrics.map(([label,value,note,Icon,to])=>(
            <Link to={to} key={label}>
              <div><Icon size={17}/>{label}</div>
              <strong>{loading ? "…" : value}</strong>
              <small>{loading ? "Đang tải…" : note}</small>
            </Link>
          ))}
        </div>
        <div className="rw-row">
          <Revenue data={growth}/>
          {o ? <RoomStatus overview={o}/> : <div className="rw-panel rw-empty">{loading ? "Đang tải…" : "Chưa tải được tình trạng phòng."}</div>}
        </div>
        <div className="rw-row">
          <section className="rw-panel">
            <div className="rw-between"><h2>Hoạt động gần đây</h2><Clock3 size={17}/></div>
            <ul className="rw-events">
              {o?.hoatDongGanDay.map((item,i)=><li key={i}>
                <div><strong>{item.tieuDe}</strong><p>{item.moTa}</p></div>
                <time>{item.thoiGian && new Date(item.thoiGian).toLocaleString("vi-VN",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</time>
              </li>)}
            </ul>
            {!o?.hoatDongGanDay.length && <p className="rw-empty">{loading ? "Đang tải…" : o ? "Chưa có hoạt động." : "Chưa tải được hoạt động."}</p>}
          </section>
          <section className="rw-panel">
            <h2>Thao tác nhanh</h2>
            <div className="rw-shortcuts">
              {shortcuts.map(([to,label,Icon])=><Link key={to} to={to}><Icon size={20}/>{label}</Link>)}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
