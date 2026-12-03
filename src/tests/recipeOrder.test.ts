import { FlowInformation, LinkAlgorithm, PageModel, ProductModel, RecipeGroupModel, RecipeModel } from "../page";
import { autoOrderRecipes } from "../recipeOrder";
import { RecipeIoType, RecipeObject } from "../repository";

function recipe(name: string, input: FlowInformation["input"], output: FlowInformation["output"]): RecipeModel {
    const row = new RecipeModel({ recipeId: name });
    row.flow = Object.assign(new FlowInformation(), { input, output });
    return row;
}

function solvedProject(...entries: RecipeGroupModel["elements"]): PageModel {
    const project = new PageModel();
    project.status = "solved";
    project.rootGroup.elements = entries;
    return project;
}

test("places requested products above branching intermediates and their suppliers", () => {
    const source = recipe("source", { ore: 1 }, { metal: 3 });
    const wire = recipe("wire", { metal: 1 }, { wire: 1 });
    const plate = recipe("plate", { metal: 2 }, { plate: 2 });
    const circuit = recipe("circuit", { wire: 1, plate: 1 }, { circuit: 1 });
    const casing = recipe("casing", { plate: 1 }, { casing: 1 });
    const other = recipe("other", {}, { other: 1 });
    const unrelated = recipe("unrelated", {}, { unrelated: 1 });
    const project = solvedProject(source, other, casing, wire, unrelated, plate, circuit);
    project.products = ["circuit", "casing"].map(goodsId => new ProductModel({ goodsId, amount: 1 }));

    expect(autoOrderRecipes(project, project.rootGroup)).toBe(true);
    expect(project.rootGroup.elements).toEqual([casing, circuit, other, wire, unrelated, plate, source]);
    expect(autoOrderRecipes(project, project.rootGroup)).toBe(false);
    expect(source.flow.output.metal).toBe(3);
});

test("keeps a cycle together in its original order between its consumer and supplier", () => {
    const source = recipe("source", { ore: 1 }, { feed: 1 });
    const first = recipe("first", { oil: 1, feed: 1 }, { fuel: 2 });
    const second = recipe("second", { fuel: 1 }, { oil: 1 });
    const last = recipe("last", { fuel: 1 }, { product: 1 });
    const project = solvedProject(second, source, last, first);

    expect(autoOrderRecipes(project, project.rootGroup)).toBe(true);
    expect(project.rootGroup.elements).toEqual([last, second, first, source]);
    expect(autoOrderRecipes(project, project.rootGroup)).toBe(false);
});

test("excludes ignored links and returned catalysts from dependencies", () => {
    const producer = recipe("producer", {}, { catalyst: 1, ignored: 1 });
    const consumer = recipe("consumer", { catalyst: 1, ignored: 1, ore: 1 }, { catalyst: 1, product: 1 });
    const project = solvedProject(producer, consumer);
    project.rootGroup.links.ignored = LinkAlgorithm.Ignore;

    expect(autoOrderRecipes(project, project.rootGroup)).toBe(false);
    expect(project.rootGroup.elements).toEqual([producer, consumer]);
});

test("sorts draft groups by their exposed materials and sorts each list independently", () => {
    const ore = { id: "ore" } as RecipeObject;
    const metal = { id: "metal" } as RecipeObject;
    const plate = { id: "plate" } as RecipeObject;
    const product = { id: "product" } as RecipeObject;
    const [smelt, press, assemble] = [[ore, metal], [metal, plate], [plate, product]].map(([input, output]) => {
        const row = new RecipeModel({ recipeId: output.id });
        row.recipeItems = [
            { goods: input, type: RecipeIoType.ItemInput, goodsPtr: 0, slot: 0, amount: 1, probability: 1 },
            { goods: output, type: RecipeIoType.ItemOutput, goodsPtr: 0, slot: 0, amount: 1, probability: 1 },
        ];
        return row;
    });
    const project = new PageModel();
    const group = new RecipeGroupModel({ collapsed: true });
    group.elements = [smelt, press];
    project.rootGroup.elements = [group, assemble];

    expect(autoOrderRecipes(project, project.rootGroup)).toBe(true);
    expect(project.rootGroup.elements).toEqual([assemble, group]);
    expect(group.elements).toEqual([smelt, press]);
    expect(group.collapsed).toBe(true);

    expect(autoOrderRecipes(project, group)).toBe(true);
    expect(group.elements).toEqual([press, smelt]);
    expect(project.rootGroup.elements).toEqual([assemble, group]);
});
