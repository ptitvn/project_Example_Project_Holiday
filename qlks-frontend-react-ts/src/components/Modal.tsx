import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Modal dung chung cho cac form tao/sua (Nhan vien, Phong, Loai phong...).
 *
 * Ghi chu ky thuat quan trong (2 loi da tung gap va sua o day):
 *
 * 1) Dung createPortal de render thang ra <body>, thoat khoi stacking context
 *    cua DashboardLayout (vi <main> co animation tren opacity se tu tao ra
 *    stacking context moi, khien header de len modal du z-index modal co cao
 *    bao nhieu).
 *
 * 2) TACH rieng khung bo goc (outer) va vung cuon noi dung (inner scroll).
 *    Neu dat ca "rounded-lg" va "overflow-y-auto" tren CUNG 1 the, khi noi
 *    dung du dai de hien thanh scrollbar, scrollbar cua trinh duyet (nhat la
 *    Chrome/Windows) se ve de len phan bo goc, lam goc do bi "cat vuong" mat
 *    tham my - day chinh la ly do modal "Them hang phong moi" (nhieu field,
 *    de tran) bi vuong goc trong khi 2 modal it field hon (khong can cuon)
 *    thi khong bi. Tach thanh 2 lop: lop ngoai chi lo bo goc/do bong/overflow-
 *    hidden, lop trong (khong bo goc) moi la noi thuc su co overflow-y-auto -
 *    nhu vay scrollbar chi ton tai o phan khong bo goc, khong bao gio cat
 *    goc nua du noi dung ngan hay dai.
 */
export default function Modal({ title, onClose, children }: ModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/60 backdrop-blur-sm p-6 animate-in fade-in"
      onClick={onClose}
    >
      {/* Lop NGOAI: chi lo bo goc + do bong + overflow-hidden. KHONG dat overflow-y-auto o day. */}
      <div
        className="flex w-full max-w-lg max-h-[90vh] flex-col overflow-hidden rounded-lg bg-white shadow-luxury animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between px-8 py-6 border-b border-gray-100">
          <h4 className="font-serif text-2xl text-navy">{title}</h4>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-50 hover:text-navy"
            onClick={onClose}
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>
        {/* Lop TRONG: khong bo goc, day la noi thuc su cuon - scrollbar se khong bao gio cat goc. */}
        <div className="overflow-y-auto px-8 pb-8">{children}</div>
      </div>
    </div>,
    document.body
  );
}