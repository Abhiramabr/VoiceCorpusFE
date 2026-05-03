import { useRef, useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMicrophone,
  faStop,
  faRedo,
  faSpinner,
  faCheckCircle,
  faExclamationTriangle,
} from '@fortawesome/free-solid-svg-icons';
import { apiUrl } from '../api';

function Recorder({ user, text, onSuccess }) {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success'|'error'|'info', message }
  const [elapsed, setElapsed] = useState(0); // seconds

  const mediaRecorderRef = useRef(null);
  const chunks = useRef([]);
  const startTime = useRef(null);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  // Clear status after 5 seconds
  useEffect(() => {
    if (status) {
      const timeout = setTimeout(() => setStatus(null), 5000);
      return () => clearTimeout(timeout);
    }
  }, [status]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000,
      });
      mediaRecorderRef.current = mediaRecorder;
      chunks.current = [];

      mediaRecorder.ondataavailable = (e) => {
        chunks.current.push(e.data);
      };

      mediaRecorder.start();
      startTime.current = Date.now();
      setRecording(true);
      setElapsed(0);

      // Update elapsed time every 100ms
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime.current) / 1000));
      }, 100);
    } catch {
      setStatus({
        type: 'error',
        message: 'Microphone access denied. Please allow access to your microphone.',
      });
    }
  };

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.stop();
    setRecording(false);

    // Stop timer and stream
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    mediaRecorderRef.current.onstop = () => {
      const duration = Date.now() - startTime.current;

      if (duration < 2000) {
        setStatus({ type: 'error', message: 'Recording too short. Please speak for at least 2 seconds.' });
        return;
      }

      const blob = new Blob(chunks.current, { type: 'audio/webm' });
      const url = URL.createObjectURL(blob);
      setAudioURL(url);
      uploadAudio(blob, url, duration);
    };
  };

  const uploadAudio = async (blob, url, duration) => {
    try {
      setLoading(true);
      setStatus(null);

      const formData = new FormData();
      formData.append('audio', blob);
      formData.append('name', user.name);
      formData.append('age', user.age);
      formData.append('text', text);

      const response = await fetch(apiUrl('/api/upload'), {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || 'Upload failed');
      }

      setStatus({ type: 'success', message: 'Uploaded successfully!' });
      onSuccess({
        audioURL: url,
        text,
        duration,
        recordedAt: new Date().toISOString(),
      });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Upload failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleReRecord = () => {
    setAudioURL(null);
    setStatus(null);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 space-y-5 transition-all duration-300 hover:shadow-xl">
        {/* Header */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center justify-center gap-2">
            <FontAwesomeIcon icon={faMicrophone} className="text-red-500" />
            Record Your Voice
          </h3>
          <p className="text-xs text-gray-500 mt-1">{text}</p>
        </div>

        {/* Status banner */}
        {status && (
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium animate-fadeIn
              ${status.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : ''}
              ${status.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : ''}
              ${status.type === 'info' ? 'bg-gray-50 text-gray-800 border border-gray-200' : ''}`}
          >
            <FontAwesomeIcon
              icon={status.type === 'success' ? faCheckCircle : faExclamationTriangle}
              className={status.type === 'success' ? 'text-green-500' : 'text-red-500'}
            />
            {status.message}
          </div>
        )}

        {/* Recording controls & visual feedback */}
        <div className="flex flex-col items-center gap-4">
          {!audioURL ? (
            <>
              {/* Recording state */}
              {recording ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={stopRecording}
                      disabled={loading}
                      className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-transform duration-200 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FontAwesomeIcon icon={faStop} className="text-3xl" />
                    </button>
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-400 rounded-full animate-ping" />
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-500 rounded-full" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-red-600 animate-pulse">
                      Recording...
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {elapsed}s elapsed
                    </p>
                  </div>
                </div>
              ) : (
                /* Idle state */
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={loading}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white flex items-center justify-center shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FontAwesomeIcon icon={faMicrophone} className="text-3xl" />
                </button>
              )}

              {/* Loading indicator */}
              {loading && (
                <div className="flex items-center gap-2 text-gray-600 mt-2">
                  <FontAwesomeIcon icon={faSpinner} className="animate-spin text-green-600" />
                  <span className="text-sm">Uploading your sample...</span>
                </div>
              )}
            </>
          ) : (
            /* Preview after recording & upload */
            <div className="w-full space-y-3">
              <audio controls src={audioURL} className="w-full h-10 rounded-lg" />
              <button
                type="button"
                onClick={handleReRecord}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-200"
              >
                <FontAwesomeIcon icon={faRedo} className="text-sm" />
                <span>Record Again</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default Recorder;
