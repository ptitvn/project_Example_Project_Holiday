import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const scenes = [
  ["1566073771259-6a8506099945", "Bên hồ bơi"],
  ["1618773928121-c32242e63f39", "Không gian nghỉ ngơi"],
  ["1542314831-068cd1dbfeeb", "Khách sạn về đêm"],
];

export default function HotelGallery() {
  const [active, setActive] = useState(0);
  function step(by: number) {
    setActive((n) => (n + by + scenes.length) % scenes.length);
  }

  return (
    <>
      <div className="rh-panorama" aria-hidden="true">
        {scenes.map(([photo], i) => (
          <img key={photo} src={`/hotel/${photo}.jpg`} alt="" fetchPriority={i === 0 ? "high" : "low"}
            className={active === i ? "visible-scene" : ""} />
        ))}
      </div>
      <div className="rh-gallery" role="group" aria-label="Ảnh minh họa khách sạn">
        <div className="rh-orbit">
          {scenes.map(([photo, name], i) => (
            <button key={photo} type="button" aria-label={name} aria-pressed={active === i}
              onClick={() => setActive(i)} data-pos={(i - active + scenes.length) % scenes.length}>
              <img src={`/hotel/${photo}.jpg`} alt="" />
            </button>
          ))}
        </div>
        <div className="rh-controls">
          <div aria-live="polite"><small>0{active+1} / 03</small><span>{scenes[active][1]}</span></div>
          <button type="button" aria-label="Ảnh trước" onClick={() => step(-1)}><ArrowLeft size={18}/></button>
          <button type="button" aria-label="Ảnh tiếp theo" onClick={() => step(1)}><ArrowRight size={18}/></button>
        </div>
      </div>
    </>
  );
}
