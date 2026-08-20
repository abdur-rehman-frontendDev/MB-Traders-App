// Point this at your deployed backend.
//
// After deploying with `vercel --prod`, replace this with your real URL,
// e.g. 'https://mb-traders-backend-mongo.vercel.app/api'
export const API_BASE_URL = 'https://mb-traders-backend.vercel.app/api';

// ---- For local testing against your backend running on your own PC ----
// 1. Run the backend locally: cd mb-traders-backend-mongo && npm run dev
// 2. Find your PC's LAN IP (run `ipconfig` on Windows, look for IPv4 Address)
// 3. Comment out the API_BASE_URL above and uncomment the line below,
//    replacing the IP with your own (same one Expo needed for the app itself):
//
// export const API_BASE_URL = 'http://192.168.1.15:4000/api';
