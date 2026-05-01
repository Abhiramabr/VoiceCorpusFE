import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMicrophoneAlt, faUser, faCalendarAlt, faArrowRight } from '@fortawesome/free-solid-svg-icons';

function UserForm({ setUser }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !age.trim()) {
      setError('Please fill in all fields');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    setError('');
    setUser({ name: name.trim(), age: age.trim() });
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <form
        onSubmit={handleSubmit}
        className={`bg-white rounded-2xl shadow-lg border border-gray-100 p-7 space-y-6 transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1
          ${shake ? 'animate-shake' : ''}`}
      >
        {/* Professional header – clean icon + text, no gradient text */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-red-50 shadow-sm">
            <FontAwesomeIcon
              icon={faMicrophoneAlt}
              className="text-2xl text-red-500"
            />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Join Voice Collection</h2>
          <p className="text-sm text-gray-500">
            Your voice helps train our ML models
          </p>
        </div>

        {/* Error message – subtle & clean */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm animate-fadeIn">
            <span className="font-medium">⚠️</span> {error}
          </div>
        )}

        {/* Name field */}
        <div className="relative">
          <FontAwesomeIcon
            icon={faUser}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 peer-focus:text-green-600"
          />
          <input
            className="peer w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl
                       focus:border-green-400 focus:ring-2 focus:ring-green-100 focus:outline-none
                       transition-all duration-200 placeholder-gray-400 text-gray-700 bg-gray-50 hover:bg-white"
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
          />
        </div>

        {/* Age field */}
        <div className="relative">
          <FontAwesomeIcon
            icon={faCalendarAlt}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 peer-focus:text-green-600"
          />
          <input
            className="peer w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl
                       focus:border-green-400 focus:ring-2 focus:ring-green-100 focus:outline-none
                       transition-all duration-200 placeholder-gray-400 text-gray-700 bg-gray-50 hover:bg-white"
            type="number"
            placeholder="Your age"
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              if (error) setError('');
            }}
            min="1"
            max="120"
          />
        </div>

        {/* Submit button – sleek gradient, reduced glow */}
        <button
          type="submit"
          className="w-full py-3.5 rounded-xl font-semibold text-white
                     bg-gradient-to-r from-green-600 to-green-500
                     hover:from-green-700 hover:to-green-600
                     focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2
                     transition-all duration-300 transform hover:-translate-y-0.5
                     flex items-center justify-center gap-2
                     shadow-md hover:shadow-lg"
        >
          <span>Start Recording</span>
          <FontAwesomeIcon icon={faArrowRight} className="text-sm" />
        </button>
      </form>

      <style jsx>{`
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          50% { transform: translateX(6px); }
          75% { transform: translateX(-4px); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default UserForm;