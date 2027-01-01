import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, Crown } from "lucide-react";
import "./royal.css";

const gallery = [
  ["1566073771259-6a8506099945", "Hồ bơi ngoài trời"],
  ["1611892440504-42a792e24d32", "Phòng hướng vườn"],
  ["1542314831-068cd1dbfeeb", "Khách sạn về đêm"],
];

export default function AuthShell({ register = false, children }: { register?: boolean; children: ReactNode }) {
  const [scene, setScene] = useState(register ? 1 : 0);
  const { state } = useLocation();
  return (
    <main className="royal-access" data-register={register}>
      <div className="access-view" aria-hidden="true">
        {gallery.map(([id], index) => (
          <img key={id} src={`/hotel/${id}.jpg`} alt="" className={index === scene ? "is-lit" : ""} />
        ))}
      </div>
      <header>
        <Link to="/" className="rw-brand"><Crown /> Royal Hotel</Link>
        <Link to="/" className="access-back"><ArrowLeft size={16}/> Trang chủ</Link>
      </header>
      <div className="access-stage">
        <section className="access-copy">
          <p className="rw-eyebrow">Royal Hotel</p>
          <p className="access-heading">{register ? "Kỳ nghỉ mới" : "Chào mừng"}<br/><em>{register ? "đang đợi bạn." : "bạn trở lại."}</em></p>
          <div className="access-tour" role="group" aria-label="Ảnh minh họa">
            <button type="button" aria-label="Ảnh trước" onClick={() => setScene((scene+2)%3)}><ArrowLeft size={18}/></button>
            <button type="button" aria-label="Ảnh sau" onClick={() => setScene((scene+1)%3)}><ArrowRight size={18}/></button>
            <div key={scene} aria-live="polite"><span>0{scene+1} / 03</span>{gallery[scene][1]}</div>
          </div>
        </section>
        <section className="access-panel">
          <nav aria-label="Tài khoản">
            <Link to="/login" state={state} aria-current={!register ? "page" : undefined}>Đăng nhập</Link>
            <Link to="/register" state={state} aria-current={register ? "page" : undefined}>Đăng ký</Link>
          </nav>
          <div>
            <h1>{register ? "Tạo tài khoản" : "Đăng nhập"}</h1>
            <p>{register ? "Lưu thông tin và theo dõi các lần đặt phòng." : "Dùng email hoặc tên đăng nhập để tiếp tục."}</p>
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
