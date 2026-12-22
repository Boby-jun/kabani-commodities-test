/* Firebase settings for the supply & demand admin.
   Fill these in from: Firebase console > Project settings > General > Your apps > Web app.
   They are public identifiers, not passwords: the Firestore rules (firestore.rules) are what
   keep everyone except the owner from changing anything. Leave projectId empty and the site
   simply shows the listings in market.json. */
window.KABANI_FIREBASE = {
  apiKey: "demo",
  authDomain: "kabani-commodities.firebaseapp.com",
  projectId: "kabani-test-demo",
  appId: "demo",
  ownerEmail: "rb@kabaniconsulting.com",
  notifyUrl: "",  // optional: a Formspree / Web3Forms address; when set, every new request is also emailed to you
  newsletterUrl: "demo"   // the weekly-email web app (see newsletter/README.md); the tick box on the request form shows only when set
};
