import Home from "./pages/Home";
import Admin from "./pages/Admin";

function App() {
  const isAdminPage = window.location.pathname === "/admin";

  return (
    <>
      <nav className="fixed left-0 right-0 top-0 z-10 bg-white/90 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="font-semibold text-gray-900">Voice Corpus</span>
          {isAdminPage && (
            <a
              href="/"
              className="rounded px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Record
            </a>
          )}
        </div>
      </nav>

      <div className="pt-14">{isAdminPage ? <Admin /> : <Home />}</div>
    </>
  );
}

export default App;
