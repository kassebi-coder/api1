"use client";

import React from "react"

/**
 * API Testing Dashboard
 * 
 * This page provides a user interface for testing the REST API endpoints.
 * It demonstrates all CRUD operations: Create, Read, Update, and Delete users.
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

// Type definition for User
interface User {
  _id: string;
  name: string;
  email: string;
  age?: number;
  createdAt: string;
  updatedAt: string;
}

export default function ApiTestDashboard() {
  // State for users list
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // State for form inputs
  const [newUser, setNewUser] = useState({ name: "", email: "", age: "" });
  const [editUser, setEditUser] = useState({ id: "", name: "", email: "", age: "" });

  // Fetch all users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Clear message after 3 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  /**
   * GET /api/users - Fetch all users
   */
  async function fetchUsers() {
    setLoading(true);
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      if (data.success) {
        setUsers(data.data);
      } else {
        setMessage({ type: "error", text: data.message });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to fetch users" });
    }
    setLoading(false);
  }

  /**
   * POST /api/users - Create a new user
   */
  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newUser.name,
          email: newUser.email,
          age: newUser.age ? parseInt(newUser.age) : undefined,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: "User created successfully!" });
        setNewUser({ name: "", email: "", age: "" });
        fetchUsers();
      } else {
        setMessage({ type: "error", text: data.message });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to create user" });
    }
    setLoading(false);
  }

  /**
   * PUT /api/users/:id - Update a user
   */
  async function updateUser(e: React.FormEvent) {
    e.preventDefault();
    if (!editUser.id) {
      setMessage({ type: "error", text: "Please select a user to edit" });
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${editUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editUser.name || undefined,
          email: editUser.email || undefined,
          age: editUser.age ? parseInt(editUser.age) : undefined,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: "User updated successfully!" });
        setEditUser({ id: "", name: "", email: "", age: "" });
        fetchUsers();
      } else {
        setMessage({ type: "error", text: data.message });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to update user" });
    }
    setLoading(false);
  }

  /**
   * DELETE /api/users/:id - Delete a user
   */
  async function deleteUser(id: string) {
    if (!confirm("Are you sure you want to delete this user?")) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: "User deleted successfully!" });
        fetchUsers();
      } else {
        setMessage({ type: "error", text: data.message });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to delete user" });
    }
    setLoading(false);
  }

  /**
   * Select a user for editing
   */
  function selectUserForEdit(user: User) {
    setEditUser({
      id: user._id,
      name: user.name,
      email: user.email,
      age: user.age?.toString() || "",
    });
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">REST API Testing Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Test your User API endpoints with this interactive dashboard
          </p>
        </div>

        {/* Status Message */}
        {message && (
          <div
            className={`mb-6 rounded-lg p-4 ${
              message.type === "success"
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* API Endpoints Reference */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>API Endpoints</CardTitle>
            <CardDescription>Reference for testing with Postman</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 font-mono text-sm">
              <div className="flex items-center gap-2">
                <span className="rounded bg-green-100 px-2 py-1 text-green-800 dark:bg-green-900/30 dark:text-green-400">GET</span>
                <span>/api/users</span>
                <span className="text-muted-foreground">- Get all users</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-blue-100 px-2 py-1 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">POST</span>
                <span>/api/users</span>
                <span className="text-muted-foreground">- Create a user</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-yellow-100 px-2 py-1 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">PUT</span>
                <span>/api/users/:id</span>
                <span className="text-muted-foreground">- Update a user</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-red-100 px-2 py-1 text-red-800 dark:bg-red-900/30 dark:text-red-400">DELETE</span>
                <span>/api/users/:id</span>
                <span className="text-muted-foreground">- Delete a user</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Create User Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="rounded bg-blue-100 px-2 py-1 text-sm text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">POST</span>
                Create User
              </CardTitle>
              <CardDescription>Add a new user to the database</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={createUser} className="space-y-4">
                <div>
                  <Label htmlFor="create-name">Name *</Label>
                  <Input
                    id="create-name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="create-email">Email *</Label>
                  <Input
                    id="create-email"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="create-age">Age (optional)</Label>
                  <Input
                    id="create-age"
                    type="number"
                    value={newUser.age}
                    onChange={(e) => setNewUser({ ...newUser, age: e.target.value })}
                    placeholder="25"
                    min="0"
                    max="150"
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Creating..." : "Create User"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Update User Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="rounded bg-yellow-100 px-2 py-1 text-sm text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">PUT</span>
                Update User
              </CardTitle>
              <CardDescription>
                {editUser.id ? `Editing user: ${editUser.id}` : "Click a user below to edit"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={updateUser} className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Name</Label>
                  <Input
                    id="edit-name"
                    value={editUser.name}
                    onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editUser.email}
                    onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-age">Age</Label>
                  <Input
                    id="edit-age"
                    type="number"
                    value={editUser.age}
                    onChange={(e) => setEditUser({ ...editUser, age: e.target.value })}
                    placeholder="25"
                    min="0"
                    max="150"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={loading || !editUser.id} className="flex-1">
                    {loading ? "Updating..." : "Update User"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditUser({ id: "", name: "", email: "", age: "" })}
                    disabled={!editUser.id}
                  >
                    Clear
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="mt-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <span className="rounded bg-green-100 px-2 py-1 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-400">GET</span>
                  Users List
                </CardTitle>
                <CardDescription>
                  {users.length} user{users.length !== 1 ? "s" : ""} found
                </CardDescription>
              </div>
              <Button onClick={fetchUsers} variant="outline" disabled={loading}>
                {loading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {users.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">
                No users found. Create one above!
              </p>
            ) : (
              <div className="space-y-4">
                {users.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      {user.age && (
                        <p className="text-sm text-muted-foreground">Age: {user.age}</p>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground">
                        ID: {user._id}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => selectUserForEdit(user)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteUser(user._id)}
                        disabled={loading}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
