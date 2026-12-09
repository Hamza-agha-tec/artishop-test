const { expect } = require("chai");
const sinon = require("sinon");
const { passerCommande } = require("../../src/commande");

// Activité 4, étape 3 : deux tests de passerCommande avec un stub Sinon.
// Le vrai service de paiement attend 300 ms et renvoie un id qui change à chaque
// appel : lent et non déterministe. On le remplace par une doublure contrôlée.
// Signature : passerCommande(lignes, { ville, codes }, paiement)

describe("Commande – paiement simulé (stub)", () => {
  let lignes;
  let options;

  beforeEach(() => {
    lignes = [{ price: 250, quantity: 2 }]; // 2 tajines = 500 MAD
    options = { ville: "Rabat", codes: ["RAMADAN20"] }; // total attendu : 435 MAD
  });

  afterEach(() => {
    sinon.restore();
  });

  it("TC08 – paiement accepté : statut PAYEE et débit du bon montant", async () => {
    // Arrange : la doublure répond toujours « accepté »
    const paiement = { debiter: sinon.stub().resolves({ ok: true, id: "TX-TEST" }) };

    // Act
    const commande = await passerCommande(lignes, options, paiement);

    // Assert : le résultat…
    expect(commande.statut).to.equal("PAYEE");
    expect(commande.total).to.equal(435);
    expect(commande.transaction).to.equal("TX-TEST");

    // …et l'interaction avec la doublure
    expect(paiement.debiter.calledOnce).to.be.true;
    expect(paiement.debiter.calledWith(435)).to.be.true;
  });

  it("TC09 – paiement refusé : statut REFUSEE et aucune transaction", async () => {
    const paiement = { debiter: sinon.stub().resolves({ ok: false }) };

    const commande = await passerCommande(lignes, options, paiement);

    expect(commande.statut).to.equal("REFUSEE");
    expect(commande.total).to.equal(435);
    expect(commande.transaction).to.be.undefined;
    expect(paiement.debiter.calledOnceWith(435)).to.be.true;
  });
});
