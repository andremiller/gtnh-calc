import { formatItemStacks, formatFluidCells } from "../utils";
import { PageModel, serializer } from "../page";

describe("formatItemStacks", () => {
    it("formats stacks and remainder for standard 64-stack items", () => {
        expect(formatItemStacks(1900, 64)).toBe("29 stacks + 44");
        expect(formatItemStacks(64, 64)).toBe("1 stack");
        expect(formatItemStacks(65, 64)).toBe("1 stack + 1");
        expect(formatItemStacks(128, 64)).toBe("2 stacks");
    });

    it("supports non-64 stack sizes such as 16", () => {
        expect(formatItemStacks(20, 16)).toBe("1 stack + 4");
        expect(formatItemStacks(32, 16)).toBe("2 stacks");
    });

    it("omits breakdown when below one stack or non-stackable", () => {
        expect(formatItemStacks(44, 64)).toBeNull();
        expect(formatItemStacks(0, 64)).toBeNull();
        expect(formatItemStacks(10, 1)).toBeNull();
        expect(formatItemStacks(10, 0)).toBeNull();
    });

    it("handles fractional amounts and floating-point precision", () => {
        expect(formatItemStacks(100.5, 64)).toBe("1 stack + 36.5");
        expect(formatItemStacks(192.00000000000003, 64)).toBe("3 stacks");
        expect(formatItemStacks(191.99999999999997, 64)).toBe("3 stacks");
    });
});

describe("formatFluidCells", () => {
    it("formats fluid amounts using the selected cell capacity", () => {
        expect(formatFluidCells(1500, "cell")).toBe("1 Cell + 500L");
        expect(formatFluidCells(2000, "cell")).toBe("2 Cells");
        expect(formatFluidCells(8500, "steel")).toBe("1 Large Steel Fluid Cell + 500L");
        expect(formatFluidCells(24000, "steel")).toBe("3 Large Steel Fluid Cells");
        expect(formatFluidCells(320500, "aluminium")).toBe("10 Large Aluminium Fluid Cells + 500L");
        expect(formatFluidCells(32000, "aluminium")).toBe("1 Large Aluminium Fluid Cell");
    });

    it("omits breakdown when below one cell", () => {
        expect(formatFluidCells(500, "cell")).toBeNull();
        expect(formatFluidCells(7999, "steel")).toBeNull();
        expect(formatFluidCells(31999, "aluminium")).toBeNull();
    });

    it("handles floating-point precision near cell boundaries", () => {
        expect(formatFluidCells(64000.00000000001, "aluminium")).toBe("2 Large Aluminium Fluid Cells");
        expect(formatFluidCells(63999.99999999999, "aluminium")).toBe("2 Large Aluminium Fluid Cells");
    });
});

describe("PageModel fluidCell setting", () => {
    it("defaults older pages to cell and round-trips the selected fluid cell", () => {
        const page = new PageModel({ settings: { wholeRecipes: true } });
        expect(page.settings.fluidCell).toBe("cell");
        page.settings.fluidCell = "aluminium";
        const saved = JSON.parse(JSON.stringify(serializer.Serialize(page)));
        const reloaded = new PageModel(saved);
        expect(reloaded.settings.fluidCell).toBe("aluminium");
    });

    it("falls back to cell for invalid saved values", () => {
        const page = new PageModel({ settings: { fluidCell: "unknown" } });
        expect(page.settings.fluidCell).toBe("cell");
    });
});
