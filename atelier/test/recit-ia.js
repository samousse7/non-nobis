// des joueurs automatiques, un par récit
export const IA = {
  christ: {
    choix(R, e, L, ok) { const x = R.x, P = { lettre: 1, soure: 2, salamanque: 0, vasco: 0, enquete: 0, montesa: 2, bulle: 2, appel: 0, gil: 1, leiria: 0, adahu: 0, lagos: 1, spirituel: 0, sagres: 2 }; return ok.includes(P[e.ev]) ? P[e.ev] : null; },
    agir(R, A, style) {
      const x = R.x, D = () => R.eq.map(i => R.freres[i]).filter(f => f.vif && !(f.pris > R.i) && !(f.blesse > R.i)).sort((a, b) => b.D - a.D); let g = 0;
      while ((R.ordres > 0 || x.voy) && g++ < 60) {
        if (x.voy) { const cap = x.voy.n === 2 && !x.passe, lim = x.passe ? 5 : 3; if (style === "hasard" ? Math.random() < .4 && x.voy.n < lim : cap ? x.carte > 55 && x.peur < 45 : x.voy.n < (x.passe ? 5 : 2)) A.suivre(R, cap && (style !== "hasard" || Math.random() < .5) ? 1 : 0); else A.rentrer(R); if (R.file.length) return 1.5; continue; }
        const d = D()[0]; if (style === "hasard") { const K = Object.keys(x.m), L = R.i > 12 ? [() => d && A.armer(R, d.id), () => A.pilotes(R), () => A.dessiner(R), () => A.planter(R), () => A.rentes(R)] : [() => A.garder(R, K[Math.floor(Math.random() * 7)]), () => d && A.roi(R, d.id), () => d && A.avignon(R, d.id), () => A.loger(R), () => A.rentes(R)]; L[Math.floor(Math.random() * L.length)](); continue; }
        if (R.i > 12) { const q = d && x.or >= 15 && (x.essais % 2 === 0 || x.peur < 50) ? A.armer(R, d.id) : x.peur > 45 && x.or >= 6 ? A.pilotes(R) : x.carte < 70 && x.or >= 10 ? A.dessiner(R) : A.rentes(R); if (q?.non) A.rentes(R); continue; }
        if (x.men && !x.m[x.men.k].g) { A.garder(R, x.men.k); continue; } if (R.i > 6) { A.exercer(R).non && A.rentes(R); continue; } if (x.or >= 20 && d && x.roi >= 40) A.avignon(R, d.id); else if (x.roi < 40 && d) A.roi(R, d.id); else A.rentes(R);
      }
    }, mesures: R => ({ avi: R.x.avi, roi: R.x.roi, freres: R.x.freres, or: R.x.or, maisons: Object.values(R.x.m).filter(m => m.t).length, passe: R.x.passe, moi: R.x.moi ? 1 : 0, essais: R.x.essais, noyes: R.x.noyes, mem: R.x.mem, peur: R.x.peur, carte: R.x.carte, salado: R.x.salado, tanger: R.x.tanger }),
  },
  cathares: {
    agir(R, A, style) {
      const x = R.x, K = Object.keys(x.m); let g = 0; while (R.ordres > 0 && g++ < 9) { if (style === "hasard") { const L = [() => A.ouvrir(R), () => A.quete(R), () => A.service(R), () => { const k = K[Math.floor(Math.random() * 7)], f = R.eq.find(i => R.freres[i].vif); return A.passer(R, k, "catalogne", f); }]; L[Math.floor(Math.random() * L.length)](); continue; }
        const D = R.eq.map(i => R.freres[i]).filter(f => f.vif && !(f.pris > R.i) && !(f.blesse > R.i)).sort((a, b) => Math.max(b.G, b.D) - Math.max(a.G, a.D)), plein = K.slice().sort((a, b) => x.m[b].n * 2 + x.m[b].s - x.m[a].n * 2 - x.m[a].s)[0];
        if (x.rome < 28 && x.or >= 15 && D[0]) A.legat(R, D[0].id); else if (x.chemin > 8 && R.ordres > 0 && !A.ouvrir(R).non) continue; else if (x.m[plein].n >= 9 && D[0] && x.or >= 34 && x.m[plein].n > 15) A.passer(R, plein, "lombardie", D[0].id); else if (x.m[plein].n >= 6 && D[0] && x.or >= 12) A.passer(R, plein, "catalogne", D[0].id); else if (x.or < 40) A.quete(R); else if (x.livres < 3) A.livre(R); else A.service(R); }
    }, mesures: R => ({ passes: R.x.passes, perdus: R.x.perdus, or: R.x.or }),
  },
  flotte: {
    choix(R, e, L, ok) { return e.ev === "controle" && L[1] && !L[1].off && R.x.or > 70 ? 1 : null; },
    agir(R, A, style) {
      const x = R.x; if (x.phase === "port") { let g = 0; while (R.ordres > 0 && g++ < 20) { const r = style === "hasard" ? null : x.char.length ? A.charger(R, x.char[0]) : x.vivres < 24 && x.or >= 24 ? A.vivres(R) : x.or >= 28 ? A.nefs(R) : A.silence(R); if (!r) { [() => A.silence(R), () => A.attendre(R), () => A.vivres(R), () => A.nefs(R), () => x.char.length && A.charger(R, x.char[0])][Math.floor(Math.random() * 5)](); } } return; }
      const V = [[0, "bon"], [2, "force"], [6, "bon"], [8, "bon"], [10, "bon"], [17, "force"], [21, "bon"], [26, "force"]], P = { paris: 0, etampes: 2, orleans: 6, blois: 8, tours: 10, chatell: 17, poitiers: 21, niort: 26 }; if (style === "hasard") { for (let i = 0; i < 40; i++) { const k = Math.floor(Math.random() * 28); const r = A.partir(R, k, ["pas", "bon", "force"][Math.floor(Math.random() * 3)]); if (!r.non) return 1; } A.repos(R); return 1; }
      if (x.fatigue > 60 && x.or >= 30) A.relais(R); if (x.fatigue > 78) A.repos(R); const tard = 216 - x.t < 110 && x.pos !== "niort"; if (A.partir(R, P[x.pos], tard ? "force" : "bon").non) A.repos(R); return 1;
    }, mesures: R => ({ heures: R.x.t, alerte: R.x.alerte, bord: R.x.bord.length, hommes: R.x.h, nefs: R.x.nefs, quai: R.x.quai || 0, combats: Object.keys(R.vus).length }),
  },
  couchant: {
    agir(R, A, style) {
      const x = R.x; if (x.phase === "hiver") { let g = 0; while (R.ordres > 0 && g++ < 9) style === "hasard" ? [A.batir, A.chasse, A.visite, A.soin][Math.floor(Math.random() * 4)](R) : x.vivres < 8 ? A.chasse(R) : x.lien < 50 ? A.visite(R) : x.abri < 60 ? A.batir(R) : A.soin(R); return; }
      const T = { orcades: [0, 1], feroe: [2], islande: [3], groenland: [5], helluland: [6], markland: [7], maisons: [8] }[x.pos], S = { "Soir": 0 }; let g = 0; while (R.ordres > 0 && g++ < 6) { if (style === "hasard") { [A.troquer, A.reparer, A.ecouter, A.fete][Math.floor(Math.random() * 4)](R); continue; } if (x.moral < 45) A.fete(R); else if (x.vivres < 11 && !A.troquer(R).non) continue; else if (x.coque < 60) A.reparer(R); else A.ecouter(R); }
      if (style === "hasard") { if (Math.random() < .7) { A.voguer(R, T[Math.floor(Math.random() * T.length)]); return 1; } return; }
      if ((x.ciel.v === "tempete" || x.ciel.v === "brume") && Math.random() < .7 && x.vivres > 5) return; A.voguer(R, T[0]); return 1;
    }, mesures: R => ({ semaine: R.x.sem, nefs: R.x.nefs, hommes: R.x.h, depart: R.x.h0, vivres: R.x.vivres, moral: R.x.moral }),
  },
  ile: {
    choix(R, e, L, ok) { return e.ev === "sceller" && L[1] && L.length > 2 ? (R.x.chambre >= 100 ? 1 : 0) : null; },
    agir(R, A, style) { const x = R.x; if (x.phase === "siecles") return; for (const k in x.t) x.t[k] = 0; const N = Math.max(3, Math.min(8, Math.round(x.h / 8) + 1)), K = Object.keys(x.t); if (style === "hasard") { for (let i = 0; i < N; i++) x.t[K[Math.floor(Math.random() * 7)]]++; return; }
      let n = N; const m = (k, v) => { v = Math.min(n, v); x.t[k] += v; n -= v; }; m("vivres", x.vivres < 2.5 ? 2 : 1); if (Math.floor(x.prof / 10) >= Math.floor(x.plats)) m("etayer", 1); if (x.s > 5 && x.chambre < 100) m("chambre", 2); if (x.s > 2 && x.drain < 100) m("drain", 1); if (x.s > 7 && x.leurre < 100) m("leurre", 1); if (x.prof < 110) m("creuser", 3); m("guet", 1); m("drain", n); }, mesures: R => ({ prof: Math.round(R.x.prof), plats: R.x.plats, drain: R.x.drain, chambre: R.x.chambre, morts: R.x.morts, trouve: R.x.trouve || 2100 }),
  },
  razes: {
    choix(R, e, L, ok) { return e.ev === "arrive" ? 0 : null; },
    agir(R, A, style) { const x = R.x, T = Object.keys(x.tout).filter(t => !x.dit[t] && x.perdu !== t), S = ["alet", "arques", "coustaussa", "blanchefort", "rennes", "bains", "campagne", "bezu"], hz = L => L[Math.floor(Math.random() * L.length)]; if (style === "hasard") { [() => T.length && A.parler(R, hz(T)), () => A.fouiller(R, hz(S)), () => A.discret(R)][Math.floor(Math.random() * 3)](); return 1; }
      const P = R.poss || null; if (x.soupcon > 80) { A.discret(R); return 1; } const r = Object.keys(x.dit).length > 3 ? A.reflechir(R).P : S; const N = Object.fromEntries(S.map(s => [s, s])); if (R.file.length) return 1; if (r.length <= 1 || !T.length) { A.fouiller(R, N[r[0]] || hz(S)); return 1; } A.parler(R, hz(T)); return 1; }, mesures: R => ({ jours: R.x.j, trouve: R.x.trouve, soupcon: R.x.soupcon }),
  },
};
