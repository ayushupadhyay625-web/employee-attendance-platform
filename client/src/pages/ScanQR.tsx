import {
  CheckCircleRounded,
  QrCodeScannerRounded,
  RestartAltRounded,
} from "@mui/icons-material";
import {
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Html5Qrcode,
  Html5QrcodeScannerState,
} from "html5-qrcode";
import toast from "react-hot-toast";

import api from "../services/api";

interface ScanResponse {
  success?: boolean;
  message?: string;
}

const scannerElementId =
  "attendance-qr-reader";

const ScanQR = () => {
  const scannerRef =
    useRef<Html5Qrcode | null>(
      null
    );

  const [
    scanning,
    setScanning,
  ] = useState(false);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    attendanceMarked,
    setAttendanceMarked,
  ] = useState(false);

  const [
    lastMessage,
    setLastMessage,
  ] = useState("");

  const stopScanner =
    async (): Promise<void> => {
      const scanner =
        scannerRef.current;

      if (!scanner) {
        setScanning(false);
        return;
      }

      try {
        const state =
          scanner.getState();

        if (
          state ===
            Html5QrcodeScannerState.SCANNING ||
          state ===
            Html5QrcodeScannerState.PAUSED
        ) {
          await scanner.stop();
        }
      } catch (error) {
        console.error(
          "Unable to stop scanner:",
          error
        );
      } finally {
        try {
          scanner.clear();
        } catch {
          // Scanner may already be cleared.
        }

        scannerRef.current =
          null;

        setScanning(false);
      }
    };

  const extractToken = (
    decodedText: string
  ): string => {
    try {
      const parsed =
        JSON.parse(decodedText);

      if (
        parsed &&
        typeof parsed.token ===
          "string"
      ) {
        return parsed.token;
      }
    } catch {
      // The QR may contain only the token.
    }

    return decodedText.trim();
  };

  const submitQRCode =
    async (
      decodedText: string
    ): Promise<void> => {
      if (
        submitting ||
        attendanceMarked
      ) {
        return;
      }

      const token =
        extractToken(decodedText);

      if (!token) {
        toast.error(
          "Invalid QR code."
        );
        return;
      }

      try {
        setSubmitting(true);

        await stopScanner();

        const response =
          await api.post<ScanResponse>(
            "/qr/scan",
            {
              token,
            }
          );

        const message =
          response.data.message ||
          "Attendance marked successfully.";

        setAttendanceMarked(true);
        setLastMessage(message);

        toast.success(message);
      } catch (error: any) {
        console.error(
          "Unable to scan QR code:",
          error
        );

        const message =
          error?.response?.data
            ?.message ||
          "Unable to mark attendance.";

        setLastMessage(message);
        toast.error(message);
      } finally {
        setSubmitting(false);
      }
    };

  const startScanner =
    async (): Promise<void> => {
      if (
        scanning ||
        submitting ||
        attendanceMarked
      ) {
        return;
      }

      try {
        setLastMessage("");

        const scanner =
          new Html5Qrcode(
            scannerElementId
          );

        scannerRef.current =
          scanner;

        await scanner.start(
          {
            facingMode:
              "environment",
          },
          {
            fps: 10,
            qrbox: {
              width: 250,
              height: 250,
            },
            aspectRatio: 1,
          },
          (decodedText) => {
            void submitQRCode(
              decodedText
            );
          },
          () => {
            // Ignore frame-level scan failures.
          }
        );

        setScanning(true);
      } catch (error) {
        console.error(
          "Unable to start scanner:",
          error
        );

        scannerRef.current =
          null;

        setScanning(false);

        toast.error(
          "Camera access failed. Please allow camera permission."
        );
      }
    };

  const resetScanner =
    (): void => {
      setAttendanceMarked(false);
      setLastMessage("");
    };

  useEffect(() => {
    return () => {
      void stopScanner();
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-xl">
          <header className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-6 py-8 text-white sm:px-10">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <QrCodeScannerRounded className="!text-[32px]" />
              </div>

              <div>
                <p className="text-sm font-semibold text-indigo-100">
                  Employee Attendance
                </p>

                <h1 className="mt-1 text-3xl font-bold">
                  Scan Attendance QR
                </h1>

                <p className="mt-2 text-sm text-indigo-100">
                  Scan the active QR code
                  generated by the admin.
                </p>
              </div>
            </div>
          </header>

          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_320px]">
            <div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                {attendanceMarked ? (
                  <div className="flex min-h-[330px] flex-col items-center justify-center text-center">
                    <CheckCircleRounded className="!text-[90px] text-emerald-500" />

                    <h2 className="mt-4 text-2xl font-bold text-slate-900">
                      Attendance Marked
                    </h2>

                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                      {lastMessage}
                    </p>

                    <button
                      type="button"
                      onClick={
                        resetScanner
                      }
                      className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                    >
                      <RestartAltRounded />
                      Reset Scanner
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      id={
                        scannerElementId
                      }
                      className="min-h-[330px] overflow-hidden rounded-2xl bg-white"
                    />

                    {!scanning && (
                      <div className="mt-5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            void startScanner()
                          }
                          disabled={
                            submitting
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <QrCodeScannerRounded />

                          {submitting
                            ? "Verifying..."
                            : "Start Camera Scanner"}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <aside className="space-y-5">
              <div className="rounded-3xl border border-indigo-100 bg-indigo-50 p-5">
                <h2 className="font-bold text-indigo-900">
                  Instructions
                </h2>

                <ol className="mt-3 space-y-3 text-sm leading-6 text-indigo-700">
                  <li>
                    1. Ask the admin to
                    generate an active QR
                    code.
                  </li>

                  <li>
                    2. Click Start Camera
                    Scanner.
                  </li>

                  <li>
                    3. Allow browser camera
                    permission.
                  </li>

                  <li>
                    4. Place the QR code
                    inside the scan box.
                  </li>
                </ol>
              </div>

              {lastMessage &&
                !attendanceMarked && (
                  <div className="rounded-3xl border border-rose-100 bg-rose-50 p-5">
                    <h3 className="font-bold text-rose-900">
                      Scan Result
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-rose-700">
                      {lastMessage}
                    </p>
                  </div>
                )}
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ScanQR;