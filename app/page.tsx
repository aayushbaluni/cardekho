import { FilterPanel } from "@/components/filter-panel";
import { CarGrid } from "@/components/car-grid";
import { SearchBar } from "@/components/search-bar";
import { SortSelect } from "@/components/sort-select";
import { ShortlistIndicator } from "@/components/shortlist-indicator";
import { AIChat } from "@/components/ai-chat";
import { MobileFilters } from "@/components/mobile-filters";
import { ErrorBoundary } from "@/components/error-boundary";
import { UserMenu } from "@/components/user-menu";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">CarDekho</h1>
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">AI</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:block w-80">
              <SearchBar />
            </div>
            <Link
              href="/ai-recommend"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              AI Finder
            </Link>
            <ShortlistIndicator />
            <UserMenu />
          </div>
        </div>
      </header>

      <div className="container py-6">
        {/* Mobile search + filters */}
        <div className="md:hidden mb-4 flex gap-2">
          <div className="flex-1">
            <SearchBar />
          </div>
          <MobileFilters />
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters (desktop) */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-20">
              <FilterPanel />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Explore Cars</h2>
              <SortSelect />
            </div>

            {/* Car Grid */}
            <ErrorBoundary>
              <CarGrid />
            </ErrorBoundary>
          </main>
        </div>
      </div>

      {/* AI Chat */}
      <AIChat />
    </div>
  );
}
