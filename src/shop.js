const ITEMS = [
  { id: "medkit", name: "응급 키트", price: 45, category: "SUPPLY", description: "체력을 회복하는 응급 처치 키트입니다.", maxStack: 5 },
  { id: "battery", name: "배터리 팩", price: 30, category: "SUPPLY", description: "손전등 배터리를 보충합니다.", maxStack: 5 },
  { id: "ammo", name: "탄약 보급", price: 55, category: "AMMO", description: "예비 탄약 60발을 보급합니다.", maxStack: 5 },
  { id: "detector", name: "소음 감지기", price: 110, category: "UTILITY", description: "주변 위협 탐지용 장비입니다.", maxStack: 1 },
  { id: "backpack", name: "탐색 가방", price: 150, category: "UPGRADE", description: "탐색 장비 보관 공간을 확장합니다.", maxStack: 1 },
  { id: "skin_amber", name: "앰버 생존복", price: 220, category: "COSMETIC", description: "생존자 전용 외형 아이템입니다.", maxStack: 1 }
];

export const SHOP_ITEMS = Object.freeze(ITEMS.map(item => Object.freeze({ ...item })));

export function getShopItem(id) {
  return SHOP_ITEMS.find(item => item.id === id) || null;
}

export function canBuy(inventory, id) {
  const item = getShopItem(id);
  if (!item || !inventory || !Number.isFinite(Number(inventory.credits))) return false;
  if (inventory.credits < item.price) return false;
  const current = inventory.items?.get?.(id) || 0;
  if (item.maxStack === 1 && current > 0) return false;
  if (current >= item.maxStack) return false;
  if (typeof inventory.add !== "function") return false;
  if (!inventory.items?.has?.(id) && Number(inventory.items?.size || 0) >= Number(inventory.capacity || 8)) return false;
  return true;
}

export function buy(inventory, id, player = null) {
  const item = getShopItem(id);
  if (!item || !canBuy(inventory, id)) return false;
  if (!inventory.add(id, 1)) return false;

  inventory.credits -= item.price;
  if (id === "backpack") inventory.capacity = Math.max(8, Number(inventory.capacity) || 8) + 4;
  if (id === "ammo" && player) player.reserve = Math.min(300, (player.reserve || 0) + 60);
  if (id === "medkit" && player) player.hp = Math.min(100, (player.hp || 0) + 45);
  if (id === "battery" && player) player.battery = Math.min(100, (player.battery || 0) + 50);
  return true;
}
