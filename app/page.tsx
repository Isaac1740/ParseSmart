"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("https://parsesmart-backend.onrender.com/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#b3b3fa] text-[#0f172a] flex justify-center p-6">
      <div className="w-full max-w-3xl">

        {/* TITLE */}
        <h1 className="text-3xl font-bold mb-2 text-center">
          AI PDF Analyzer
        </h1>

        <p className="text-gray-500 text-sm text-center mb-8">
          AI-powered report analysis with section-wise evaluation
        </p>

        {/* UPLOAD CARD */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 shadow-sm">

          {/* Custom Upload */}
          <div className="border-2 border-dashed border-gray-300 p-6 rounded-lg text-center cursor-pointer hover:bg-gray-50 transition">
            <input
              type="file"
              onChange={(e) => {
                if (e.target.files) setFile(e.target.files[0]);
              }}
              className="hidden"
              id="fileUpload"
            />

            <label htmlFor="fileUpload" className="cursor-pointer">
              <p className="text-gray-600">
                Drag & drop your PDF here or{" "}
                <span className="text-blue-600 font-medium">browse</span>
              </p>
            </label>

            {file && (
              <p className="mt-3 text-sm text-gray-500">
                📄 {file.name}
              </p>
            )}
          </div>

          {/* Button */}
          <button
            onClick={handleUpload}
            className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition font-medium"
          >
            {loading ? "Analyzing..." : "Analyze PDF"}
          </button>

          {loading && (
            <p className="text-blue-500 text-sm mt-2 text-center">
              Processing document...
            </p>
          )}
        </div>

        {/* RESULT */}
        {result && (
          <div>

            {/* OVERALL SUMMARY */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-2">Overall Summary</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                {result.overall_summary}
              </p>
            </div>

            {/* SECTIONS */}
            <h2 className="text-lg font-semibold mb-4">Sections</h2>

            {result.sections?.map((section: any, index: number) => (
              <div
                key={index}
                className="bg-white border border-gray-200 p-5 mb-4 rounded-xl shadow-sm"
              >
                <h3 className="font-semibold text-lg mb-1">
                  {section.title}
                </h3>

                <p className="text-gray-600 text-sm mb-2">
                  {section.summary}
                </p>

                <button
                  className="text-blue-600 text-sm font-medium"
                  onClick={() =>
                    setExpanded(expanded === index ? null : index)
                  }
                >
                  {expanded === index ? "Hide details" : "View details"}
                </button>

                {/* DETAILS */}
                {expanded === index && (
                  <div className="mt-4 space-y-3">
                    {section.questions?.map((q: any, i: number) => (
                      <div
                        key={i}
                        className="border border-gray-200 p-4 rounded-lg bg-gray-50"
                      >
                        <p className="font-medium mb-2">
                          {q.question}
                        </p>

                        {/* BADGES */}
                        <div className="flex flex-wrap gap-2 text-xs font-medium">

                          <span className={`px-2 py-1 rounded-full ${
                            q.evaluation.coverage === "Full"
                              ? "bg-green-100 text-green-700"
                              : q.evaluation.coverage === "Partial"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            Coverage: {q.evaluation.coverage}
                          </span>

                          <span className={`px-2 py-1 rounded-full ${
                            q.evaluation.detail === "High"
                              ? "bg-green-100 text-green-700"
                              : q.evaluation.detail === "Medium"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            Detail: {q.evaluation.detail}
                          </span>

                          <span className={`px-2 py-1 rounded-full ${
                            q.evaluation.image_relevance === "Relevant"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            Image: {q.evaluation.image_relevance}
                          </span>
                        </div>

                        <p className="text-gray-400 text-xs mt-2 italic">
                          Missing: {q.evaluation.missing}
                        </p>

                        {q.evaluation.image_reason && (
                          <p className="text-gray-400 text-xs italic">
                            Reason: {q.evaluation.image_reason}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}