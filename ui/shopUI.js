import { SHOP_ITEMS, buy, canBuy } from "../src/shop.js";

function formatCredits(inventory) {
  return "CREDITS " + Math.max(0, Number(inventory?.credits) || 0);
}

export function openShop(inventory, options = {}) {
  if (!inventory) return false;
  const panel = document.querySelector("#shopPanel");
  const list = panel?.querySelector(".shop-items");
  const credits = panel?.querySelector("#shopCredits") || document.querySelector("#shopCredits");
  if (!panel || !list) return false;

  list.replaceChildren();
  for (const item of SHOP_ITEMS) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.buy = item.id;
    button.disabled = !canBuy(inventory, item.id);
    const title = document.createElement("b");
    title.textContent = item.name;
    const detail = document.createElement("small");
    detail.textContent = item.description + " · " + item.price + " CR";
    button.append(title, detail);
    button.addEventListener("click", () => {
      const success = buy(inventory, item.id, options.player || null);
      if (credits) credits.textContent = formatCredits(inventory);
      button.disabled = !canBuy(inventory, item.id);
      options.onPurchase?.(success, item);
    });
    list.append(button);
  }
  if (credits) credits.textContent = formatCredits(inventory);
  panel.hidden = false;
  return true;
}

export function closeShop() {
  const panel = document.querySelector("#shopPanel");
  if (panel) panel.hidden = true;
}
