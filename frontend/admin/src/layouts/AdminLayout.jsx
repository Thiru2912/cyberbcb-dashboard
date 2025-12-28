import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const AdminLayout = ({ children }) => {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-main)" }}>
      <Sidebar />

      <div style={{ marginLeft: "260px", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ padding: "30px", flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
