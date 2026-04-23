import { useEffect, useState } from "react";
import API from "../utils/api";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

function Dashboard() {
  const [grievances, setGrievances] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Academic"
  });

  const navigate = useNavigate();

  // Fetch all grievances
  const fetchData = async () => {
    const res = await API.get("/api/grievances");
    setGrievances(res.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Submit / Update
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      await API.put(`/api/grievances/${editingId}`, form);
      setEditingId(null);
    } else {
      await API.post("/api/grievances", form);
    }

    setForm({ title: "", description: "", category: "Academic" });
    fetchData();
  };

  // Delete
  const handleDelete = async (id) => {
    await API.delete(`/api/grievances/${id}`);
    fetchData();
  };

  // Edit
  const handleEdit = (g) => {
    setForm({
      title: g.title,
      description: g.description,
      category: g.category
    });
    setEditingId(g._id);
  };

  // Search
  const handleSearch = async () => {
    if (!search) return fetchData();
    const res = await API.get(`/api/grievances/search?title=${search}`);
    setGrievances(res.data);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="dashboard">

      {/* NAVBAR */}
      <div className="navbar">
        <h2>Dashboard</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {/* FORM */}
      <form className="form" onSubmit={handleSubmit}>
        <input
          placeholder="Title"
          value={form.title}
          onChange={(e)=>setForm({...form,title:e.target.value})}
        />
        <input
          placeholder="Description"
          value={form.description}
          onChange={(e)=>setForm({...form,description:e.target.value})}
        />
        <select
          value={form.category}
          onChange={(e)=>setForm({...form,category:e.target.value})}
        >
          <option>Academic</option>
          <option>Hostel</option>
          <option>Transport</option>
          <option>Other</option>
        </select>
        <button>{editingId ? "Update" : "Submit"}</button>
      </form>

      {/* SEARCH */}
      <div className="search">
        <input
          placeholder="Search by title..."
          value={search}
          onChange={(e)=>setSearch(e.target.value)}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {/* LIST */}
      <div className="list">
        {grievances.map((g) => (
          <div className="card" key={g._id}>
            <h3>{g.title}</h3>
            <p>{g.description}</p>
            <p><b>{g.category}</b></p>
            <p>Status: {g.status}</p>

            <div className="actions">
              <button onClick={()=>handleEdit(g)}>Edit</button>
              <button onClick={()=>handleDelete(g._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Dashboard;