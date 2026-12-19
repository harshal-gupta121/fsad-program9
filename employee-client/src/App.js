import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/employees";

function App() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(API_URL);
      setEmployees(response.data);
      setError("");
    } catch (err) {
      setError("Could not connect to API. Make sure json-server is running on port 5000.");
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId !== null) {
        await axios.put(`${API_URL}/${editingId}`, { id: editingId, ...form });
      } else {
        await axios.post(API_URL, form);
      }
      setForm({ firstName: "", lastName: "", email: "" });
      setEditingId(null);
      fetchEmployees();
    } catch (err) {
      setError("Operation failed. Check that json-server is running.");
      console.error(err);
    }
  };

  const handleEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ firstName: "", lastName: "", email: "" });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      if (editingId === id) {
        handleCancel();
      }
      fetchEmployees();
    } catch (err) {
      setError("Delete failed. Check that json-server is running.");
      console.error(err);
    }
  };

  return (
    <div className="container">
      <h1>Employee Management System</h1>

      {error && <div className="error-banner">{error}</div>}

      <form className="emp-form" onSubmit={handleSubmit}>
        <h2>{editingId !== null ? "Edit Employee" : "Add New Employee"}</h2>
        <div className="form-grid">
          <input
            type="text"
            name="firstName"
            placeholder="First Name"
            value={form.firstName}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={form.lastName}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {editingId !== null ? "Update Employee" : "Add Employee"}
          </button>
          {editingId !== null && (
            <button type="button" className="btn-cancel" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2>Employee List</h2>
      <table>
  <thead>
    <tr>
      <th>First Name</th>
      <th>Last Name</th>
      <th>Email</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    {employees.length === 0 ? (
      <tr>
        <td colSpan="4" className="empty-row">
          No employees found.
        </td>
      </tr>
    ) : (
      employees.map((emp) => (
        <tr key={emp.id}>
          <td>{emp.firstName}</td>
          <td>{emp.lastName}</td>
          <td>{emp.email}</td>
          <td className="action-cell">
            <button
              type="button"
              className="btn-edit"
              onClick={() => handleEdit(emp)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn-delete"
              onClick={() => handleDelete(emp.id)}
            >
              Delete
            </button>
          </td>
        </tr>
      ))
    )}
  </tbody>
</table>
    </div>
  );
}

export default App;