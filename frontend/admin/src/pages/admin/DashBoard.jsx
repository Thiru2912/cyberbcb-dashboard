import { useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import StatCard from "../../components/StatCard";
import { Users, Briefcase, Activity, Download, Search, Filter } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { name: 'Jan', students: 400, employers: 240 },
  { name: 'Feb', students: 300, employers: 139 },
  { name: 'Mar', students: 200, employers: 980 },
  { name: 'Apr', students: 278, employers: 390 },
  { name: 'May', students: 189, employers: 480 },
  { name: 'Jun', students: 2390, employers: 380 },
  { name: 'Jul', students: 3490, employers: 430 },
];

const recentActivity = [
  { id: 1, user: "John Doe", action: "New Student Registration", time: "2 mins ago", status: "New" },
  { id: 2, user: "Tech Corp", action: "Job Posted: Junior Dev", time: "15 mins ago", status: "Active" },
  { id: 3, user: "Alice Smith", action: "Profile Updated", time: "1 hour ago", status: "Updated" },
  { id: 4, user: "Cyber Systems", action: "Employer Verification", time: "2 hours ago", status: "Pending" },
  { id: 5, user: "Security Inc", action: "New Employer Registration", time: "5 hours ago", status: "New" },
];

const Dashboard = () => {
  const [reportLoading, setReportLoading] = useState(false);

  const handleExport = () => {
    setReportLoading(true);
    // Simulate API call or processing
    setTimeout(() => {
      const csvContent = "data:text/csv;charset=utf-8,"
        + "Name,Students,Employers\n"
        + data.map(e => `${e.name},${e.students},${e.employers}`).join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "dashboard_report.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setReportLoading(false);
    }, 1000);
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center" style={{ marginBottom: "30px" }}>
        <div>
          <h2 style={{ fontSize: "24px", margin: "0 0 5px" }}>Dashboard Overview</h2>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>Welcome back, Admin</p>
        </div>

        <button
          onClick={handleExport}
          className="btn-primary flex items-center gap-2"
          disabled={reportLoading}
        >
          <Download size={18} />
          {reportLoading ? "Exporting..." : "Export Report"}
        </button>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginBottom: "30px" }}>
        <StatCard title="Total Employers" value="1,240" icon={Briefcase} trend="up" trendValue="12%" color="#2563eb" />
        <StatCard title="Total Students" value="8,340" icon={Users} trend="up" trendValue="8%" color="#10b981" />
        <StatCard title="Active Jobs" value="432" icon={Activity} trend="down" trendValue="3%" color="#f59e0b" />
      </div>

      {/* Main Content Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>

        {/* Chart Section */}
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: "20px" }}>
            <h3 style={{ fontSize: "18px", margin: 0 }}>Growth Analytics</h3>
            <select style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid var(--border)" }}>
              <option>Last 7 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div style={{ height: "300px", width: "100%" }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area
                  type="monotone"
                  dataKey="students"
                  stroke="#2563eb"
                  fillOpacity={1}
                  fill="url(#colorStudents)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: "20px" }}>
            <h3 style={{ fontSize: "18px", margin: 0 }}>Recent Activity</h3>
            <span style={{ fontSize: "13px", color: "var(--primary)", cursor: "pointer" }}>View All</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-4" style={{ paddingBottom: "15px", borderBottom: "1px solid #f1f5f9" }}>
                <div style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#f1f5f9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "var(--text-muted)"
                }}>
                  {item.user.charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: "500" }}>{item.action}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>
                    <span style={{ color: "var(--text-main)", fontWeight: "500" }}>{item.user}</span> • {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </AdminLayout>
  );
};

export default Dashboard;
