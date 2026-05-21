import { useState } from "react";
import { reportItem } from "../services/api";

export default function ReportItem() {

  const [itemName, setItemName] = useState("");
  const [description, setDescription] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    await reportItem({
      itemName,
      description
    });

    alert("Item Reported");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder="Item Name"
        onChange={(e) => setItemName(e.target.value)}
      />

      <textarea
        placeholder="Description"
        onChange={(e) => setDescription(e.target.value)}
      />

      <button type="submit">
        Submit
      </button>
    </form>
  );
}