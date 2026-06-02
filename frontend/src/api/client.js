import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 60000,
});

export const getHealth = () => api.get("/health");
export const getPersons = () => api.get("/persons");
export const getStats = () => api.get("/stats");

export const registerPerson = (name, imageFile) => {
  const form = new FormData();
  form.append("name", name);
  form.append("image", imageFile);
  return api.post("/register", form);
};

export const recognizeFace = (imageFile) => {
  const form = new FormData();
  form.append("image", imageFile);
  return api.post("/recognize", form);
};

export const deletePerson = (id) => api.delete(`/persons/${id}`);

export default api;
