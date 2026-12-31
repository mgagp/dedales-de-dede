import { expect, test, type Page } from "@playwright/test";

/** Coordonnées du plan vers les pixels de l'écran. */
const toScreen = (page: Page, x: number, y: number) =>
  page.locator(".stage > svg").evaluate((svg: SVGSVGElement, [px, py]) => {
    const p = new DOMPoint(px, -py!).matrixTransform(svg.getScreenCTM()!);
    return { x: p.x, y: p.y };
  }, [x, y]);

async function drag(page: Page, from: [number, number], to: [number, number]) {
  const [a, b] = [await toScreen(page, ...from), await toScreen(page, ...to)];
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
}
const press = async (page: Page, name: string, times: number) => {
  for (let i = 0; i < times; i++) await page.getByRole("button", { name }).click();
};
const next = (page: Page) => page.getByRole("button", { name: "Continuer" }).click();
const title = (page: Page, name: string) => expect(page.getByRole("heading", { name, exact: true })).toBeVisible();

// En mode calme, les étapes s'ouvrent sans glissement : le test reste déterministe.
test.use({ contextOptions: { reducedMotion: "reduce" } });

test("R-01 à R-06 : le parcours complet, de l'accueil au mot « déterminant »", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  await page.goto("./");
  await page.getByRole("button", { name: "Entrer dans le portail" }).click();

  await title(page, "La machine");
  await expect(page.getByText("1 de large, 1 de haut")).toBeVisible();
  await drag(page, [1, 0], [3, 1]);
  await expect(page.locator(".tasks .done")).toHaveCount(1);
  await drag(page, [0, 1], [0, 2]);
  await expect(page.getByText("Tu viens de piloter une matrice")).toBeVisible();
  await expect(page.getByText("Aire : 6 carreaux")).toBeVisible();
  await next(page);

  await title(page, "Un quart de tour");
  // Lâché avant la fin : Dédé se pose sur le quart de tour le plus proche.
  await drag(page, [3, 0], [0.4, 3]);
  await expect(page.getByTestId("aire")).toHaveText("6");
  await expect(page.getByText("Les quatre nombres ont changé")).toBeVisible();
  await next(page);

  await title(page, "L'aire");
  await expect(page.getByRole("button", { name: "Turquoise vers la droite" })).toHaveAttribute("aria-disabled", "true");
  await drag(page, [3, 0], [2, 1]);
  await expect(page.getByText("Aire 4. Plus grand !")).toBeVisible();
  await drag(page, [0, 2], [0, 3]);
  await expect(page.getByTestId("aire")).toHaveText("6");
  await next(page);

  await title(page, "L'aire, penchée");
  await drag(page, [0, 2], [1, 2]);
  await expect(page.getByText("Tu as changé la matrice")).toBeVisible();
  await next(page);

  await title(page, "Zéro");
  await drag(page, [-2, 2], [-2, -1]);
  await expect(page.getByTestId("aire")).toHaveText("0");
  await expect(page.locator(".twin")).toHaveCount(2);
  await page.getByRole("slider").fill("0");
  await expect(page.getByTestId("aire")).toHaveText("1");
  await next(page);

  await title(page, "L'envers");
  await press(page, "Turquoise vers le bas", 2);
  await expect(page.getByTestId("aire")).toHaveText("−2");
  await next(page);

  await title(page, "Le carreau disparu");
  await drag(page, [3, 0], [3, 1]);
  await expect(page.getByTestId("reelle")).toHaveText("6");
  await drag(page, [0, 2], [1, 2]);
  await expect(page.getByTestId("reelle")).toHaveText("5");
  await next(page);

  await title(page, "La formule");
  await expect(page.locator(".guide")).toHaveCount(1);
  await drag(page, [1.4, 2.7], [0.4, 0.7]);
  await expect(page.locator(".tasks .done")).toHaveCount(1);
  await page.getByRole("button", { name: /Triangle turquoise/ }).press("Enter");
  await expect(page.locator(".guide")).toHaveCount(0);
  await expect(page.getByText("Tu as retrouvé le carreau disparu")).toBeVisible();
  await expect(page.getByTestId("jaune")).toHaveText("5");
  await expect(page.getByTestId("resultat")).toHaveText("5");
  await next(page);

  await title(page, "À toi de calculer");
  await press(page, "Corail vers la droite", 1);
  await press(page, "Turquoise vers le haut", 1);
  await press(page, "Turquoise vers la droite", 1);
  await expect(page.getByTestId("resultat")).toHaveText("10");
  await next(page);

  await expect(page.getByRole("heading", { name: "le déterminant" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("R-01 : une flèche se déplace au clavier", async ({ page }) => {
  await page.goto("./?etape=1");
  const arrow = page.getByRole("application", { name: /Flèche corail/ });
  await arrow.focus();
  for (let i = 0; i < 5; i++) await arrow.press("ArrowRight");
  await expect(page.getByTestId("aire")).toHaveText("4");   // bornée à 4
  await page.goto("./?etape=2");
  await arrow.focus();
  await arrow.press("ArrowUp");
  await expect(page.getByText("Les quatre nombres ont changé")).toBeVisible();
});

test("D-4 : rien ne déborde, et « Continuer » se voit sans défiler", async ({ page }) => {
  for (const step of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    await page.goto(`./?etape=${step}`);
    // Comparer à la taille demandée : un navigateur mobile élargit `innerWidth` quand la page déborde.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  // Les deux scènes dont l'explication est la plus longue.
  await page.goto("./?etape=1");
  await drag(page, [1, 0], [3, 0]);
  await drag(page, [0, 1], [0, 2]);
  await expect(page.getByRole("button", { name: "Continuer" })).toBeInViewport({ ratio: 1 });
  await page.goto("./?etape=5");
  await drag(page, [-2, 2], [-2, -1]);
  await expect(page.getByRole("button", { name: "Continuer" })).toBeInViewport({ ratio: 1 });
});

test("R-08 : le bouton Animations change le mode, et le choix est retenu", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Animations : non" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Animations : oui" })).toBeVisible();
  await page.getByRole("button", { name: "Entrer dans le portail" }).click();
  await page.getByRole("button", { name: "Passer" }).click();
  // Clics immédiats, pendant le glissement d'arrivée : aucun ne doit se perdre.
  await press(page, "Vers la gauche", 1);
  await expect(page.locator(".bit")).toHaveCount(34);
});

test("R-12 : on revient à l'accueil par le bouton et par le navigateur", async ({ page }) => {
  const start = page.getByRole("button", { name: "Entrer dans le portail" });
  await page.goto("./");
  await start.click();
  await page.getByRole("button", { name: "Accueil" }).click();
  await expect(start).toBeVisible();
  await start.click();
  await page.getByRole("button", { name: "Passer" }).click();
  await page.goBack();
  await expect(start).toBeVisible();
  await page.goForward();
  await title(page, "Un quart de tour");
  // Ouverture directe d'une étape : aucun historique à remonter.
  await page.goto("./?etape=3");
  await page.getByRole("button", { name: "Accueil" }).click();
  await expect(start).toBeVisible();
});

test("R-08 : aucune animation ne tourne sans fin", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  const longest = () => page.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => Number(a.effect!.getComputedTiming().endTime))));
  await page.goto("./");
  expect(await longest()).toBeGreaterThan(0);
  expect(await longest()).toBeLessThanOrEqual(5000);
  await page.goto("./?etape=1");
  expect(await longest()).toBeLessThanOrEqual(5000);
  await page.getByRole("button", { name: "Arrêter les animations" }).click();
  expect(await longest()).toBe(0);
  await page.close();
});

test("R-13 : chaque scène a son complément dépliable", async ({ page }) => {
  for (const step of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    await page.goto(`./?etape=${step}`);
    await expect(page.locator("details p").first()).toBeHidden();
    await page.locator("summary").click();
    await expect(page.locator("details p").first()).toBeVisible();
  }
});

test("R-14 : viser un nombre montre le sens du mouvement sur la flèche", async ({ page, isMobile }) => {
  await page.goto("./?etape=1");
  const up = page.getByRole("button", { name: "Turquoise vers le haut" });
  await expect(page.locator(".cue")).toHaveCount(0);
  if (isMobile) await up.tap();
  else await up.hover();
  await expect(page.locator(".cue")).toHaveCount(1);
  await page.screenshot({ path: `test-results/reperes-${isMobile ? "telephone" : "ordinateur"}.png` });
});

test("R-16 : un triangle lâché loin de sa case revient, un simple toucher le range", async ({ page }) => {
  await page.goto("./?etape=8");
  await drag(page, [1.4, 2.7], [3.5, 2.7]);
  await expect(page.locator(".loose")).toHaveCount(2);
  await drag(page, [1.4, 2.7], [1.4, 2.7]);
  await expect(page.locator(".loose")).toHaveCount(1);
});
