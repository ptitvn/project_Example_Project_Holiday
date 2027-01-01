import { roomImage } from "./roomPhoto";


export default function RoomImage({ id }: { id: number }) {
  return (
    <div className="relative overflow-hidden aspect-[2/1] bg-navy">
      <img loading="lazy" alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        src={roomImage(id)} />
      <span className="absolute bottom-2 right-3 rounded bg-black/55 px-2 py-1 text-[10px] text-white">Ảnh minh họa</span>
    </div>
  );
}
