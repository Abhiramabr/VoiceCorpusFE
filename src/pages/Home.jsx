import { useState } from 'react';
import UserForm from '../components/UserForm';
import Recorder from '../components/Recorder';
import SentenceBox from '../components/SentenceBox';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHeadphones,
  faCircleCheck,
  faCircle,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';

const sentences = [
  'The quick brown fox jumps over the lazy dog',
  'Machine learning is transforming the world',
  'React makes building interfaces easier',
];

const MAX_RECORDINGS = 30;

function Home() {
  const [user, setUser] = useState(null);
  const [index, setIndex] = useState(0);
  const [recordings, setRecordings] = useState([]);

  const handleUploadSuccess = (recording) => {
    setRecordings((prev) =>
      [
        {
          id: crypto.randomUUID(),
          ...recording,
        },
        ...prev,
      ].slice(0, MAX_RECORDINGS)
    );
    setIndex((prev) => (prev + 1) % sentences.length);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-start px-4 pt-10 pb-12">
        {/* Header */}
        <div className="w-full max-w-6xl text-center space-y-3 mb-10">
         <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
  Voice Data Collection
</h1>
          <p className="text-gray-600 max-w-md mx-auto text-sm md:text-base">
            Help us train better ML models by reading short sentences aloud.
          </p>
        </div>

        {!user ? (
          <div className="animate-fadeIn w-full flex justify-center">
            <UserForm setUser={setUser} />
          </div>
        ) : (
          <div className="w-full max-w-7xl mx-auto animate-fadeIn relative">
            {/* Centred sentence + recorder */}
            <div className="max-w-md mx-auto space-y-6">
              <SentenceBox text={sentences[index]} />
              <Recorder
                user={user}
                text={sentences[index]}
                onSuccess={handleUploadSuccess}
              />
            </div>

            {/* Recorded Voices – absolute on desktop, static on mobile */}
            <section className="mt-8 lg:mt-0 lg:absolute lg:right-0 lg:top-0 lg:w-80 xl:w-96 max-w-full">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-5 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-gray-800">
                    <FontAwesomeIcon icon={faHeadphones} className="text-green-600" />
                    Recorded Voices
                  </h2>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <FontAwesomeIcon
                      icon={recordings.length === MAX_RECORDINGS ? faCircleCheck : faCircle}
                      className={`text-xs ${recordings.length === MAX_RECORDINGS ? 'text-green-500' : 'text-gray-300'}`}
                    />
                    {recordings.length === 0 ? 'None' : `${recordings.length} / ${MAX_RECORDINGS}`}
                  </span>
                </div>

                {recordings.length === 0 ? (
                  <div className="flex flex-col items-center py-10 text-gray-400 space-y-3">
                    <FontAwesomeIcon icon={faHeadphones} className="text-4xl opacity-50 animate-bounce" />
                    <p className="text-sm text-center">Record your first sentence to see it here!</p>
                  </div>
                ) : (
                  <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                    {recordings.map((recording, idx) => (
                      <div
                        key={recording.id}
                        className="group relative rounded-xl border border-gray-200 bg-white p-3 shadow-sm transition-all duration-300 hover:shadow-md hover:border-green-200"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl bg-gradient-to-b from-red-400 to-green-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="flex items-start gap-2">
                          <span className="w-5 h-5 bg-green-100 text-green-700 text-xs rounded-full flex items-center justify-center font-bold shrink-0 mt-0.5">
                            {recordings.length - idx}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 text-sm truncate">
                              Recording {recordings.length - idx}
                            </p>
                            <p className="text-xs text-gray-600 italic mt-0.5 line-clamp-2">
                              “{recording.text}”
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                              <span className="flex items-center gap-1">
                                <FontAwesomeIcon icon={faSpinner} className="text-red-400" />
                                {Math.round(recording.duration / 1000)}s
                              </span>
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                                Sample #{recordings.length - idx}
                              </span>
                            </div>
                          </div>
                        </div>
                        <audio
                          className="w-full mt-2 h-7 rounded-lg"
                          controls
                          src={recording.audioURL}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>

      <style jsx>{`
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out both;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #ef4444, #22c55e);
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
}

export default Home;