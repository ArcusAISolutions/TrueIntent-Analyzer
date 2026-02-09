import React, { useRef, useState, useCallback } from 'react';

interface BiometricScannerProps {
    onCapture: (videoBlob: Blob) => void;
    isAnalyzing: boolean;
}

export const BiometricScanner: React.FC<BiometricScannerProps> = ({ onCapture, isAnalyzing }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [streamActive, setStreamActive] = useState(false);
    const [chunks, setChunks] = useState<Blob[]>([]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setStreamActive(true);
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert("Could not access camera. Please allow permissions.");
        }
    };

    const startScan = useCallback(() => {
        if (!videoRef.current?.srcObject) return;

        const stream = videoRef.current.srcObject as MediaStream;
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });

        mediaRecorderRef.current = mediaRecorder;
        const localChunks: Blob[] = [];

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                localChunks.push(e.data);
            }
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(localChunks, { type: 'video/webm' });
            onCapture(blob); // Pass recorded video to parent
            setChunks([]);
        };

        mediaRecorder.start();
        setIsRecording(true);

        // Auto-stop after 5 seconds for a "Micro-Expression" snapshot
        setTimeout(() => {
            if (mediaRecorder.state === 'recording') {
                mediaRecorder.stop();
                setIsRecording(false);
            }
        }, 5000);

    }, [onCapture]);

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 flex flex-col items-center gap-4">
            <div className="relative w-full max-w-sm aspect-video bg-black rounded-lg overflow-hidden border-2 border-slate-800 shadow-inner">
                {!streamActive && (
                    <button
                        onClick={startCamera}
                        className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 hover:text-indigo-400 transition-colors"
                    >
                        <svg className="w-12 h-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        <span className="text-sm font-semibold">Activate Truth Lens</span>
                    </button>
                )}
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`w-full h-full object-cover transform scale-x-[-1] ${!streamActive ? 'hidden' : ''}`}
                />

                {isRecording && (
                    <div className="absolute top-2 right-2 flex items-center gap-2 bg-red-900/80 px-2 py-1 rounded text-xs font-bold text-red-100 animate-pulse">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        SCANNING
                    </div>
                )}

                {/* Face Mesh Overlay Simulation */}
                {streamActive && !isRecording && !isAnalyzing && (
                    <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Grid_transparent.svg/1024px-Grid_transparent.svg.png')] bg-contain" />
                )}
            </div>

            <div className="w-full">
                <button
                    onClick={startScan}
                    disabled={!streamActive || isRecording || isAnalyzing}
                    className={`w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all
                ${!streamActive
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : isRecording
                                ? 'bg-red-600/20 text-red-400 border border-red-500/50'
                                : isAnalyzing
                                    ? 'bg-indigo-600/20 text-indigo-300 animate-pulse'
                                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/50'
                        }
            `}
                >
                    {isRecording ? 'Capturing Micro-Expressions...' : isAnalyzing ? 'Analyzing Biometrics...' : 'Start Biometric Scan'}
                </button>
                <p className="text-center text-xs text-slate-500 mt-2">
                    Captures 5s of video to analyze Pulse (rPPG), Pupil Dilation, and Micro-expressions.
                </p>
            </div>
        </div>
    );
};
