import { useState } from "react";
import { ADMIN_ACCESS_CODE, apiUrl } from "../api";

function Admin() {
  const [accessCode, setAccessCode] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(
    sessionStorage.getItem("adminAuthorized") === "true",
  );
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (accessCode !== ADMIN_ACCESS_CODE) {
      setMessage("Invalid admin code.");
      return;
    }

    sessionStorage.setItem("adminAuthorized", "true");
    setIsAuthorized(true);
    setMessage("");
  };

  const downloadDataset = async () => {
    try {
      setDownloading(true);
      setMessage("");

      const response = await fetch(apiUrl("/api/export/dataset"), {
        headers: {
          "x-admin-code": ADMIN_ACCESS_CODE,
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || "Dataset download failed");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "voice-dataset.zip";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setMessage("Dataset download started.");
    } catch (err) {
      setMessage(err.message || "Dataset download failed");
    } finally {
      setDownloading(false);
    }
  };

  const deleteAllData = async () => {
    if (deletePhrase !== "DELETE") {
      setMessage('Type "DELETE" to confirm deleting all voice data.');
      return;
    }

    try {
      setDeleting(true);
      setMessage("");

      const response = await fetch(apiUrl("/api/voices"), {
        method: "DELETE",
        headers: {
          "x-admin-code": ADMIN_ACCESS_CODE,
        },
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || "Failed to delete voice data");
      }

      setDeletePhrase("");
      setMessage(
        `Deleted ${result.deletedRecords} records and ${result.deletedCloudinaryFiles} Cloudinary files.`,
      );
    } catch (err) {
      setMessage(err.message || "Failed to delete voice data");
    } finally {
      setDeleting(false);
    }
  };

  if (!isAuthorized) {
    return (
      <main className="min-h-screen bg-gray-100 p-4">
        <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center">
          <form
            onSubmit={handleLogin}
            className="rounded-lg bg-white p-6 shadow-md"
          >
            <h1 className="text-2xl font-bold text-gray-900">Admin Access</h1>
            <input
              className="mt-5 w-full rounded border p-2"
              type="password"
              placeholder="Enter admin code"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
            />
            <button className="mt-4 w-full rounded bg-blue-600 p-2 font-medium text-white hover:bg-blue-700">
              Continue
            </button>
            {message && <p className="mt-4 text-sm text-red-600">{message}</p>}
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center">
        <section className="rounded-lg bg-white p-6 shadow-md">
          <div className="mb-6">
            <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
              Admin
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Dataset Export
            </h1>
          </div>

          <div className="rounded-md border border-gray-200 p-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Voice Dataset ZIP
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Download metadata and recorded audio files from the backend.
            </p>

            <button
              type="button"
              onClick={downloadDataset}
              disabled={downloading}
              className="mt-4 rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {downloading ? "Preparing..." : "Download ZIP"}
            </button>
          </div>

          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4">
            <h2 className="text-lg font-semibold text-red-900">
              Delete All Voice Data
            </h2>
            <p className="mt-2 text-sm text-red-700">
              Permanently delete all MongoDB records and Cloudinary audio files.
            </p>

            <input
              className="mt-4 w-full rounded border border-red-200 bg-white p-2 text-sm"
              type="text"
              placeholder='Type "DELETE" to confirm'
              value={deletePhrase}
              onChange={(e) => setDeletePhrase(e.target.value)}
            />

            <button
              type="button"
              onClick={deleteAllData}
              disabled={deleting}
              className="mt-3 rounded bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete Everything"}
            </button>
          </div>

          {message && <p className="mt-4 text-sm text-gray-700">{message}</p>}
        </section>
      </div>
    </main>
  );
}

export default Admin;
