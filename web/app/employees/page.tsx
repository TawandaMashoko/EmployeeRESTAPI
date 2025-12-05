"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/api";
import { auth } from "@/lib/auth";

/* ---------- Schema & types ---------- */
const EmployeeSchema = z.object({
  firstName: z.string().min(2, "First name required"),
  lastName: z.string().min(2, "Last name required"),
  email: z.string().email("Invalid email"),
  department: z.string().optional(),
  position: z.string().optional(),
});
type EmployeeInput = z.infer<typeof EmployeeSchema>;

type Employee = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  department?: string;
  position?: string;
};

/* ---------- Page ---------- */
export default function EmployeesPage() {
  // permissions (computed on client to avoid SSR mismatch)
  const [canWrite, setCanWrite] = useState(false);
  useEffect(() => {
    setCanWrite(auth.user?.role === "admin");
  }, []);

  // list state
  const [items, setItems] = useState<Employee[]>([]);
  const [page, setPage] = useState(1);
  const limit = 5;
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // edit mode
  const [editingId, setEditingId] = useState<string | null>(null);

  // form
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeInput>({ resolver: zodResolver(EmployeeSchema) });

  // load list
  const load = async (p = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/employees", { params: { page: p, limit } });
      const body = res.data;
      const list: Employee[] = body.items ?? body;
      setItems(list);
      setTotal(body.total ?? list.length);
      setPage(body.page ?? p);
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (page !== 1) load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // create or update
  const onSubmit = async (data: EmployeeInput) => {
    try {
      if (editingId) {
        await api.patch(`/employees/${editingId}`, data);
      } else {
        const res = await api.post("/employees", data);
        if (res.status === 409) {
          alert("Email already exists");
          return;
        }
      }
      reset();
      setEditingId(null);
      await load(1);
    } catch (e: any) {
      alert(e?.response?.data?.error || e?.message || "Request failed");
    }
  };

  // enter edit mode
  const startEdit = (emp: Employee) => {
    setEditingId(emp._id);
    setValue("firstName", emp.firstName);
    setValue("lastName", emp.lastName);
    setValue("email", emp.email);
    setValue("department", emp.department ?? "");
    setValue("position", emp.position ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    reset();
  };

  // delete
  const remove = async (id: string) => {
    if (!confirm("Delete this employee?")) return;
    try {
      await api.delete(`/employees/${id}`);
      await load(page);
    } catch (e: any) {
      alert(e?.response?.data?.error || e?.message || "Delete failed");
    }
  };

  const pages = Math.max(1, Math.ceil(total / limit));

  return (
    <main>
      <div className="container stack-lg">
        <header className="stack-sm">
          <h1>Employee Management</h1>
          <p className="subtle">
            Create, read, update and delete employees stored in MongoDB via your Express API.
          </p>
          {!canWrite && (
            <div className="alert warn mt-2">
              You are in <b>read-only</b> mode. Sign in as an admin to edit.
            </div>
          )}
        </header>

        {/* Form (admins only) */}
        {canWrite && (
          <section className="card">
            <h2 className="mb-3">{editingId ? "Edit Employee" : "Create Employee"}</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="grid md:grid-cols-2 gap-3">
              <div>
                <label>First name</label>
                <input className="input" placeholder="Alice" {...register("firstName")} />
                <p className="text-red-400 text-sm">{errors.firstName?.message}</p>
              </div>
              <div>
                <label>Last name</label>
                <input className="input" placeholder="Ncube" {...register("lastName")} />
                <p className="text-red-400 text-sm">{errors.lastName?.message}</p>
              </div>
              <div className="md:col-span-2">
                <label>Email</label>
                <input className="input" placeholder="alice@acme.com" {...register("email")} />
                <p className="text-red-400 text-sm">{errors.email?.message}</p>
              </div>
              <div>
                <label>Department</label>
                <input className="input" placeholder="IT" {...register("department")} />
              </div>
              <div>
                <label>Position</label>
                <input className="input" placeholder="Engineer" {...register("position")} />
              </div>

              <div className="md:col-span-2 flex gap-2">
                <button className="btn" disabled={isSubmitting}>
                  {editingId
                    ? isSubmitting ? "Updating…" : "Update"
                    : isSubmitting ? "Saving…" : "Save"}
                </button>
                {editingId && (
                  <button type="button" className="btn ghost" onClick={cancelEdit}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        {/* List */}
        <section className="card">
          <div className="flex items-center justify-between mb-3">
            <h2>Employees</h2>
            <span className="subtle">
              Page {page} / {pages}
            </span>
          </div>

          {loading && <div className="alert">Loading…</div>}
          {error && <div className="alert err">Error: {error}</div>}

          {!loading && !error && (
            <>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Position</th>
                      <th style={{ width: 180 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((emp) => (
                      <tr key={emp._id}>
                        <td>{emp.firstName} {emp.lastName}</td>
                        <td>{emp.email}</td>
                        <td>{emp.department ?? "-"}</td>
                        <td>{emp.position ?? "-"}</td>
                        <td>
                          {canWrite ? (
                            <div className="flex gap-2">
                              <button className="btn ghost" onClick={() => startEdit(emp)}>Edit</button>
                              <button className="btn danger" onClick={() => remove(emp._id)}>Delete</button>
                            </div>
                          ) : (
                            <span className="subtle">Read-only</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {items.length === 0 && (
                      <tr>
                        <td colSpan={5} className="subtle">No employees yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  className="btn ghost"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  Prev
                </button>
                <button
                  className="btn"
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}
                  disabled={page >= pages}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
