import { savedPageOutputNames } from '../pageFilter';
import { setupRepository } from './setup';

beforeAll(setupRepository);

test('indexes nested intermediate and byproduct names while skipping missing recipes and inputs', () => {
    const saved = JSON.stringify({
        rootGroup: {
            elements: [
                { type: 'recipe', recipeId: 'r~missing' },
                { type: 'recipe', recipeId: 'r~erPXJVP9NLKA0yVSdrCsYA==' },
                {
                    type: 'recipe_group',
                    collapsed: true,
                    elements: [{ type: 'recipe', recipeId: 'r~b-AuYUZjMr2Lktz1Dzo-yQ==' }],
                },
            ],
        },
    });

    const names = savedPageOutputNames(saved);
    expect(names).toContain('endstone dust');
    expect(names).toContain('helium');
    expect(names).not.toContain('water');
    expect(names).not.toContain('impure pile of endstone dust');
});

test('indexes a fluid byproduct only when the selected machine setting recovers it', () => {
    const recipe = {
        type: 'recipe',
        recipeId: 'r~r4dlDN1zNl6sVqaJV4Z6CQ==',
        voltageTier: 2,
        choices: { coilTier: 2, muffler: 0 },
    };
    const saved = () => JSON.stringify({ rootGroup: { elements: [recipe] } });

    expect(savedPageOutputNames(saved())).not.toContain('sulfur dioxide');
    recipe.choices.muffler = 1;
    expect(savedPageOutputNames(saved())).toContain('sulfur dioxide');
});

test('respects a saved focus setting on a recipe that has never been solved', () => {
    const saved = JSON.stringify({
        rootGroup: {
            elements: [{
                type: 'recipe',
                recipeId: 'r~VxRte9DANy-Bha2qusaLUQ==',
                voltageTier: 12,
                choices: { catalysts: 16, shielding: 3, manipulator: 1, focusedOutput: 2, focusedAll: 0 },
            }],
        },
    });

    expect(savedPageOutputNames(saved)).toEqual(['gadolinium dust']);
});
