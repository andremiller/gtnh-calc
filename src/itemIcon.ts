import { Repository, Goods, Item, Fluid, OreDict, RecipeObject } from "./repository.js";
import { NeiSelect, ShowNei, ShowNeiContext, ShowNeiMode } from "./nei.js";
import { ShowTooltip, HideTooltip, IsHovered } from "./tooltip.js";

// Global cycling state
let globalIndex = 0;
let oredictElements: IconBox[] = [];

// Global actions map
export const actions: { [key: string]: string } = {
    "item_icon_click": "Left click: Recipes that produce this\nRight click: Recipes that use this\nMiddle click: Add as product",
    "select": "Click to select",
    "toggle_link_ignore": "Click to toggle link ignore",
    "crafter_click": "Click to select another crafter"
};

// Start global cycle once
window.setInterval(() => {
    globalIndex++;
    for (const element of oredictElements) {
        element.UpdateIconId();
    }
}, 500);

let highlightStyle: HTMLStyleElement = document.getElementById('item-icon-highlight-style') as HTMLStyleElement;

export class IconBox extends HTMLElement
{
    public obj:RecipeObject | null = null;

    constructor()
    {
        super();
        
        this.addEventListener("mouseenter", () => {
            const obj = this.GetDisplayObject();
            if (obj) {
                this.ShowGoodsTooltip(obj);
                
                this.UpdateHighlightStyle();
            }
        });
        
        this.addEventListener("mouseleave", () => {
            highlightStyle.textContent = '';
        });
        
        this.addEventListener('contextmenu', this.RightClick);
        this.addEventListener('click', this.LeftClick);
        this.UpdateIconId();
    }

    private ShowGoodsTooltip(goods: Goods) {
        const actionType = this.getAttribute('data-action');
        const label = this.getAttribute('data-amount');
        const amountText = label && /^-?(?:<)?[0-9]/.test(label) ? label : null;
        const rawAmountAttr = this.getAttribute('data-raw-amount');
        let amount: number | null = null;
        if (rawAmountAttr !== null) {
            const parsed = Number(rawAmountAttr);
            if (Number.isFinite(parsed)) {
                amount = parsed;
            }
        } else if (amountText !== null) {
            const parsed = Number(amountText);
            if (Number.isFinite(parsed)) {
                amount = parsed;
            }
        }
        ShowTooltip(this, {
            goods,
            amountText,
            amount,
            action: (actionType ? actions[actionType] : undefined) ?? "Left click: Recipes that produce this\nRight click: Recipes that use this"
        });
    }

    private StartOredictCycle(oredict: OreDict) {
        if (!oredict || oredict.items.length === 0) return;
        
        this.UpdateIconId();
        
        // Add to global cycle if not already there
        if (!oredictElements.includes(this)) {
            oredictElements.push(this);
        }
    }

    private StopOredictCycle() {
        const index = oredictElements.indexOf(this);
        if (index > -1) {
            oredictElements.splice(index, 1);
        }
    }

    private UpdateHighlightStyle() {
        const currentIconId = this.obj?.id;
        if (currentIconId && !this.classList.contains('item-icon-grid')) {
            highlightStyle.textContent = `
                item-icon[data-id="${currentIconId}"] {
                    box-shadow: 0 0 0 2px #4CAF50;
                    background-color: #4CAF5020;
                }
            `;
        }
    }

    UpdateIconId() {
        const obj = this.GetDisplayObject();
        if (obj) {
            const iconId = obj.iconId;
            const ix = iconId % 256;
            const iy = Math.floor(iconId / 256);
            this.style.setProperty('--pos-x', `${ix * -32}px`);
            this.style.setProperty('--pos-y', `${iy * -32}px`);
            
            // Update tooltip if this element is currently being hovered
            if (IsHovered(this)) {
                this.ShowGoodsTooltip(obj);
                this.UpdateHighlightStyle();
            }
        }
    }

    static get observedAttributes() {
        return ['data-id', 'data-amount', 'data-raw-amount', 'data-action'];
    }

    attributeChangedCallback(name: string, oldValue: string, newValue: string) {
        if (name !== 'data-id') {
            if (IsHovered(this)) this.UpdateIconId();
            return;
        }
        if (name === 'data-id') {
            this.StopOredictCycle();
            this.obj = Repository.current.GetById<RecipeObject>(newValue);
            if (this.obj instanceof OreDict) {
                this.StartOredictCycle(this.obj);
            } else {
                this.UpdateIconId();
            }
        }
    }

    GetDisplayObject():Goods | null
    {
        if (this.obj instanceof Goods) {
            return this.obj;
        }

        if (this.obj instanceof OreDict) {
            return this.obj.items[globalIndex % this.obj.items.length];
        }

        return null;
    }

    disconnectedCallback()
    {
        this.StopOredictCycle();
        HideTooltip(this);
        if (IsHovered(this)) {
            highlightStyle.textContent = '';
        }
    }

    private CustomAction():string | null
    {
        return this.getAttribute('data-action');
    }

    RightClick(event:any)
    {
        if (this.CustomAction())
            return;
        if (event.ctrlKey || event.metaKey)
            return;
        event.preventDefault();
        ShowNei(this.obj, ShowNeiMode.Consumption, null);
    }

    LeftClick()
    {
        let action = this.CustomAction();
        if (action === "select")
            NeiSelect(this.GetDisplayObject() as Goods);
        if (action)
            return;
        ShowNei(this.obj, ShowNeiMode.Production, null);
    }
}

customElements.define("item-icon", IconBox);
console.log("Registered custom element: item-icon");