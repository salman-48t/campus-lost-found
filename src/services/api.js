export async function reportItem(data) {

  const response = await fetch(
    "http://localhost:7071/api/reportItem",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    }
  );

  return response.text();
}