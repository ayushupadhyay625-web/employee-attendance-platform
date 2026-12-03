import {
  AutorenewRounded,
  QrCode2Rounded,
  TimerRounded,
} from "@mui/icons-material";
import {
  useCallback,
  useEffect,
  useState,
} from "react";
import toast from "react-hot-toast";

import api from "../services/api";

interface QRCodeData {
  id: string;
  token: string;
  qrImage: string;
  expiresAt: string;
}

interface QRCodeResponse {
  success: boolean;
  message?: string;
  data?: QRCodeData;
}

const GenerateQR = () => {
  const [qrCode, setQRCode] =
    useState<QRCodeData | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [remainingSeconds, setRemainingSeconds] =
    useState(0);

  const calculateRemainingTime = useCallback(
    (expiresAt: string): number => {
      const expiryTime =
        new Date(expiresAt).getTime();

      const currentTime =
        new Date().getTime();

      return Math.max(
        Math.floor(
          (expiryTime - currentTime) /
            1000
        ),
        0
      );
    },
    []
  );

  const loadCurrentQRCode =
    useCallback(async () => {
      try {
        const response =
          await api.get<QRCodeResponse>(
            "/qr/current"
          );

        if (
          response.data.success &&
          response.data.data
        ) {
          setQRCode(
            response.data.data
          );

          setRemainingSeconds(
            calculateRemainingTime(
              response.data.data
                .expiresAt
            )
          );
        }
      } catch (error) {
        setQRCode(null);
        setRemainingSeconds(0);
      }
    }, [calculateRemainingTime]);

  const generateQRCode =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const response =
          await api.post<QRCodeResponse>(
            "/qr/generate"
          );

        if (
          response.data.success &&
          response.data.data
        ) {
          setQRCode(
            response.data.data
          );

          setRemainingSeconds(
            calculateRemainingTime(
              response.data.data
                .expiresAt
            )
          );

          toast.success(
            response.data.message ||
              "QR code generated successfully."
          );
        }
      } catch (error) {
        console.error(
          "Unable to generate QR code:",
          error
        );

        toast.error(
          "Unable to generate QR code."
        );
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    void loadCurrentQRCode();
  }, [loadCurrentQRCode]);

  useEffect(() => {
    if (!qrCode) {
      return;
    }

    const timer = window.setInterval(
      () => {
        const seconds =
          calculateRemainingTime(
            qrCode.expiresAt
          );

        setRemainingSeconds(seconds);

        if (seconds === 0) {
          setQRCode(null);
        }
      },
      1000
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [
    calculateRemainingTime,
    qrCode,
  ]);

  const formatTime = (
    seconds: number
  ): string => {
    const minutes =
      Math.floor(seconds / 60);

    const remaining =
      seconds % 60;

    return `${minutes
      .toString()
      .padStart(2, "0")}:${remaining
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-xl">
          <header className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-6 py-8 text-white sm:px-10">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <QrCode2Rounded className="!text-[32px]" />
              </div>

              <div>
                <p className="text-sm font-semibold text-indigo-100">
                  QR Attendance
                </p>

                <h1 className="mt-1 text-3xl font-bold">
                  Generate Attendance QR
                </h1>

                <p className="mt-2 text-sm text-indigo-100">
                  Employees can scan this
                  QR code to mark their
                  attendance.
                </p>
              </div>
            </div>
          </header>

          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_320px]">
            <div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-lg font-bold text-slate-900">
                  QR Code Status
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Each QR code remains
                  active for five minutes.
                </p>

                <div className="mt-6 flex flex-col gap-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      void generateQRCode()
                    }
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <AutorenewRounded />

                    {loading
                      ? "Generating..."
                      : qrCode
                        ? "Generate New QR"
                        : "Generate QR Code"}
                  </button>

                  {qrCode && (
                    <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
                      <TimerRounded />

                      Expires in{" "}
                      {formatTime(
                        remainingSeconds
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 rounded-3xl border border-blue-100 bg-blue-50 p-6">
                <h3 className="font-bold text-blue-900">
                  How it works
                </h3>

                <p className="mt-2 text-sm leading-6 text-blue-700">
                  Generate a QR code and
                  display it to employees.
                  The employee scans it
                  using the employee QR
                  scanner page. The backend
                  verifies the token and
                  records attendance.
                </p>
              </div>
            </div>

            <div className="flex min-h-[340px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6">
              {qrCode ? (
                <div className="text-center">
                  <img
                    src={qrCode.qrImage}
                    alt="Attendance QR code"
                    className="mx-auto h-64 w-64 rounded-2xl bg-white p-3 shadow-lg"
                  />

                  <p className="mt-4 text-sm font-bold text-slate-800">
                    Active Attendance QR
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Ask employees to scan
                    before it expires.
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <QrCode2Rounded className="!text-[80px] text-slate-300" />

                  <p className="mt-4 font-bold text-slate-700">
                    No active QR code
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Click Generate QR Code
                    to create one.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default GenerateQR;