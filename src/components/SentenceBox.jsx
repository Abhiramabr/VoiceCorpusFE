import { faMicrophoneAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

function SentenceBox({ text }) {
  return (
    <div className="relative group max-w-md mx-auto my-6">
      {/* Gradient glow behind the card */}
      <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-green-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-500 group-hover:blur-md" />

      {/* Main white card */}
      <div className="relative bg-white rounded-2xl shadow-lg p-6 text-center transition-all duration-300 transform group-hover:scale-[1.02] group-hover:shadow-2xl">
        {/* Fixed: solid red mic with pulse */}
        <FontAwesomeIcon
          icon={faMicrophoneAlt}
          className="text-4xl text-red-500 animate-pulse"
        />

        <p className="uppercase tracking-widest text-red-600 font-medium text-sm mt-4">
          Read this aloud
        </p>

        <p className="text-xl md:text-2xl font-semibold mt-3 text-gray-800 italic leading-relaxed">
          “{text}”
        </p>
      </div>
    </div>
  );
}

export default SentenceBox;