// Development environment configuration.
// Replace the placeholder values below with the config object Firebase
// gives you when you register a Web App in your Firebase project settings
// (Project settings -> General -> Your apps -> SDK setup and configuration).
//
// NOTE: Firebase *web* config values (apiKey included) are not secret —
// they only identify your project to Firebase. Access control is enforced
// by your Firestore Security Rules (see firestore.rules), not by hiding
// this object. It is safe to commit this file once filled in.
export const environment = {
  production: false,
  firebase: {
    apiKey: 'AIzaSyCOpPf5BnblhbSZIjubclck1PN067nkXDg',
    authDomain: 'occasio-booking.firebaseapp.com',
    projectId: 'occasio-booking',
    storageBucket: 'occasio-booking.firebasestorage.app',
    messagingSenderId: '760005877744',
    appId: '1:760005877744:web:78f471bd48ba0ccdbe0735',
  },
};
