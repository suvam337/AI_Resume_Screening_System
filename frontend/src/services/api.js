import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

// ── Jobs ────────────────────────────────────────────
export async function createJob(title, description, requiredSkills) {
  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  formData.append('required_skills', JSON.stringify(requiredSkills));
  const res = await api.post('/jobs', formData);
  return res.data;
}

export async function getJobs() {
  const res = await api.get('/jobs');
  return res.data;
}

export async function getJob(id) {
  const res = await api.get(`/jobs/${id}`);
  return res.data;
}

export async function getJobCandidates(jobId) {
  const res = await api.get(`/jobs/${jobId}/candidates`);
  return res.data;
}

export async function deleteJob(jobId) {
  const res = await api.delete(`/jobs/${jobId}`);
  return res.data;
}

// ── Candidates ──────────────────────────────────────
export async function uploadResume(name, email, phone, file, jobId) {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('email', email);
  formData.append('phone', phone);
  formData.append('resume', file);
  if (jobId) formData.append('job_id', jobId);
  const res = await api.post('/candidates', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function getCandidates() {
  const res = await api.get('/candidates');
  return res.data;
}

export async function getCandidate(id) {
  const res = await api.get(`/candidates/${id}`);
  return res.data;
}

// ── Stats ───────────────────────────────────────────
export async function getStats() {
  const res = await api.get('/stats');
  return res.data;
}
