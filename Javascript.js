
// Recipe Book Application
        class RecipeBook {
            constructor() {
                this.recipes = [];
                this.currentEditId = null;
                this.init();
            }

            init() {
                this.loadRecipesFromStorage();
                this.setupEventListeners();
                this.displayRecipes();
            }

            setupEventListeners() {
                // Form submission
                document.getElementById('recipe-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleFormSubmit();
                });

                // Search functionality
                document.getElementById('search-input').addEventListener('input', () => {
                    this.displayRecipes();
                });

                // Filter functionality
                document.getElementById('filter-cuisine').addEventListener('change', () => {
                    this.displayRecipes();
                });

                // Clear filters
                document.getElementById('clear-filters').addEventListener('click', () => {
                    this.clearFilters();
                });

                // Cancel edit
                document.getElementById('cancel-btn').addEventListener('click', () => {
                    this.cancelEdit();
                });

                // Recipe card actions (Edit/Delete buttons)
                document.getElementById('recipes-container').addEventListener('click', (e) => {
                    const button = e.target.closest('button[data-action]');
                    if (!button) return;

                    const action = button.getAttribute('data-action');
                    const recipeId = button.getAttribute('data-recipe-id');

                    if (action === 'edit') {
                        this.editRecipe(recipeId);
                    } else if (action === 'delete') {
                        this.deleteRecipe(recipeId);
                    }
                });
            }

            handleFormSubmit() {
                const title = document.getElementById('recipe-title').value.trim();
                const ingredients = document.getElementById('ingredients').value.trim();
                const instructions = document.getElementById('instructions').value.trim();
                const cuisineType = document.getElementById('cuisine-type').value;

                // Validation
                if (!this.validateRecipe(title, ingredients, cuisineType)) {
                    return;
                }

                const recipeData = {
                    title,
                    ingredients,
                    instructions,
                    cuisineType,
                    dateCreated: new Date().toISOString()
                };

                if (this.currentEditId !== null) {
                    this.updateRecipe(this.currentEditId, recipeData);
                } else {
                    this.addRecipe(recipeData);
                }
            }

            validateRecipe(title, ingredients, cuisineType) {
                this.clearMessages();

                if (!title) {
                    this.showMessage('Recipe title is required!', 'error');
                    return false;
                }

                if (!ingredients) {
                    this.showMessage('Ingredients are required!', 'error');
                    return false;
                }

                if (!cuisineType) {
                    this.showMessage('Please select a cuisine type!', 'error');
                    return false;
                }

                return true;
            }

            addRecipe(recipeData) {
                const recipe = {
                    id: this.generateId(),
                    ...recipeData
                };

                this.recipes.push(recipe);
                this.saveRecipesToStorage();
                this.displayRecipes();
                this.clearForm();
                this.showMessage('Recipe added successfully!', 'success');
            }

            updateRecipe(id, recipeData) {
                const index = this.recipes.findIndex(recipe => recipe.id === id);
                if (index !== -1) {
                    this.recipes[index] = { ...this.recipes[index], ...recipeData };
                    this.saveRecipesToStorage();
                    this.displayRecipes();
                    this.cancelEdit();
                    this.showMessage('Recipe updated successfully!', 'success');
                }
            }

            editRecipe(id) {
                const recipe = this.recipes.find(r => r.id === id);
                if (recipe) {
                    this.currentEditId = id;
                    this.populateForm(recipe);
                    this.switchToEditMode();
                    document.getElementById('recipe-title').focus();
                }
            }

            deleteRecipe(id) {
                if (confirm('Are you sure you want to delete this recipe?')) {
                    this.recipes = this.recipes.filter(recipe => recipe.id !== id);
                    this.saveRecipesToStorage();
                    this.displayRecipes();
                    this.showMessage('Recipe deleted successfully!', 'success');
                }
            }

            displayRecipes() {
                const container = document.getElementById('recipes-container');
                const filteredRecipes = this.getFilteredRecipes();

                if (filteredRecipes.length === 0) {
                    container.innerHTML = `
                        <div class="no-recipes">
                            <div style="font-size: 4rem; margin-bottom: 20px;">🍽️</div>
                            <h3>No recipes found</h3>
                            <p>Try adjusting your search criteria or add your first recipe!</p>
                        </div>
                    `;
                    return;
                }

                container.innerHTML = filteredRecipes.map(recipe => this.createRecipeCard(recipe)).join('');
            }

            createRecipeCard(recipe) {
                return `
                    <div class="recipe-card" data-recipe-id="${recipe.id}">
                        <div class="recipe-title">${this.escapeHtml(recipe.title)}</div>
                        <div class="recipe-cuisine">${recipe.cuisineType}</div>
                        
                        <div class="recipe-section">
                            <div class="recipe-label">Ingredients:</div>
                            <div class="recipe-content">${this.formatIngredients(recipe.ingredients)}</div>
                        </div>
                        
                        ${recipe.instructions ? `
                            <div class="recipe-section">
                                <div class="recipe-label">Instructions:</div>
                                <div class="recipe-content">${this.escapeHtml(recipe.instructions)}</div>
                            </div>
                        ` : ''}
                        
                        <div class="recipe-actions">
                            <button class="btn btn-edit" data-action="edit" data-recipe-id="${recipe.id}">
                                 Edit
                            </button>
                            <button class="btn btn-danger" data-action="delete" data-recipe-id="${recipe.id}">
                                 Delete
                            </button>
                        </div>
                    </div>
                `;
            }

            getFilteredRecipes() {
                const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();
                const cuisineFilter = document.getElementById('filter-cuisine').value;

                return this.recipes.filter(recipe => {
                    const matchesSearch = !searchTerm || 
                        recipe.title.toLowerCase().includes(searchTerm) ||
                        recipe.ingredients.toLowerCase().includes(searchTerm);

                    const matchesCuisine = !cuisineFilter || recipe.cuisineType === cuisineFilter;

                    return matchesSearch && matchesCuisine;
                });
            }

            formatIngredients(ingredients) {
                return ingredients.split(/[,\n]/)
                    .map(ingredient => ingredient.trim())
                    .filter(ingredient => ingredient)
                    .map(ingredient => `• ${this.escapeHtml(ingredient)}`)
                    .join('<br>');
            }

            populateForm(recipe) {
                document.getElementById('recipe-title').value = recipe.title;
                document.getElementById('ingredients').value = recipe.ingredients;
                document.getElementById('instructions').value = recipe.instructions || '';
                document.getElementById('cuisine-type').value = recipe.cuisineType;
            }

            switchToEditMode() {
                document.getElementById('form-title').textContent = 'Edit Recipe';
                document.getElementById('submit-btn').textContent = 'Update Recipe';
                document.getElementById('cancel-btn').style.display = 'inline-block';
            }

            cancelEdit() {
                this.currentEditId = null;
                this.clearForm();
                document.getElementById('form-title').textContent = 'Add New Recipe';
                document.getElementById('submit-btn').textContent = 'Add Recipe';
                document.getElementById('cancel-btn').style.display = 'none';
            }

            clearForm() {
                document.getElementById('recipe-form').reset();
                this.clearMessages();
            }

            clearFilters() {
                document.getElementById('search-input').value = '';
                document.getElementById('filter-cuisine').value = '';
                this.displayRecipes();
            }

            showMessage(message, type) {
                const container = document.getElementById('message-container');
                const className = type === 'error' ? 'error-message' : 'success-message';
                container.innerHTML = `<div class="${className}">${message}</div>`;
                
                // Auto-hide success messages
                if (type === 'success') {
                    setTimeout(() => {
                        container.innerHTML = '';
                    }, 3000);
                }
            }

            clearMessages() {
                document.getElementById('message-container').innerHTML = '';
            }

            // Local Storage Methods
            saveRecipesToStorage() {
                try {
                    const recipesJson = JSON.stringify(this.recipes);
                  
                    console.log('Recipes would be saved to localStorage:', recipesJson);
                } catch (error) {
                    console.error('Error saving recipes:', error);
                    this.showMessage('Error saving recipes to storage', 'error');
                }
            }

            loadRecipesFromStorage() {
                try {
                    
                    const sampleRecipes = [
                        {
                            id: this.generateId(),
                            title: "Classic Spaghetti Carbonara",
                            ingredients: "400g spaghetti, 200g pancetta, 4 eggs, 100g Parmesan cheese, Black pepper, Salt",
                            instructions: "Cook pasta al dente. Fry pancetta until crispy. Mix eggs and cheese. Combine hot pasta with pancetta, then quickly mix in egg mixture off heat. Season with pepper.",
                            cuisineType: "Italian",
                            dateCreated: new Date().toISOString()
                        },
                        {
                            id: this.generateId(),
                            title: "Chicken Tikka Masala",
                            ingredients: "500g chicken breast, 200ml yogurt, 400ml coconut milk, 2 onions, 4 tomatoes, Ginger, Garlic, Garam masala, Turmeric, Cumin",
                            instructions: "Marinate chicken in yogurt and spices. Grill until charred. Make sauce with tomatoes, onions, and spices. Simmer chicken in sauce with coconut milk.",
                            cuisineType: "Indian",
                            dateCreated: new Date().toISOString()
                        }
                    ];
                    
                    this.recipes = sampleRecipes;
                    
                    // if (recipesJson) {
                    //     this.recipes = JSON.parse(recipesJson);
                    // }
                } catch (error) {
                    console.error('Error loading recipes:', error);
                    this.recipes = [];
                }
            }

            // Utility Methods
            generateId() {
                return Date.now().toString(36) + Math.random().toString(36).substr(2);
            }

            escapeHtml(text) {
                const div = document.createElement('div');
                div.textContent = text;
                return div.innerHTML;
            }
        }

        // Initialize the Recipe Book Application
        const recipeBook = new RecipeBook();