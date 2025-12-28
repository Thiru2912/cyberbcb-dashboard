import AdminLayout from "../../layouts/AdminLayout";
import { ExternalLink, Users, BookOpen, Settings } from "lucide-react";

const Students = () => {
  const openStudentPortal = () => {
    // Open Student portal in a new tab/window
    window.open("http://localhost:5173", "_blank");
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: "30px" }}>
        <h2 style={{ fontSize: "24px", margin: "0 0 5px" }}>Student Portal Management</h2>
        <p style={{ margin: 0, color: "var(--text-muted)" }}>Manage student platforms and access control</p>
      </div>

      <div className="card" style={{ padding: "30px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px", padding: "20px", background: "#f8fafc", borderRadius: "12px" }}>
            <div style={{ 
              width: "50px", 
              height: "50px", 
              borderRadius: "12px", 
              background: "var(--primary)", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center",
              color: "white"
            }}>
              <BookOpen size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: "0 0 5px", fontSize: "18px" }}>Student Portal</h3>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px" }}>
                Access the student interface for assessments, profiles, and learning resources
              </p>
            </div>
            <button
              onClick={openStudentPortal}
              className="btn-primary"
              style={{
                padding: "10px 20px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                whiteSpace: "nowrap"
              }}
            >
              <ExternalLink size={18} />
              Open Student Portal
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginTop: "20px" }}>
            <div className="card" style={{ padding: "20px", textAlign: "center" }}>
              <Users size={32} color="var(--primary)" style={{ marginBottom: "10px" }} />
              <h4 style={{ margin: "0 0 5px", fontSize: "16px" }}>Total Students</h4>
              <p style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "var(--primary)" }}>8,340</p>
            </div>
            <div className="card" style={{ padding: "20px", textAlign: "center" }}>
              <BookOpen size={32} color="#10b981" style={{ marginBottom: "10px" }} />
              <h4 style={{ margin: "0 0 5px", fontSize: "16px" }}>Active Assessments</h4>
              <p style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "#10b981" }}>432</p>
            </div>
            <div className="card" style={{ padding: "20px", textAlign: "center" }}>
              <Settings size={32} color="#f59e0b" style={{ marginBottom: "10px" }} />
              <h4 style={{ margin: "0 0 5px", fontSize: "16px" }}>Portal Status</h4>
              <p style={{ margin: 0, fontSize: "14px", color: "#10b981", fontWeight: "500" }}>● Online</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Students;
