const { expect } = require("chai");
const { verifierQuantite, calculerTotal } = require("../../src/panier");

// Activité 4 : chaque cas du tableau docs/cas-de-test.md devient un it.
// Partitions d'équivalence + valeurs limites.

describe("Panier – verifierQuantite", () => {
  const STOCK = 12; // tajine de Safi

  it("TC01 – refuse la quantité 0 (limite basse invalide)", () => {
    expect(() => verifierQuantite(0, STOCK)).to.throw(RangeError, "La quantité doit être un entier positif");
  });

  it("TC02 – accepte la quantité 1 (limite basse valide)", () => {
    expect(() => verifierQuantite(1, STOCK)).to.not.throw();
  });

  it("TC03 – accepte la quantité 12 (limite haute valide)", () => {
    expect(() => verifierQuantite(12, STOCK)).to.not.throw();
  });

  it("TC04 – refuse la quantité 13 (limite haute invalide)", () => {
    expect(() => verifierQuantite(13, STOCK)).to.throw(RangeError, "Stock insuffisant");
  });
});

describe("Panier – calculerTotal", () => {
  let tajines;

  beforeEach(() => {
    // Fixture commune : le tajine de Safi à 250 MAD
    tajines = { price: 250, quantity: 2 };
  });

  it("applique RAMADAN20 (−20 %)", () => {
    // Exemple du cours : 500 × 0,8 + 35
    const total = calculerTotal([tajines], { ville: "Rabat", codes: ["RAMADAN20"] });
    expect(total).to.equal(435);
  });

  it("TC05 – facture la livraison sous 1 000 MAD", () => {
    // 2 × 250 = 500 MAD, donc livraison Rabat à 35 MAD
    const total = calculerTotal([tajines], { ville: "Rabat" });
    expect(total).to.equal(535);
  });

  it("TC06 – offre la livraison dès 1 000 MAD", () => {
    // 4 × 250 = 1 000 MAD, exactement le seuil : livraison offerte
    const total = calculerTotal([{ price: 250, quantity: 4 }], { ville: "Rabat" });
    expect(total).to.equal(1000);
  });

  it("TC07 – n'applique RAMADAN20 qu'une seule fois", () => {
    // Règle de la PO : un code saisi deux fois ne donne pas deux remises.
    const total = calculerTotal([tajines], { ville: "Rabat", codes: ["RAMADAN20", "RAMADAN20"] });
    expect(total).to.equal(435);
  });
});
