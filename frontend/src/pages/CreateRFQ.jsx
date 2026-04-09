import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../components/MainLayout";

export default function CreateRFQ() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    part_name: "",
    quantity: "",
    material: "",
    deadline: "",
    description: "",
    specifications: "",
    manufacturercompany: "",
    attachments: [],
    extra_documents: []
  });

  const [files, setFiles] = useState([]);
  const [extraFiles, setExtraFiles] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    const allowedExtensions = [".step", ".stp", ".jpeg", ".png", ".pdf"];

    const validFiles = selectedFiles.filter(file => {
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      return allowedTypes.includes(file.type) || allowedExtensions.includes(ext);
    });

    if (validFiles.length !== selectedFiles.length) {
      alert("Only JPG, PNG, PDF, and STEP files are allowed.");
    }

    setFiles(prev => [...prev, ...validFiles]);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...validFiles]
    }));
  };

  const handleExtraFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setExtraFiles(prev => [...prev, ...selectedFiles]);
    setFormData(prev => ({
      ...prev,
      extra_documents: [...prev.extra_documents, ...selectedFiles]
    }));
  };

  const submitRFQ = async () => {
    try {
      const data = new FormData();
      const userId = localStorage.getItem("user_id");
      if (!userId) {
        alert("User not logged in. Please login again.");
        return;
      }

      data.append("title", formData.title);
      data.append("part_name", formData.part_name);
      data.append("quantity", parseInt(formData.quantity) || 0);
      data.append("material", formData.material);
      data.append("deadline", formData.deadline);
      data.append("description", formData.description);
      data.append("specifications", formData.specifications);
      data.append("manufacturercompany", formData.manufacturercompany);
      data.append("buyer_id", parseInt(userId));

      files.forEach(file => data.append("attachments", file));
      extraFiles.forEach(file => data.append("extra_documents", file));

      const response = await fetch("http://127.0.0.1:8000/api/v1/submitted-rfqs", {
        method: "POST",
        body: data
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Submission failed");
      }

      const result = await response.json();
      alert("RFQ Submitted Successfully! ID: " + result.id);

      // Reset form
      setFormData({
        title: "",
        part_name: "",
        quantity: "",
        material: "",
        deadline: "",
        description: "",
        specifications: "",
        manufacturercompany: "",
        attachments: [],
        extra_documents: []
      });
      setFiles([]);
      setExtraFiles([]);

      navigate("/buyer");

    } catch (error) {
      console.error(error);
      alert("Error submitting RFQ: " + error.message);
    }
  };

  return (
    <MainLayout>
      <div className="create-rfq-page">
        <div className="header">
          <h1>Create a New RFQ</h1>
          <p>Fill in the details below to request quotes from manufacturers</p>
        </div>

        {/* RFQ INFORMATION */}
        <div className="card">
          <h2>RFQ Information</h2>
          <div className="form-group">
            <label>RFQ Title *</label>
            <input name="title" value={formData.title} onChange={handleChange} placeholder="Enter a descriptive title for this RFQ" />
          </div>
          <div className="grid">
            <div className="form-group">
              <label>Part Name *</label>
              <input name="part_name" value={formData.part_name} onChange={handleChange} placeholder="e.g., Aluminum Bracket" />
            </div>
            <div className="form-group">
              <label>Quantity *</label>
              <input name="quantity" value={formData.quantity} onChange={handleChange} type="number" />
            </div>
          </div>
          <div className="grid">
            <div className="form-group">
              <label>Material *</label>
              <select name="material" value={formData.material} onChange={handleChange}>
                <option value="">Select material</option>
                <option value="Aluminum">Aluminum</option>
                <option value="Steel">Steel</option>
                <option value="Plastic">Plastic</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quote Deadline *</label>
              <input name="deadline" value={formData.deadline} onChange={handleChange} type="date" />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Provide a detailed description of the part and requirements" />
          </div>
          <div className="form-group">
            <label>Technical Specifications</label>
            <textarea name="specifications" value={formData.specifications} onChange={handleChange} placeholder="List dimensions, tolerances, surface finish, and other technical details" />
          </div>
        </div>

        {/* ATTACHMENTS */}
        <div className="card">
          <h2>Attachments (2D and 3D)</h2>
          <div className="upload-box">
            <div className="upload-icon">⬆</div>
            <p className="upload-title">Upload CAD files, drawings, or specifications</p>
            <p className="upload-sub">Supported formats: STEP, PNG, JPG (Max 50MB per file)</p>
            <input id="fileUpload" type="file" multiple hidden accept=".STEP,.step,.STP,.stp,.JPEG,.jpeg,.PNG,.png,.pdf" onChange={handleFileChange} />
            <label htmlFor="fileUpload" className="upload-btn">Browse Files</label>
          </div>
          {files.length > 0 && (
            <div className="file-list">
              <p>Uploaded Files:</p>
              <ul>{files.map((file, index) => <li key={index}>✅ {file.name}</li>)}</ul>
            </div>
          )}
        </div>

        {/* EXTRA DOCUMENTS */}
        <div className="card">
          <h2>Extra Documents</h2>
          <div className="upload-box">
            <div className="upload-icon">⬆</div>
            <p className="upload-title">Upload additional documents</p>
            <p className="upload-sub">Supported formats: JPEG, PNG, PDF</p>
            <input id="extraFileUpload" type="file" multiple hidden accept=".jpeg,.png,.pdf" onChange={handleExtraFileChange} />
            <label htmlFor="extraFileUpload" className="upload-btn">Browse Files</label>
          </div>
          {extraFiles.length > 0 && (
            <div className="file-list">
              <p>Uploaded Extra Files:</p>
              <ul>{extraFiles.map((f, i) => <li key={i}>📄 {f.name}</li>)}</ul>
            </div>
          )}
        </div>

        {/* COMPANY */}
        <div className="card">
          <div className="form-group">
            <label>Manufacturer Company *</label>
            <select name="manufacturercompany" value={formData.manufacturercompany} onChange={handleChange}>
              <option value="">Select Company</option>
              <option>Central Manufacturing Technology Institute</option>
              <option>BHEL</option>
              <option>HAL</option>
              <option>ISRO</option>
              <option>L&amp;T</option>
            </select>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="actions">
          <button className="cancel" onClick={() => navigate("/buyer")}>Cancel</button>
          <button className="submit" onClick={submitRFQ}>Submit RFQ</button>
        </div>
      </div>

      <style>{`
        .create-rfq-page {
          max-width: 900px;
          margin: 0 auto;
        }
        .header { text-align: center; margin-bottom: 30px; }
        .header h1 { font-size: 28px; margin-bottom: 8px; }
        .card { background: white; border: 1px solid #e5e7eb; border-radius: 12px; padding: 30px; margin-bottom: 25px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .card h2 { font-size: 18px; margin-bottom: 25px; color: #111827; }
        .form-group { margin-bottom: 20px; }
        .form-group label { font-weight: 500; margin-bottom: 8px; display: block; color: #374151; }
        input, select, textarea { width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px; transition: border-color 0.2s; }
        input:focus, select:focus, textarea:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
        textarea { min-height: 100px; resize: vertical; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .upload-box { border: 2px dashed #d1d5db; border-radius: 12px; padding: 40px; text-align: center; transition: all 0.2s; cursor: pointer; }
        .upload-box:hover { border-color: #2563eb; background: #f8fbff; }
        .upload-icon { font-size: 32px; margin-bottom: 12px; }
        .upload-title { font-weight: 500; margin-bottom: 6px; }
        .upload-sub { color: #6b7280; margin-bottom: 20px; }
        .upload-btn { background: #2563eb; color: white; padding: 10px 24px; border-radius: 8px; cursor: pointer; font-weight: 500; }
        .upload-btn:hover { background: #1e40af; }
        .file-list { margin-top: 20px; background: #f9fafb; border-radius: 8px; padding: 16px; }
        .file-list ul { margin: 8px 0 0 0; padding-left: 20px; }
        .actions { display: flex; gap: 16px; justify-content: center; margin-top: 40px; }
        .cancel { background: #ef4444; color: white; border: none; padding: 12px 32px; border-radius: 8px; cursor: pointer; font-weight: 500; }
        .submit { background: #10b981; color: white; border: none; padding: 12px 32px; border-radius: 8px; cursor: pointer; font-weight: 500; }
        .cancel:hover, .submit:hover { opacity: 0.9; }
        @media (max-width: 768px) { .grid { grid-template-columns: 1fr; } .actions { flex-direction: column; } }
      `}</style>
    </MainLayout>
  );
}

