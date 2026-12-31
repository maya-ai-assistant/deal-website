import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CategoryListing } from "@/components/category-listing"

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <CategoryListing slug={slug} />
      <Footer />
    </div>
  )
}
