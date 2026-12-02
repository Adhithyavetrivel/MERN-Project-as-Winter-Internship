
import { useState } from "react";
import api, { apiMessage } from "../services/api";
import { Upload, FileText } from "lucide-react";

function FileUpload() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post("/upload", formData);

      setMessage(response.data.message);
      setFile(null);
    } catch (error) {
      setMessage(apiMessage(error, "Upload failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg rounded-xl border border-[#A98585]/30 bg-[#494848] p-6 text-white">
      <div className="mb-4 flex items-center gap-3">
        <Upload className="text-[#FF9808]" size={26} />
        <h2 className="text-xl font-semibold">Secure File Upload</h2>
      </div>

      <label className="flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-[#A98585] p-8 hover:border-[#FF9808]">
        <FileText size={32} className="mb-3 text-[#ECCEA8]" />

        <span className="text-sm">
          {file ? file.name : "Choose a file to upload"}
        </span>

        <input
          type="file"
          accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg"
          className="hidden"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setMessage("");
          }}
        />
      </label>

      <p className="mt-3 text-xs text-[#ECCEA8]">
        PDF, DOCX, XLSX, PNG, JPG — Maximum 10 MB
      </p>

      <button
        onClick={handleUpload}
        disabled={loading || !file}
        className="mt-5 w-full rounded-lg bg-gradient-to-r from-[#FF9808] to-[#ECCEA8] py-3 font-semibold text-[#494848] disabled:opacity-50"
      >
        {loading ? "Checking file..." : "Upload File"}
      </button>

      {message && (
        <p className="mt-4 text-sm">{message}</p>
      )}
    </div>
  );
}

export default FileUpload;
