import Modal from "./Modal";
import type { HoaDon } from "../types/auth";
import { Printer, CheckCircle2 } from "lucide-react";

const PAYMENT_LABELS: Record<string, string> = {
  TIEN_MAT: "Tiền mặt",
  CHUYEN_KHOAN: "Chuyển khoản ngân hàng",
  THE: "Thẻ ATM / Visa",
};

export function formatVND(val: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.round(val)) + " đ";
}

export function printFolioWindow(invoice: HoaDon) {
  const win = window.open("", "_blank", "width=620,height=780");
  if (!win) return;

  const rows = invoice.chiTiet
    .map(
      (ct) => `
      <tr>
        <td style="padding:8px 4px;border-bottom:1px solid #f1f5f9;">${ct.tenNoiDung}</td>
        <td style="padding:8px 4px;border-bottom:1px solid #f1f5f9;text-align:center;">${ct.soLuong}</td>
        <td style="padding:8px 4px;border-bottom:1px solid #f1f5f9;text-align:right;">${formatVND(ct.donGia)}</td>
        <td style="padding:8px 4px;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:600;">${formatVND(ct.thanhTien)}</td>
      </tr>`
    )
    .join("");

  win.document.write(`
    <html>
      <head>
        <title>Hoá đơn #RH-${invoice.maHoaDon.toString().padStart(6, "0")}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 28px; color: #0f2933; font-size: 13px; line-height: 1.5; }
          .header { text-align: center; border-bottom: 2px solid #0f2933; padding-bottom: 14px; margin-bottom: 16px; }
          .header h1 { margin: 0; font-size: 22px; letter-spacing: 1px; }
          .meta { display: flex; justify-content: space-between; margin-bottom: 16px; gap: 16px; }
          table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 13px; }
          th { text-align: left; padding: 8px 4px; border-bottom: 1px solid #cbd5e1; color: #475569; font-size: 12px; }
          .summary { width: 280px; margin-left: auto; margin-top: 12px; }
          .summary-row { display: flex; justify-content: space-between; padding: 4px 0; }
          .grand { border-top: 2px solid #0f2933; margin-top: 6px; padding-top: 8px; font-weight: bold; font-size: 16px; }
          .footer { text-align: center; margin-top: 28px; color: #64748b; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>ROYAL HOTEL</h1>
          <div>PHIẾU QUYẾT TOÁN & HOÁ ĐƠN GTGT</div>
          <div>Mã số: <strong>#RH-${invoice.maHoaDon.toString().padStart(6, "0")}</strong></div>
        </div>
        <div class="meta">
          <div>
            <div><strong>Khách hàng:</strong> ${invoice.tenKhach}</div>
            <div><strong>Số phòng:</strong> Phòng ${invoice.soPhong}</div>
          </div>
          <div style="text-align:right;">
            <div><strong>Nhận phòng:</strong> ${invoice.ngayCheckIn ? new Date(invoice.ngayCheckIn).toLocaleString("vi-VN") : "—"}</div>
            <div><strong>Trả phòng:</strong> ${invoice.ngayCheckOut ? new Date(invoice.ngayCheckOut).toLocaleString("vi-VN") : "—"}</div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Nội dung</th>
              <th style="text-align:center;">SL</th>
              <th style="text-align:right;">Đơn giá</th>
              <th style="text-align:right;">Thành tiền</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="summary">
          <div class="summary-row"><span>Tiền phòng:</span><span>${formatVND(invoice.tongTienPhong)}</span></div>
          <div class="summary-row"><span>Tiền dịch vụ:</span><span>${formatVND(invoice.tongTienDichVu)}</span></div>
          <div class="summary-row"><span>Thuế GTGT (10%):</span><span>${formatVND(invoice.thueVAT)}</span></div>
          ${invoice.giamGia > 0 ? `<div class="summary-row" style="color:#dc2626;"><span>Chiết khấu / Khuyến mãi:</span><span>-${formatVND(invoice.giamGia)}</span></div>` : ""}
          <div class="summary-row grand"><span>Tổng thanh toán:</span><span>${formatVND(invoice.tongThanhToan)}</span></div>
          <div class="summary-row" style="font-size:12px;color:#475569;"><span>Phương thức:</span><span>${PAYMENT_LABELS[invoice.hinhThucThanhToan] || invoice.hinhThucThanhToan}</span></div>
        </div>
        <div class="footer">Cảm ơn quý khách đã lưu trú tại Royal Hotel! Hẹn gặp lại quý khách.</div>
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

export default function FolioModal({ invoice, onClose }: { invoice: HoaDon; onClose: () => void }) {
  return (
    <Modal
      title={`Hoá đơn #RH-${invoice.maHoaDon.toString().padStart(6, "0")}`}
      subtitle={`Ngày lập: ${new Date(invoice.ngayTao).toLocaleString("vi-VN")}`}
      maxWidth="2xl"
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-sm">
          <div>
            <span className="text-xs text-slate-500 block">Khách hàng</span>
            <strong className="text-navy">{invoice.tenKhach}</strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Phòng</span>
            <strong className="text-navy">Phòng {invoice.soPhong}</strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Nhận phòng</span>
            <span className="font-medium text-slate-700 text-xs">
              {invoice.ngayCheckIn ? new Date(invoice.ngayCheckIn).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "—"}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Trả phòng</span>
            <span className="font-medium text-slate-700 text-xs">
              {invoice.ngayCheckOut ? new Date(invoice.ngayCheckOut).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "—"}
            </span>
          </div>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 text-left">Hạng mục thanh toán</th>
                <th className="px-4 py-2.5 text-center">SL</th>
                <th className="px-4 py-2.5 text-right">Đơn giá</th>
                <th className="px-4 py-2.5 text-right">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.chiTiet.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2.5 font-medium text-slate-800">{item.tenNoiDung}</td>
                  <td className="px-4 py-2.5 text-center text-slate-600">{item.soLuong}</td>
                  <td className="px-4 py-2.5 text-right text-slate-600">{formatVND(item.donGia)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-navy">{formatVND(item.thanhTien)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Tiền phòng</span>
            <span className="font-medium text-slate-800">{formatVND(invoice.tongTienPhong)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Tiền dịch vụ đi kèm</span>
            <span className="font-medium text-slate-800">{formatVND(invoice.tongTienDichVu)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Thuế GTGT (10%)</span>
            <span className="font-medium text-slate-800">{formatVND(invoice.thueVAT)}</span>
          </div>
          {invoice.giamGia > 0 && (
            <div className="flex justify-between text-red-600">
              <span>Chiết khấu / Khuyến mãi</span>
              <span className="font-medium">-{formatVND(invoice.giamGia)}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-2.5 border-t border-slate-200 text-base font-bold text-navy">
            <span>Tổng thanh toán</span>
            <span className="text-lg text-emerald-700">{formatVND(invoice.tongThanhToan)}</span>
          </div>
          <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
            <span>Phương thức: <strong>{PAYMENT_LABELS[invoice.hinhThucThanhToan] || invoice.hinhThucThanhToan}</strong></span>
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
              <CheckCircle2 size={14} /> Đã thanh toán
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button onClick={() => printFolioWindow(invoice)} className="btn-secondary">
            <Printer size={16} /> In hoá đơn
          </button>
          <button onClick={onClose} className="btn-primary px-6">
            Đóng
          </button>
        </div>
      </div>
    </Modal>
  );
}
