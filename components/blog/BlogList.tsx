"use client"
import { Blog } from "@/lib/types/blog"
import BlogCard from "./BlogCard"
import { Button } from "../ui/button"
import { EmptyState } from "../EmptyState"
import BlogHero from "./BlogHero"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import { useBlogFilters } from "@/hooks/useBlogFilters"
import { BlogFilterBar } from "./BlogFilterBar"

interface BlogDataProps {
  blogData: Blog[]
}

export default function BlogList({ blogData }: BlogDataProps) {
  const {
    searchQuery,
    setSearchQuery,
    activeFilter,
    handleFilterChange,
    filteredBlogs,
    visibleCount,
    setVisibleCount,
    isFiltering,
    handleClearFilters,
    heroBlog,
    CATEGORIES,
  } = useBlogFilters(blogData)

  return (
    <div className="space-y-4">
      <div className="flex w-full flex-col gap-4">
        {/* Top Row: Search and Clear */}
        <BlogFilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
          categories={CATEGORIES}
          onClear={handleClearFilters}
          isFiltering={isFiltering}
        />
      </div>

      {/* Only show this featured section when NOT filtering */}
      {!isFiltering && heroBlog && (
        <BlogHero blogHero={heroBlog} recentBlogs={blogData.slice(1, 5)} />
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredBlogs.slice(0, visibleCount).map((blog, i) => (
          <div
            key={blog._id}
            className="animate-fade-up"
            style={{ "--i": i % 6 } as React.CSSProperties}
          >
            <BlogCard blog={blog} />
          </div>
        ))}
      </div>

      {/* Load more content button */}
      {visibleCount < filteredBlogs.length && (
        <div className="mt-6 flex justify-center">
          <Button onClick={() => setVisibleCount((prev) => prev + 3)}>
            Load More
          </Button>
        </div>
      )}

      {/* Empty state */}
      {isFiltering && filteredBlogs.length === 0 && (
        <EmptyState
          title="No posts match your search"
          description="Try adjusting your filters or search terms."
          icon={<MagnifyingGlassIcon className="size-14" />}
        />
      )}
    </div>
  )
}
