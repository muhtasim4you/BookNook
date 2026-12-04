"use client";

import { useState } from "react";

const categories = ["Fiction", "Science", "History", "Kids", "Others"];

export default function BookForm({ initialBook, user, submitLabel, onSubmit, busy }) {
  const [image, setImage] = useState(initialBook?.image || "");
  const [uploadError, setUploadError] = useState("");

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError("");

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      setUploadError("Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY or paste an image URL.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setUploadError("Choose an image file.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    try {
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(result.error?.message || "The image could not be uploaded.");
      }
      setImage(result.data.url);
    } catch (error) {
      setUploadError(error.message || "The image could not be uploaded.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await onSubmit({
      title: formData.get("title").trim(),
      author: formData.get("author").trim(),
      category: formData.get("category"),
      image: image.trim(),
      description: formData.get("description").trim(),
      totalCopies: Number(formData.get("totalCopies")),
      userName: user?.name || initialBook?.userName || initialBook?.addedBy || "",
      userEmail: user?.email || initialBook?.userEmail || initialBook?.email || "",
    });
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="form-field">
        <span>Book title</span>
        <input name="title" defaultValue={initialBook?.title || ""} required maxLength={120} placeholder="The name on the cover" />
      </label>
      <label className="form-field">
        <span>Author name</span>
        <input name="author" defaultValue={initialBook?.author || ""} required maxLength={100} placeholder="Who wrote it?" />
      </label>
      <label className="form-field">
        <span>Category</span>
        <select name="category" defaultValue={initialBook?.category || "Fiction"} required>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label className="form-field">
        <span>Total copies</span>
        <input name="totalCopies" type="number" min="0" step="1" defaultValue={initialBook?.totalCopies ?? 1} required />
      </label>
      <label className="form-field form-field-wide">
        <span>Book image</span>
        <div className="upload-row">
          <input value={image} onChange={(event) => setImage(event.target.value)} placeholder="Paste a cover image URL" aria-label="Book cover image URL" />
          <label className="upload-button">Upload image<input type="file" accept="image/*" onChange={handleUpload} /></label>
        </div>
        {uploadError && <span className="field-error">{uploadError}</span>}
        {image && <img className="image-preview" src={image} alt="Book cover preview" />}
      </label>
      <label className="form-field form-field-wide">
        <span>Short description</span>
        <textarea name="description" rows="5" required maxLength={1200} defaultValue={initialBook?.description || ""} placeholder="What might a reader discover inside?" />
      </label>
      <div className="form-field form-field-wide">
        <span>Added by</span>
        <div className="read-only-row">
          <input aria-label="Your name" readOnly value={user?.name || initialBook?.addedBy || ""} placeholder="Your name" />
          <input aria-label="Your email" readOnly value={user?.email || initialBook?.email || ""} placeholder="Your email" />
        </div>
      </div>
      <div className="form-field-wide form-submit-row">
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
