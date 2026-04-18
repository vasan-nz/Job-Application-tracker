import { useState, useEffect } from "react";
import { db, auth } from "../services/firebase";
import { collection, addDoc, getDocs, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function Dashboard() {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jobs, setJobs] = useState([]);
  const [file, setFile] = useState(null); // ✅ correct place

  const addJob = async () => {
    if (!company || !role) return alert("Fill all fields");

    const user = auth.currentUser;
    if (!user) return alert("User not ready");

    let fileName = "";

    if (file) {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData
      });

      const data = await res.json();
      fileName = data.file;
    }

    await addDoc(collection(db, "jobs"), {
      company,
      role,
      userId: user.uid,
      file: fileName,
      createdAt: new Date()
    });

    fetchJobs(user);

    setCompany("");
    setRole("");
    setFile(null);
  };

  const fetchJobs = async (user) => {
    const q = query(
      collection(db, "jobs"),
      where("userId", "==", user.uid)
    );

    const data = await getDocs(q);
    setJobs(data.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchJobs(user);
      }
    });

    return () => unsub();
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>

      <input
        placeholder="Company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
      />

      <input
        placeholder="Role"
        value={role}
        onChange={(e) => setRole(e.target.value)}
      />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <button onClick={addJob}>Add Job</button>

      <ul>
        {jobs.map((job) => (
          <li key={job.id}>
            {job.company} - {job.role}
          </li>
        ))}
      </ul>
    </div>
  );
}