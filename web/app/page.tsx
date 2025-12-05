"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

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

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [page, setPage] = useState(1);
  const limit = 5;
  const [loading, setLoading] = useState(false);

  // Load employees
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/api/employees?page=${page}&limit=${limit}`);
      const data = await res.json();
      setEmployees(data.items || data);
    } catch (err) {
      console.error("Error fetching employees:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page]);

  // Create employee
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeInput>({ resolver: zodResolver(EmployeeSchema) });

  const onSubmit = async (data: EmployeeInput) => {
    try {
      const res = await fetch("http://localhost:4000/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        reset();
        fetchEmployees();
      }
    } catch (err) {
      console.error("Error creating employee:", err);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold mb-4">Employee Management</h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white shadow rounded-lg p-4 mb-6 grid md:grid-cols-2 gap-3"
        >
          <div>
            <input className="input" placeholder="First Name" {...register("firstName")} />
            <p className="text-red-600 text-sm">{errors.firstName?.message}</p>
          </div>
          <div>
            <input className="input" placeholder="Last Name" {...register("lastName")} />
            <p className="text-red-600 text-sm">{errors.lastName?.message}</p>
          </div>
          <div className="md:col-span-2">
            <input className="input" placeholder="Email" {...register("email")} />
            <p className="text-red-600 text-sm">{errors.email?.message}</p>
          </div>
          <input className="input" placeholder="Department" {...register("department")} />
          <input className="input" placeholder="Position" {...register("position")} />
          <button className="btn md:col-span-2" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Add Employee"}
          </button>
        </form>

        <div className="bg-white shadow rounded-lg p-4">
          {loading ? (
            <p>Loading...</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="text-sm text-slate-600 border-b">
                <tr>
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Department</th>
                  <th className="py-2">Position</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e._id} className="border-b text-sm">
                    <td className="py-2">{e.firstName} {e.lastName}</td>
                    <td>{e.email}</td>
                    <td>{e.department || "-"}</td>
                    <td>{e.position || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex justify-between mt-4">
          <button className="btn" onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
          <span>Page {page}</span>
          <button className="btn" onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>
    </main>
  );
}
