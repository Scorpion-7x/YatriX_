import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Alert, PageHeader } from "../components/ui.jsx";

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user.name, email: user.email });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Refresh from the server in case the stored copy is stale
  useEffect(() => {
    api
      .getUser(user.user_id)
      .then((res) => {
        // Update the stored copy only; don't overwrite anything the user is typing
        updateUser({ name: res.user.name, email: res.user.email });
      })
      .catch((e) => {
        // Account was deleted on the server – log out locally too
        if (e.message.includes("not found")) {
          logout();
          navigate("/login", { replace: true });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.user_id]);

  const changed = form.name.trim() !== user.name || form.email.trim().toLowerCase() !== user.email;

  const save = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!form.name.trim()) return setError("Name can't be empty.");

    const changes = {};
    if (form.name.trim() !== user.name) changes.name = form.name.trim();
    if (form.email.trim().toLowerCase() !== user.email) changes.email = form.email.trim();

    setSaving(true);
    try {
      const res = await api.updateUser(user.user_id, changes);
      updateUser(res.user);
      setForm({ name: res.user.name, email: res.user.email });
      setNotice("Profile updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.deleteUser(user.user_id);
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <PageHeader eyebrow="Account" title="Your profile" />

      <div className="card mb-6 flex items-center gap-5 !p-6">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-clay font-display text-3xl font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-2xl font-bold">{user.name}</p>
          <p className="text-ink-soft">{user.email}</p>
          <p className="mt-1 font-mono text-xs text-ink-soft">ID · {user.user_id}</p>
        </div>
      </div>

      <form onSubmit={save} className="card mb-6 space-y-4 !p-6">
        <h2 className="text-xl font-bold">Edit details</h2>
        <Alert onClose={() => setError("")}>{error}</Alert>
        <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>
        <button className="btn-primary" disabled={!changed || saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>

      <div className="rounded-2xl border border-red-200 bg-red-50/60 p-6">
        <h2 className="text-xl font-bold text-red-800">Delete account</h2>
        <p className="mt-1 text-sm text-red-800/80">This removes your account permanently. Type DELETE to confirm.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <input className="input !w-48" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="DELETE" />
          <button className="btn !bg-red-600 text-white" disabled={confirmText !== "DELETE" || deleting} onClick={deleteAccount}>
            {deleting ? "Deleting…" : "Delete my account"}
          </button>
        </div>
      </div>
    </div>
  );
}
