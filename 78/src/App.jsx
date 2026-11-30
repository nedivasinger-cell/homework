import { useEffect, useState } from 'react';
import './App.css';
import AddRecipe from './AddRecipe';
import Header from './Header';
import NoRecipe from './NoRecipe';
import Recipe from './Recipe';
import RecipeList from './RecipeList';

export default function App() {
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState('');
  const [addingRecipe, setAddingRecipe] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadRecipes() {
      try {
        const response = await fetch('recipes.json');
        if (!response.ok) {
          throw new Error(`${response.status} - ${response.statusText}`);
        }

        const result = await response.json();
        if (!Array.isArray(result)) {
          throw new Error('Recipe data must be a list.');
        }

        if (!ignore) {
          setRecipes(result);
          setSelectedRecipe(result.length > 0 ? '0' : '');
        }
      } catch (error) {
        if (!ignore) {
          console.error('Unable to load recipes:', error);
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load recipes.',
          );
        }
      }
    }

    loadRecipes();

    return () => {
      ignore = true;
    };
  }, []);

  function handleAddRecipe(recipe) {
    setRecipes([...recipes, recipe]);
    setSelectedRecipe(String(recipes.length));
    setAddingRecipe(false);
    setLoadError('');
  }

  const recipe = recipes[selectedRecipe];

  return (
    <>
      <Header />
      <RecipeList
        recipes={recipes}
        selectedRecipe={selectedRecipe}
        onSelectRecipe={setSelectedRecipe}
      />
      {addingRecipe ? (
        <>
          <button type="button" onClick={() => setAddingRecipe(false)}>
            Cancel
          </button>
          <AddRecipe onAddRecipe={handleAddRecipe} />
        </>
      ) : (
        <button type="button" onClick={() => setAddingRecipe(true)}>
          Add Recipe
        </button>
      )}
      {loadError && <p id="error" role="alert">{loadError}</p>}
      {recipe ? <Recipe recipe={recipe} /> : <NoRecipe />}
    </>
  );
}
