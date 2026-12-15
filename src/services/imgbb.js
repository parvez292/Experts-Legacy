export async function uploadImage(file) {
  const key = import.meta.env.VITE_IMGBB_API_KEY;
  if (!key) throw new Error("Image uploads are not configured. Set VITE_IMGBB_API_KEY.");
  const body = new FormData(); body.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
  const json = await res.json();
  if (!json.success) throw new Error("Image upload failed. Try a smaller image.");
  return json.data.display_url;
}
