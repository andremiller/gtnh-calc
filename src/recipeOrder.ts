import { FlowInformation, LinkAlgorithm, PageModel, RecipeGroupEntry, RecipeGroupModel, RecipeModel } from "./page.js";
import { getRecipeMaterialFlow } from "./solver.js";

interface Materials {
    inputs: Set<string>;
    outputs: Set<string>;
}

function getNetMaterials(flow: FlowInformation): Materials {
    const inputs = new Set<string>();
    const outputs = new Set<string>();
    for (const goods of new Set([...Object.keys(flow.input), ...Object.keys(flow.output)])) {
        const input = flow.input[goods] ?? 0;
        const output = flow.output[goods] ?? 0;
        const net = output - input;
        const tolerance = Math.max(Math.abs(input), Math.abs(output)) * 1e-10;
        if (net > tolerance) outputs.add(goods);
        if (net < -tolerance) inputs.add(goods);
    }
    return { inputs, outputs };
}

function getDraftMaterials(entry: RecipeGroupEntry): Materials {
    if (entry instanceof RecipeModel)
        return getNetMaterials(getRecipeMaterialFlow(entry, 1));

    const inputs = new Set<string>();
    const outputs = new Set<string>();
    if (entry instanceof RecipeGroupModel) {
        for (const child of entry.elements) {
            const materials = getDraftMaterials(child);
            for (const goods of materials.inputs) inputs.add(goods);
            for (const goods of materials.outputs) outputs.add(goods);
        }
        // With no solved rates, a material matched inside the group is treated as internal.
        for (const goods of inputs) {
            if (outputs.has(goods) && entry.links[goods] !== LinkAlgorithm.Ignore) {
                inputs.delete(goods);
                outputs.delete(goods);
            }
        }
    }
    return { inputs, outputs };
}

// Collapse each cycle before sorting so that dependencies into and out of it
// can still be respected.
function getComponents(dependencies: Set<number>[]): number[][] {
    const dependents: number[][] = dependencies.map(() => []);
    dependencies.forEach((suppliers, consumer) => {
        for (const supplier of suppliers) dependents[supplier].push(consumer);
    });

    const visited = new Set<number>();
    const finishOrder: number[] = [];
    for (const start of dependencies.keys()) {
        if (visited.has(start)) continue;
        const stack = [{ row: start, finished: false }];
        while (stack.length > 0) {
            const { row, finished } = stack.pop()!;
            if (finished) {
                finishOrder.push(row);
            } else if (!visited.has(row)) {
                visited.add(row);
                stack.push({ row, finished: true });
                for (const supplier of dependencies[row]) stack.push({ row: supplier, finished: false });
            }
        }
    }

    visited.clear();
    const components: number[][] = [];
    for (const start of finishOrder.reverse()) {
        if (visited.has(start)) continue;
        const members: number[] = [];
        const stack = [start];
        visited.add(start);
        while (stack.length > 0) {
            const row = stack.pop()!;
            members.push(row);
            for (const consumer of dependents[row]) {
                if (visited.has(consumer)) continue;
                visited.add(consumer);
                stack.push(consumer);
            }
        }
        components.push(members.sort((first, second) => first - second));
    }
    return components;
}

export function autoOrderRecipes(project: PageModel, group: RecipeGroupModel): boolean {
    const entries = group.elements;
    if (entries.length < 2) return false;

    const solvedMaterials = project.status === "solved" ? entries.map(entry => getNetMaterials(entry.flow)) : [];
    const materials = solvedMaterials.some(({ inputs, outputs }) => inputs.size || outputs.size)
        ? solvedMaterials
        : entries.map(getDraftMaterials);
    const products = new Set(project.products.filter(product => product.amount > 0).map(product => product.goodsId));
    const producers = new Map<string, number[]>();
    materials.forEach(({ outputs }, row) => {
        for (const goods of outputs) {
            if (group.links[goods] === LinkAlgorithm.Ignore) continue;
            const rows = producers.get(goods) ?? [];
            rows.push(row);
            producers.set(goods, rows);
        }
    });

    // Edges point from consumers to suppliers, the order in which rows are displayed.
    const dependencies = materials.map(({ inputs }, row) => {
        const suppliers = new Set<number>();
        for (const goods of inputs) {
            for (const supplier of producers.get(goods) ?? []) {
                if (row !== supplier) suppliers.add(supplier);
            }
        }
        return suppliers;
    });
    const priorities = materials.map(({ inputs, outputs }, row) => {
        if ([...outputs].some(goods => products.has(goods))) return 0;
        return inputs.size > 0 && dependencies[row].size === 0 ? 2 : 1;
    });

    const components = getComponents(dependencies);
    const rowToComponent: number[] = [];
    components.forEach((members, component) => {
        for (const row of members) rowToComponent[row] = component;
    });
    const incoming = components.map(() => 0);
    const outgoing = components.map((members, component) => {
        const targets = new Set<number>();
        for (const row of members) {
            for (const supplier of dependencies[row]) {
                const target = rowToComponent[supplier];
                if (target !== component) targets.add(target);
            }
        }
        for (const target of targets) incoming[target]++;
        return targets;
    });
    const remaining = components.map((members, component) => ({
        component,
        firstRow: members[0],
        priority: members.reduce((best, row) => Math.min(best, priorities[row]), 2),
    })).sort((first, second) => first.priority - second.priority || first.firstRow - second.firstRow);

    const ordered: RecipeGroupEntry[] = [];
    while (remaining.length > 0) {
        const next = remaining.findIndex(({ component }) => incoming[component] === 0);
        const [{ component }] = remaining.splice(next, 1);
        for (const row of components[component]) ordered.push(entries[row]);
        for (const target of outgoing[component]) incoming[target]--;
    }

    if (ordered.every((entry, index) => entry === entries[index])) return false;
    group.elements = ordered;
    return true;
}
