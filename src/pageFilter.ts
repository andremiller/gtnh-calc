import { PageModel, RecipeGroupModel, RecipeModel } from './page.js';
import { Goods, Recipe, Repository } from './repository.js';
import { configureRecipe, getRecipeMaterialFlow } from './solver.js';

function collectOutputIds(group: RecipeGroupModel, ids: Set<string>): void {
    for (const entry of group.elements) {
        if (entry instanceof RecipeGroupModel) {
            collectOutputIds(entry, ids);
        } else if (entry instanceof RecipeModel) {
            try {
                const recipe = Repository.current.GetById<Recipe>(entry.recipeId);
                if (!recipe) continue;

                // Some machine choices depend on the recipe's slot counts during initialization.
                entry.recipeItems = recipe.items;
                configureRecipe(entry, recipe);
                for (const [id, amount] of Object.entries(getRecipeMaterialFlow(entry, 1).output)) {
                    if (amount > 0) ids.add(id);
                }
            } catch (error) {
                console.warn('Could not read outputs for saved recipe', entry.recipeId, error);
            }
        }
    }
}

export function savedPageOutputNames(serialized: string): string[] {
    const ids = new Set<string>();
    try {
        const project = new PageModel(JSON.parse(serialized), true);
        collectOutputIds(project.rootGroup, ids);
    } catch (error) {
        console.warn('Could not read outputs for saved page', error);
    }

    const names = new Set<string>();
    for (const id of ids) {
        const goods = Repository.current.GetById<Goods>(id);
        if (goods) names.add(goods.name.toLowerCase());
    }
    return Array.from(names);
}
