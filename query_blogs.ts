import { db } from './src/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

async function main() {
  const snap = await getDocs(collection(db, 'blogs'));
  console.log(snap.docs.map(d => ({id: d.id, ...d.data()})));
  process.exit(0);
}
main();
