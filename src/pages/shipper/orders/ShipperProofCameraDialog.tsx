import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";

type ShipperProofCameraDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  acting: boolean;
  onClose: () => void;
  onConfirm: (file: File) => void;
};

const stopStream = (stream: MediaStream | null) => {
  stream?.getTracks().forEach((track) => track.stop());
};

const ShipperProofCameraDialog = ({
  open,
  title,
  description,
  confirmLabel,
  acting,
  onClose,
  onConfirm,
}: ShipperProofCameraDialogProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [cameraError, setCameraError] = useState("");
  const [starting, setStarting] = useState(false);

  const releaseCamera = useCallback(() => {
    stopStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError("");
    setStarting(true);
    releaseCamera();
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Thiết bị không hỗ trợ mở camera. Hãy chọn ảnh từ máy.");
      setStarting(false);
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" } },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: true,
        });
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError(
        "Không mở được camera. Hãy cấp quyền camera hoặc chọn ảnh từ máy.",
      );
    } finally {
      setStarting(false);
    }
  }, [releaseCamera]);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    void startCamera();
    return () => {
      releaseCamera();
      setPreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return null;
      });
    };
  }, [open, releaseCamera, startCamera]);

  if (!open) return null;

  const setCapturedFile = (next: File | null) => {
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return next ? URL.createObjectURL(next) : null;
    });
    setFile(next);
    if (next) releaseCamera();
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) {
      toast.error("Camera chưa sẵn sàng. Vui lòng đợi hoặc chọn ảnh từ máy.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      toast.error("Không chụp được ảnh. Vui lòng thử lại.");
      return;
    }
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          toast.error("Không chụp được ảnh. Vui lòng thử lại.");
          return;
        }
        setCapturedFile(new File([blob], "proof.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.85,
    );
  };

  const confirm = () => {
    if (!file) {
      toast.error("Vui lòng chụp ảnh trước khi xác nhận");
      return;
    }
    onConfirm(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={() => {
        if (!acting) onClose();
      }}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{description}</p>

        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={
              previewUrl
                ? "hidden"
                : "aspect-[4/3] w-full object-cover"
            }
          />
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Ảnh vừa chụp"
              className="aspect-[4/3] w-full object-contain"
            />
          ) : null}
        </div>

        {cameraError ? (
          <p className="mt-3 text-sm text-rose-700">{cameraError}</p>
        ) : null}
        {starting ? (
          <p className="mt-3 text-sm text-slate-500">Đang mở camera...</p>
        ) : null}

        <label className="mt-3 inline-flex cursor-pointer text-sm font-medium text-slate-700 underline">
          Chọn ảnh từ máy
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="sr-only"
            onChange={(e) => {
              const picked = e.target.files?.[0] ?? null;
              if (picked && !picked.type.startsWith("image/")) {
                toast.error("Chỉ chấp nhận file ảnh");
                return;
              }
              setCapturedFile(picked);
              e.target.value = "";
            }}
          />
        </label>

        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={acting}
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy
          </button>
          {previewUrl ? (
            <button
              type="button"
              disabled={acting}
              onClick={() => {
                setCapturedFile(null);
                void startCamera();
              }}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Chụp lại
            </button>
          ) : (
            <button
              type="button"
              disabled={acting || starting}
              onClick={capture}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Chụp ảnh
            </button>
          )}
          <button
            type="button"
            disabled={acting}
            onClick={confirm}
            className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {acting ? "Đang gửi..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShipperProofCameraDialog;
