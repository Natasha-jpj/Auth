'use client';

import { useState } from "react";
import { Dock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const apps = [
  { name: "Create", action: "createUser" },
  { name: "Mail" },
  { name: "Music" },
  { name: "Photos" },
  { name: "Terminal" },
  { name: "Notes" },
];

export default function OceanDesktop() {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", roles: "", permissions: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleAppClick = (app: { name: string; action?: string }) => {
    if (app.action === "createUser") setShowModal(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          roles: form.roles.split(",").map((r) => r.trim()), // array of strings
          permissions: form.permissions.split(",").map((p) => p.trim()), // array of strings
          adminId: 1, // Replace with actual adminId from session
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("User created!");
        setForm({ email: "", password: "", roles: "", permissions: "" });
      } else {
        setError(data.error || "Failed to create user");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/Top-Desktop-Background.jpeg')" }}
      />

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 flex justify-between items-center px-4 py-2 bg-black/30 text-white text-sm">
        <div className="flex space-x-4">
          <span className="font-medium">Create</span>
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Go</span>
          <span>Window</span>
          <span>Help</span>
        </div>
        <div className="flex items-center space-x-3">
          <span>Mon Jul 14 10:22 AM</span>
          <span className="ml-2">🔋</span>
          <span>📶</span>
          <span>🔔</span>
        </div>
      </div>

      {/* Dock */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4 bg-black/30 px-6 py-3 rounded-2xl backdrop-blur-md">
        {apps.map((app, i) => (
          <div
            key={i}
            className="flex flex-col items-center text-white cursor-pointer hover:scale-110 transition-transform duration-200"
            onClick={() => handleAppClick(app)}
          >
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <Dock className="w-6 h-6" />
            </div>
            <span className="text-xs mt-1">{app.name}</span>
          </div>
        ))}
      </div>

      {/* Modal for Create User */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create New User</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="roles">Roles (comma separated)</Label>
                  <Input
                    id="roles"
                    name="roles"
                    type="text"
                    value={form.roles}
                    onChange={handleChange}
                    placeholder="e.g. admin,editor"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="permissions">Permissions (comma separated)</Label>
                  <Input
                    id="permissions"
                    name="permissions"
                    type="text"
                    value={form.permissions}
                    onChange={handleChange}
                    placeholder="e.g. CREATE_USER,DELETE_USER"
                    required
                  />
                </div>
                {error && <div className="text-red-500">{error}</div>}
                {success && <div className="text-green-500">{success}</div>}
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}