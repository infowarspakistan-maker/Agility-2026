import fs from 'fs';

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// Find the useEffect for initial data load
const useEffectRegex = /onSnapshot\(collection\(db, 'blogs'\),/;
content = content.replace(
  useEffectRegex,
  `onSnapshot(collection(db, 'universities'), (snapshot) => {
        setUniversities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });\n\n      onSnapshot(collection(db, 'blogs'),`
);

fs.writeFileSync('src/pages/Admin.tsx', content);
