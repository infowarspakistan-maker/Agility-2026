import { collection, getDocs } from 'firebase/firestore';
import { db } from './src/lib/firebase';
import fs from 'fs';
import path from 'path';

async function generateData() {
  const packagesSnap = await getDocs(collection(db, 'packages'));
  const packages = packagesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  const univSnap = await getDocs(collection(db, 'universities'));
  const universities = univSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  const blogsSnap = await getDocs(collection(db, 'blogs'));
  const blogs = blogsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  let text = `--- AV LIVE CENTRAL / TRAVEL & VISA SERVICES CHATBOT TRAINING DATA ---\n\n`;

  text += `COMPANY OVERVIEW & SYSTEM PROMPT\n`;
  text += `You are the primary AI assistant for AV Live Central. You help users find information about travel packages, business exhibitions, student visas, and universities.\n`;
  text += `Use the data provided below to answer user queries accurately.\n\n`;

  text += `===================================\n`;
  text += `       PACKAGES & SERVICES\n`;
  text += `===================================\n\n`;
  
  packages.forEach((pkg: any) => {
    text += `Package: ${pkg.name || pkg.title || 'N/A'}\n`;
    if (pkg.type) text += `Type: ${pkg.type}\n`;
    if (pkg.destination) text += `Destination: ${pkg.destination}\n`;
    if (pkg.duration) text += `Duration: ${pkg.duration}\n`;
    if (pkg.price) text += `Price: $${pkg.price}\n`;
    if (pkg.description) text += `Description: ${pkg.description}\n`;
    
    if (pkg.features && Array.isArray(pkg.features) && pkg.features.length > 0) {
      const validFeatures = pkg.features.filter(Boolean);
      if (validFeatures.length > 0) {
        text += `Features:\n- ${validFeatures.join('\n- ')}\n`;
      }
    }
    
    if (pkg.itinerary && Array.isArray(pkg.itinerary) && pkg.itinerary.length > 0) {
      const validItinerary = pkg.itinerary.filter((day: any) => day.title || day.description);
      if (validItinerary.length > 0) {
        text += `Itinerary:\n`;
        validItinerary.forEach((day: any, idx: number) => {
          text += `  Day ${day.day || idx + 1}: ${day.title || 'Details'} - ${day.description || ''}\n`;
        });
      }
    }
    text += `\n-----------------------------------\n\n`;
  });

  text += `===================================\n`;
  text += `       STUDENT VISAS & UNIVERSITIES\n`;
  text += `===================================\n\n`;
  
  universities.forEach((univ: any) => {
    text += `University Name: ${univ.name || 'N/A'}\n`;
    if (univ.location) text += `Location: ${univ.location}\n`;
    if (univ.country) text += `Country: ${univ.country}\n`;
    if (univ.description) text += `Description: ${univ.description}\n`;
    if (univ.ranking) text += `Ranking: ${univ.ranking}\n`;
    if (univ.tuition) text += `Tuition: ${univ.tuition}\n`;
    
    if (univ.programs && Array.isArray(univ.programs) && univ.programs.length > 0) {
      const validPrograms = univ.programs.filter(Boolean);
      if (validPrograms.length > 0) {
        text += `Programs Available:\n- ${validPrograms.join('\n- ')}\n`;
      }
    }
    
    if (univ.requirements) text += `Requirements: ${univ.requirements}\n`;
    if (univ.admissionDeadlines) text += `Deadlines: ${univ.admissionDeadlines}\n`;
    
    text += `\n-----------------------------------\n\n`;
  });

  text += `===================================\n`;
  text += `             ARTICLES & KNOWLEDGE BASE\n`;
  text += `===================================\n\n`;
  
  blogs.forEach((blog: any) => {
    text += `Title: ${blog.title || 'N/A'}\n`;
    if (blog.category) text += `Category: ${blog.category}\n`;
    if (blog.summary) text += `Summary: ${blog.summary}\n`;
    if (blog.content) {
        // Strip out HTML tags roughly for the AI
        let contentStr = typeof blog.content === 'string' ? blog.content : JSON.stringify(blog.content);
        contentStr = contentStr.replace(/<[^>]*>?/gm, ''); 
        text += `Content: ${contentStr.substring(0, 500)}${contentStr.length > 500 ? '...' : ''}\n`;
    }
    text += `\n-----------------------------------\n\n`;
  });

  const outputPath = path.join(process.cwd(), 'public', 'chatbot_training_data.txt');
  fs.writeFileSync(outputPath, text);
  console.log("Successfully wrote data to " + outputPath);
  process.exit(0);
}

generateData().catch(err => {
  console.error(err);
  process.exit(1);
});
