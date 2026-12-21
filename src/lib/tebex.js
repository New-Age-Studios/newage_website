export const TEBEX_TOKEN = "uozl-bd880a83b5eacbcd68df95195576e75b5222e8b3";
export const TEBEX_BASE_URL = `https://headless.tebex.io/api/accounts/${TEBEX_TOKEN}`;

export function parseLocalizedDescription(html, lang = "en") {
  if (!html) return "";

  const safeLang = (lang || "en").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`\\[${safeLang}\\](.*?)\\[\\/${safeLang}\\]`, "is");
  const match = html.match(regex);

  if (match && match[1]) {
    return match[1].trim();
  }

  if (lang.toLowerCase() !== "en") {
    const enRegex = new RegExp(`\\[en\\](.*?)\\[\\/en\\]`, "is");
    const enMatch = html.match(enRegex);
    if (enMatch && enMatch[1]) {
      return enMatch[1].trim();
    }
  }

  return html;
}

export async function getPackages() {
  const isBrowser = typeof window !== "undefined";
  const res = await fetch(
    `${TEBEX_BASE_URL}/packages`,
    isBrowser ? { cache: "no-store" } : {}
  );
  if (!res.ok) throw new Error("Failed to fetch packages from Tebex");
  const json = await res.json();
  return json.data || [];
}

export async function getPackage(id) {
  const packages = await getPackages();
  return packages.find((pkg) => pkg.id.toString() === id.toString()) || null;
}

export async function createBasket(
  completeUrl = "https://www.newageoficial.com/en/success/",
  cancelUrl = "https://www.newageoficial.com/en/scripts/"
) {
  const res = await fetch(`${TEBEX_BASE_URL}/baskets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      complete_url: completeUrl,
      cancel_url: cancelUrl,
      complete_auto_redirect: true,
    }),
  });
  if (!res.ok) throw new Error("Failed to create Tebex basket");
  const json = await res.json();
  return json.data;
}

export async function addPackageToBasket(
  basketIdent,
  packageId,
  quantity = 1,
  type = "single"
) {
  const res = await fetch(
    `https://headless.tebex.io/api/baskets/${basketIdent}/packages`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package_id: parseInt(packageId, 10),
        quantity,
        type,
      }),
    }
  );
  if (!res.ok) throw new Error("Failed to add package to basket");
  const json = await res.json();
  return json.data;
}

export async function getCheckoutUrl(basketIdent) {
  const res = await fetch(
    `https://headless.tebex.io/api/baskets/${basketIdent}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Failed to fetch basket info");
  const json = await res.json();
  return json.data?.links?.checkout || null;
}
