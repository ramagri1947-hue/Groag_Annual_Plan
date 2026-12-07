// ===== EDIT THESE TWO =====
const firebaseConfig={apiKey:"AIzaSyB1IBKNNTVD2GlOLxsUICWLeuyxs5JRcmA",authDomain:"groag-annual-plan.firebaseapp.com",projectId:"groag-annual-plan",appId:"1:883466952447:web:a15f39a0453d60961036ca"};
const ADMIN_EMAIL="ramagri1947@gmail.com"; // same email as in firestore.rules
// [product, price per pack Rs, packs per unit entered, unit]
const P=[
["New Product 1 Ltr",800,1,"L"],["Foligro B150-FCL 500ml",550,2,"L"],["Foligro CA 560 1 Ltr",1290,1,"L"],
["Foligro CA560 500ml",700,2,"L"],["Foligro CA 560 5 Ltr",5950,.2,"L"],["Foligro CALPZN 1 Ltr",980,1,"L"],
["Foligro CAMG 1 Ltr",1391,1,"L"],["Foligro CAMG 5 Ltr",5985,.2,"L"],["Foligro Fe-93 500ml",620,2,"L"],
["Foligro K-500 1 Ltr",990,1,"L"],["Foligro K-500 500ml",525,2,"L"],["Foligro K-500 5 Ltr",4600,.2,"L"],
["Foligro MGO 500 1 Ltr",1460,1,"L"],["Foligro MGO500 500ml",800,2,"L"],["Foligro Multifruit 1 Ltr",1290,1,"L"],
["Foligro PKB 1 Ltr",1375,1,"L"],["Foligro PKB-FLC 500ml",720,2,"L"],["Foligro ZN700 FCL 500ml",630,2,"L"],
["Fulvactive 10 Ltr",7200,.1,"L"],["Fulvactive 1 Ltr",800,1,"L"],["Fulvactive 5 Ltr",3750,.2,"L"],
["Humonia KFE 1 Kg",965,1,"kg"],["Kolor Up 1 Ltr",1380,1,"L"],["Kolor Up 500ml",715,2,"L"],["Kolor Up 5 Ltr",6500,.2,"L"],
["N-Ergy 500ml Plane",1200,2,"L"],["N-Ergy Bloom 500ml",700,2,"L"],["N-Ergy Start 500ml",950,2,"L"],
["N-Ergy Tonus 1 Ltr",1130,1,"L"],["N-Ergy Tonus 500ml",600,2,"L"],["N-Ergy Tonus 5 Ltr",5500,.2,"L"],
["N-Ergy Up 1 Ltr",1300,1,"L"],["N-Ergy Up 500ml",700,2,"L"],["Qualical Pro 1 Ltr",845,1,"L"],["Qualical Pro 5 Ltr",3575,.2,"L"],
["Soliflow Acre 1 Ltr",1050,1,"L"],["Soliflow Acre 500ml",575,2,"L"],["Soliflow Acre 5 Ltr",4750,.2,"L"],
["Actiflow Ca 1 Ltr",1190,1,"L"],["Seeflow 1 Ltr",800,1,"L"],
["Fertigonia 00-40-38 10 Kg",3750,1,"packs"],["Fertigonia 10-40-10 10 Kg",3030,1,"packs"],["Soluprod 13-11-18 10 Kg",2990,1,"packs"]];
