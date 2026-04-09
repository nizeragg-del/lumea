import DynamicPage from '../components/DynamicPage';

export default async function Home() {
  let sections = [];
  
  try {
    // We fetch the 'index' slug page (home)
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/storefront/index`, {
      cache: 'no-store' // Ensure we always get the latest edits
    });
    
    if (response.ok) {
        const data = await response.json();
        sections = data.page?.content?.sections || [];
    }
  } catch (error) {
    console.error('Failed to fetch store data:', error);
  }

  return (
    <main className="min-h-screen">
      <DynamicPage sections={sections} />
    </main>
  );
}
