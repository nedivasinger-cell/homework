export default function AddRecipe({ onAddRecipe }) {
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    onAddRecipe({
      name: String(formData.get('name') ?? '').trim(),
      picture: String(formData.get('picture') ?? '').trim(),
      ingredients: String(formData.get('ingredients') ?? '').trim(),
    });
    event.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Recipe</h2>
      <label>
        Name: <input name="name" required />
      </label>
      <label>
        Picture URL: <input name="picture" type="url" />
      </label>
      <label>
        Ingredients: <textarea name="ingredients" required />
      </label>
      <button type="submit">Add</button>
    </form>
  );
}
