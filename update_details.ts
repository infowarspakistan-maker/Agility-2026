import fs from 'fs';

let content = fs.readFileSync('src/pages/PackageDetails.tsx', 'utf8');

// add university and programs state
if (!content.includes('const [university, setUniversity]')) {
  content = content.replace(
    "const [pkg, setPkg] = useState<TravelPackage | null>(null);",
    "const [pkg, setPkg] = useState<TravelPackage | null>(null);\n  const [university, setUniversity] = useState<any | null>(null);\n  const [programs, setPrograms] = useState<any[]>([]);"
  );
}

// update load function
const oldLoad = `    async function load() {
      if (!id) return;
      const docRef = doc(db, 'packages', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setPkg({ id: docSnap.id, ...docSnap.data() } as TravelPackage);
      }
      setLoading(false);
    }`;

const newLoad = `    async function load() {
      if (!id) return;
      const docRef = doc(db, 'packages', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const pkgData = { id: docSnap.id, ...docSnap.data() } as TravelPackage;
        setPkg(pkgData);
        
        // Fetch university data if present
        if (pkgData.universityId) {
          const univRef = doc(db, 'universities', pkgData.universityId);
          const univSnap = await getDoc(univRef);
          if (univSnap.exists()) {
            setUniversity({ id: univSnap.id, ...univSnap.data() });
          }
          
          import('firebase/firestore').then(({ collection, query, where, getDocs }) => {
            const q = query(collection(db, 'studyPrograms'), where('universityId', '==', pkgData.universityId));
            getDocs(q).then((snapshot) => {
              const progs: any[] = [];
              snapshot.forEach((doc) => progs.push({ id: doc.id, ...doc.data() }));
              setPrograms(progs);
            });
          });
        }
      }
      setLoading(false);
    }`;

content = content.replace(oldLoad, newLoad);

fs.writeFileSync('src/pages/PackageDetails.tsx', content);
