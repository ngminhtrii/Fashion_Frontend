import { useState } from "react";
import {
  productApi,
  type ProductImportResult,
} from "../../../repositories/product.repository";

interface ImportProductsModalProps {
  onClose: () => void;
  onImported: () => void;
}

const ImportProductsModal = ({
  onClose,
  onImported,
}: ImportProductsModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ProductImportResult | null>(null);
  const [loading, setLoading] = useState<"template" | "preview" | "commit" | null>(
    null,
  );
  const [message, setMessage] = useState<string | null>(null);

  const busy = loading !== null;
  const canCommit = Boolean(
    file && result && result.errorCount === 0 && !result.committed,
  );

  const downloadTemplate = async () => {
    setLoading("template");
    setMessage(null);
    try {
      const blob = await productApi.downloadImportTemplate();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "mau-nhap-san-pham.xlsx";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage("Không tải được file mẫu");
    } finally {
      setLoading(null);
    }
  };

  const runImport = async (mode: "preview" | "commit") => {
    if (!file) return;
    setLoading(mode);
    setMessage(null);
    try {
      const response = await productApi.importFile(file, mode);
      setResult(response.data);
      setMessage(response.message);
      if (response.data.committed) onImported();
    } catch {
      setResult(null);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-xl font-bold text-slate-900">Nhập sản phẩm từ file</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Mỗi dòng là một SKU (sản phẩm, màu, size). Hệ thống xem trước lỗi
            trước khi ghi.
          </p>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={downloadTemplate}
              disabled={busy}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading === "template" ? "Đang tải..." : "Tải file mẫu"}
            </button>
            <label className="flex min-w-0 flex-1 cursor-pointer items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
              <input
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="sr-only"
                disabled={busy}
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setResult(null);
                  setMessage(null);
                }}
              />
              <span className="truncate">
                {file ? file.name : "Chọn file Excel .xlsx"}
              </span>
            </label>
          </div>

          {message && (
            <p className="text-sm font-medium text-slate-800">{message}</p>
          )}

          {result && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  ["Dòng", result.rowCount],
                  ["Sản phẩm", result.productCount],
                  ["Biến thể", result.variantCount],
                  ["SKU", result.skuCount],
                ].map(([label, value]) => (
                  <div
                    key={String(label)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {label}
                    </p>
                    <p className="text-lg font-semibold text-slate-900">{value}</p>
                  </div>
                ))}
              </div>

              {result.errorCount > 0 ? (
                <div className="overflow-hidden rounded-xl border border-red-200">
                  <div className="border-b border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
                    {result.errorCount} lỗi
                    {result.errorCount > result.errors.length
                      ? `, đang hiện ${result.errors.length} lỗi đầu`
                      : ""}
                  </div>
                  <div className="max-h-64 overflow-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-white text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-3 py-2">Dòng</th>
                          <th className="px-3 py-2">Cột</th>
                          <th className="px-3 py-2">Lỗi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.errors.map((error, index) => (
                          <tr
                            key={`${error.row}-${error.field}-${index}`}
                            className="border-t border-slate-100"
                          >
                            <td className="px-3 py-2 font-mono text-xs">
                              {error.row}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              {error.field}
                            </td>
                            <td className="px-3 py-2 text-slate-800">
                              {error.message}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  File không còn lỗi. Xác nhận để tạo sản phẩm, biến thể và tồn
                  kho.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => runImport("preview")}
            disabled={!file || busy}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading === "preview" ? "Đang kiểm tra..." : "Xem trước"}
          </button>
          <button
            type="button"
            onClick={() => runImport("commit")}
            disabled={!canCommit || busy}
            className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading === "commit" ? "Đang nhập..." : "Xác nhận nhập"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportProductsModal;
