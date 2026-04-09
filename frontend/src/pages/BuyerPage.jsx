
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../components/MainLayout";
import { FaBell, FaHistory } from "react-icons/fa";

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
    extra_documents: []   // ✅ NEW
  });

  const [files, setFiles] = useState([]);
  const [extraFiles, setExtraFiles] = useState([]); // ✅ NEW

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // ✅ ATTACHMENTS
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

  // ✅ EXTRA DOCUMENTS (NEW)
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

      // ✅ FORM DATA
      data.append("title", formData.title);
      data.append("part_name", formData.part_name);
      data.append("quantity", parseInt(formData.quantity) || 0);
      data.append("material", formData.material);
      data.append("deadline", formData.deadline);
      data.append("description", formData.description);
      data.append("specifications", formData.specifications);
      data.append("manufacturercompany", formData.manufacturercompany);
      data.append("buyer_id", parseInt(userId));

      // ✅ ATTACHMENTS
      files.forEach(file => {
        data.append("attachments", file);
      });

      // ✅ EXTRA DOCUMENTS (NEW)
      extraFiles.forEach(file => {
        data.append("extra_documents", file);
      });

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

      // RESET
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

      navigate("/history");

    } catch (error) {
      console.error(error);
      alert("Error submitting RFQ: " + error.message);
    }
  };

  return (
    <div className="layout">
    <MainLayout>

     <div className="main">
     

        <div className="page">
          <div className="header1">
            <h1>Buyer Dashboard</h1>
         
      

       <div className="header-icons">
    <FaHistory
      className="icon"
      onClick={() => navigate("/history")}
    />
    <FaBell
      className="icon"
      onClick={() => navigate("/notifications")}
    />
   </div>
          
  </div>
     
          <div className="header" style={{ marginBottom: "20px",textAlign: "center" }}>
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
           <div className="grid"> <div className="form-group"> <label>Part Name *</label> <input name="part_name" value={formData.part_name} onChange={handleChange} placeholder="e.g., Aluminum Bracket" /> </div> <div className="form-group"> <label>Quantity *</label> <input name="quantity" value={formData.quantity} onChange={handleChange} placeholder="Enter quantity" type="number" /> </div> </div> <div className="grid"> <div className="form-group"><label>Material*</label> <select name="material" value={formData.material} onChange={handleChange}> <option value="">Select material</option> <option value="Aluminum">Aluminum</option> <option value="Steel">Steel</option> <option value="Plastic">Plastic</option> </select> </div> <div className="form-group"> <label>Quote Deadline *</label> <input name="deadline" value={formData.deadline} onChange={handleChange} type="date" /> </div> </div> <div className="form-group"> <label>Description</label> <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Provide a detailed description of the part and requirements" /> </div> <div className="form-group"> <label>Technical Specifications</label> <textarea name="specifications" value={formData.specifications} onChange={handleChange} placeholder="List dimensions, tolerances, surface finish, and other technical details" /> </div> </div>

          {/* ATTACHMENTS */}
          <div className="card">
            <h2>Attachments(2D and 3D)</h2>

            <div className="upload-box">
              <div className="upload-icon">⬆</div>

              <p className="upload-title">
                Upload CAD files, drawings, or specifications
              </p>

              <p className="upload-sub">
                Supported formats: STEP, PNG, JPG (Max 50MB per file)
              </p>

              <input
                id="fileUpload"
                type="file"
                multiple
                hidden
                accept=".STEP,.step,.STP,.stp,.JPEG,.jpeg,.PNG,.png,.pdf"
                onChange={handleFileChange}
              />

              <label htmlFor="fileUpload" className="upload-btn">
                Browse Files
              </label>
            </div>

            {/* Uploaded files */}
            {files.length > 0 && (
              <div className="file-list">
                <p>Uploaded Files:</p>
                <ul>
                  {files.map((file, index) => (
                    <li key={index}>✅ {file.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

             {/* ✅ EXTRA DOCUMENTS */}
            <div className="card">
              <h2>Extra Documents</h2>
              <div className="upload-box">
                <div className="upload-icon">⬆</div>
                <p className="upload-title">Upload additional documents</p>
                <p className="upload-sub">Supported formats: JPEG, PNG, PDF</p>
                <input
                  id="extraFileUpload"
                  type="file"
                  multiple
                  hidden
                  accept=".jpeg,.png,.pdf"
                  onChange={handleExtraFileChange}
                />
              <label htmlFor="extraFileUpload" className="upload-btn">
                  Browse Files
                </label>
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
                <label><h2>Manufacturer Company *</h2></label>
                
                <select name="manufacturercompany" onChange={handleChange}>
                  <option value="">Select Company</option>
                  <option>Central Manufacturing Technology Institute</option>
                  <option>BHEL</option>
                  <option>HAL</option>
                  <option>ISRO</option>
                  <option>L&T</option>
            </select>
          

              </div>
            </div>






          

         
        

          {/* ACTION BUTTONS */}
          <div className="actions">
            <button className="cancel">Cancel</button>

            <div className="right-actions">
             
              <button onClick={submitRFQ} className="submit" >Submit RFQ</button>
            </div>
          </div>
        </div>
    
      </div>

      <style>{`
        body {
          margin: 0;
          font-family: Inter, sans-serif;
          background: #f4f6f8;
        }

        .layout {
          display: flex;
          min-height: 100vh;
        }

        .main {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .page {
          padding: 10px;
        //   margin-left: 10px;
        }

        .card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 25px;
          max-width: 1200px;
          margin-bottom: 20px;
        }
          .card h2 { font-size: 16px; margin-bottom: 20px; } .form-group { margin-bottom: 18px; display: flex; flex-direction: column; } label { font-size: 13px; margin-bottom: 6px; color: #374151; } input, select, textarea { padding: 10px; border-radius: 6px; border: 1px solid #d1d5db; font-size: 14px; outline: none; } input:focus, select:focus, textarea:focus { border-color: #2563eb; } textarea { min-height: 90px; resize: vertical; } .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }

        .upload-box {
          border: 2px dashed #d1d5db;
          border-radius: 10px;
          padding: 40px;
          text-align: center;
          transition: 0.2s;
        }

        .upload-box:hover {
          border-color: #2563eb;
          background: #f8fbff;
        }

        .upload-icon {
          font-size: 28px;
          color: #9ca3af;
          margin-bottom: 10px;
        }

        .upload-title {
          font-weight: 500;
          margin-bottom: 4px;
        }

        .upload-sub {
          color: #6b7280;
          font-size: 13px;
          margin-bottom: 15px;
        }

        .upload-btn {
          background: #2563eb;
          color: white;
          padding: 9px 20px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-block;
          font-size: 14px;
          transition: 0.2s;
        }

        .upload-btn:hover {
          background: #1e40af;
        }

        .file-list {
          margin-top: 15px;
          font-size: 14px;
          background: #f9fafb;
          border-radius: 8px;
          padding: 12px;
        }

        .file-list ul {
          margin: 5px 0 0;
          padding-left: 18px;
        }

        .checkbox-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 14px;
        }

        .actions {
          display: flex;
          justify-content: space-between;
          max-width: 900px;
          margin-bottom: 40px;
        }

        .right-actions {
          display: flex;
          gap: 10px;
        }

        .cancel {
          background-color:red ;
          border: none;
          padding: 8px 18px;
          border-radius: 6px;
          cursor: pointer;
          color: white;
          position: relative;
          left: 40px;
        }

        
        .submit {
          background: #2563eb;
          color: white;
          border: none;
          padding: 8px 22px;
          border-radius: 6px;
          cursor: pointer;
          position: relative;
          right: -250px;
        }

        .submit:hover {
          background: #1e40af;
        }
    .header1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background-color: lightyellow;
  color: black;
  border-radius: 10px;
}      

.header h1 {
  font-size: 20px;
  font-weight: 600;
  margin-top: 10px;;
  
}
.header1 h1{
 
  position: relative;
  left: 480px;
  }
/* RIGHT SIDE ICONS */
.header-icons {
  display: flex;
  align-items: center;
  gap: 18px;
}

/* ICON STYLE */
.icon {
  font-size: 20px;
  cursor: pointer;
  transition: 0.25s;
}

/* HOVER EFFECT */
.icon:hover {
  color: #93c5fd;
  transform: scale(1.15);
}
          
      `}</style>
      </MainLayout>
    </div>
  );
}
