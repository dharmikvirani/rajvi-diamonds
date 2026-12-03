'use client';

import React from 'react';
import { Search, RotateCcw, X, Filter } from 'lucide-react';
import { Category } from '@/lib/types';

interface DiamondFilterBarProps {
  categories: Category[];
  availableShapes: string[];
  availableSizes: number[];
  availableColors: string[];
  availableClarities: string[];
  availableStatuses: string[];
  hasMixedFeatured: boolean;
  totalCatalogCount: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  selectedShape: string;
  onShapeChange: (val: string) => void;
  selectedSize: string;
  onSizeChange: (val: string) => void;
  selectedColor: string;
  onColorChange: (val: string) => void;
  selectedClarity: string;
  onClarityChange: (val: string) => void;
  selectedAvailability: string;
  onAvailabilityChange: (val: string) => void;
  sortBy: string;
  onSortChange: (val: string) => void;
  featuredOnly: boolean;
  onFeaturedToggle: () => void;
  onResetFilters: () => void;
  totalResults: number;
}

export default function DiamondFilterBar({
  categories,
  availableShapes,
  availableSizes,
  availableColors,
  availableClarities,
  availableStatuses,
  hasMixedFeatured,
  totalCatalogCount,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedShape,
  onShapeChange,
  selectedSize,
  onSizeChange,
  selectedColor,
  onColorChange,
  selectedClarity,
  onClarityChange,
  selectedAvailability,
  onAvailabilityChange,
  sortBy,
  onSortChange,
  featuredOnly,
  onFeaturedToggle,
  onResetFilters,
  totalResults,
}: DiamondFilterBarProps) {
  const [mobileExpanded, setMobileExpanded] = React.useState(false);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedCategory !== 'all' ||
    selectedShape !== 'all' ||
    selectedSize !== 'all' ||
    selectedColor !== 'all' ||
    selectedClarity !== 'all' ||
    selectedAvailability !== 'all' ||
    featuredOnly ||
    sortBy !== 'default';

  // Only render filter dropdowns that actually have >1 meaningful option (or are actively selected)
  const showCategoryFilter = categories.length > 1 || selectedCategory !== 'all';
  const showShapeFilter = availableShapes.length > 1 || selectedShape !== 'all';
  const showColorFilter = availableColors.length > 1 || selectedColor !== 'all';
  const showClarityFilter = availableClarities.length > 1 || selectedClarity !== 'all';
  const showSizeFilter = availableSizes.length > 1 || selectedSize !== 'all';
  const showAvailabilityFilter = availableStatuses.length > 1 || selectedAvailability !== 'all';
  const showSortFilter = totalCatalogCount > 1 || sortBy !== 'default';

  const visibleFilterCount = [
    showCategoryFilter,
    showShapeFilter,
    showColorFilter,
    showClarityFilter,
    showSizeFilter,
    showAvailabilityFilter,
    showSortFilter,
  ].filter(Boolean).length;

  const resultLabel = totalResults === 1 ? 'cut' : 'cuts';

  return (
    <div className="bg-white border border-rajvi-borderLight p-5 sm:p-6 mb-10">
      {/* Top Search & Count Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-grow max-w-md">
          <label htmlFor="catalogue-search" className="sr-only">
            Search diamond cuts
          </label>
          <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="catalogue-search"
            name="catalogue_search"
            type="text"
            placeholder="Search by cut name, shape, color or clarity..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777] focus:outline-none focus:border-rajvi-gold"
          />
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
          <span className="text-[#777777] font-medium">
            Showing <strong className="text-[#111111] font-semibold">{totalResults}</strong>{' '}
            {resultLabel}
          </span>

          {visibleFilterCount > 0 && (
            <button
              type="button"
              onClick={() => setMobileExpanded((prev) => !prev)}
              aria-expanded={mobileExpanded}
              className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 border border-rajvi-borderLight bg-[#F7F5F0] text-[#111111] text-[11px] uppercase tracking-wider font-semibold rounded-sm"
            >
              <Filter className="w-3.5 h-3.5 text-rajvi-gold" />
              <span>{mobileExpanded ? 'Hide Filters' : 'Filters'}</span>
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-rajvi-gold" />}
            </button>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-rajvi-borderLight hover:border-rajvi-gold text-[#111111] hover:text-rajvi-goldMuted font-semibold uppercase tracking-wider text-[11px] rounded-sm transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rajvi-gold" />
              <span>Clear All Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Filter Selectors (Only meaningful options rendered) */}
      {visibleFilterCount > 0 && (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5 mt-5 border-t border-rajvi-lightGrey ${
            mobileExpanded ? 'grid' : 'hidden md:grid'
          }`}
        >
          {showCategoryFilter && (
            <div>
              <label
                htmlFor="filter-category"
                className="block text-[11px] uppercase tracking-wider text-[#777777] font-semibold mb-1.5"
              >
                Collection
              </label>
              <select
                id="filter-category"
                name="category"
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
              >
                <option value="all">All Collections</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showShapeFilter && (
            <div>
              <label
                htmlFor="filter-shape"
                className="block text-[11px] uppercase tracking-wider text-[#777777] font-semibold mb-1.5"
              >
                Shape / Cut
              </label>
              <select
                id="filter-shape"
                name="shape"
                value={selectedShape}
                onChange={(e) => onShapeChange(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
              >
                <option value="all">All Shapes</option>
                {availableShapes.map((shape) => (
                  <option key={shape} value={shape}>
                    {shape}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showColorFilter && (
            <div>
              <label
                htmlFor="filter-color"
                className="block text-[11px] uppercase tracking-wider text-[#777777] font-semibold mb-1.5"
              >
                Color Grade
              </label>
              <select
                id="filter-color"
                name="color"
                value={selectedColor}
                onChange={(e) => onColorChange(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
              >
                <option value="all">All Colors</option>
                {availableColors.map((col) => (
                  <option key={col} value={col}>
                    {col.length <= 2 ? `Color ${col}` : col}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showClarityFilter && (
            <div>
              <label
                htmlFor="filter-clarity"
                className="block text-[11px] uppercase tracking-wider text-[#777777] font-semibold mb-1.5"
              >
                Clarity Grade
              </label>
              <select
                id="filter-clarity"
                name="clarity"
                value={selectedClarity}
                onChange={(e) => onClarityChange(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
              >
                <option value="all">All Clarity Grades</option>
                {availableClarities.map((clr) => (
                  <option key={clr} value={clr}>
                    {clr}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showSizeFilter && (
            <div>
              <label
                htmlFor="filter-size"
                className="block text-[11px] uppercase tracking-wider text-[#777777] font-semibold mb-1.5"
              >
                Available Size
              </label>
              <select
                id="filter-size"
                name="size"
                value={selectedSize}
                onChange={(e) => onSizeChange(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
              >
                <option value="all">All Sizes</option>
                {availableSizes.map((size) => (
                  <option key={size} value={size.toString()}>
                    {Number.isInteger(size) ? size.toFixed(0) : size.toFixed(1)} mm
                  </option>
                ))}
              </select>
            </div>
          )}

          {showAvailabilityFilter && (
            <div>
              <label
                htmlFor="filter-availability"
                className="block text-[11px] uppercase tracking-wider text-[#777777] font-semibold mb-1.5"
              >
                Availability
              </label>
              <select
                id="filter-availability"
                name="availability"
                value={selectedAvailability}
                onChange={(e) => onAvailabilityChange(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
              >
                <option value="all">All Statuses</option>
                {availableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showSortFilter && (
            <div>
              <label
                htmlFor="filter-sort"
                className="block text-[11px] uppercase tracking-wider text-[#777777] font-semibold mb-1.5"
              >
                Sort Order
              </label>
              <select
                id="filter-sort"
                name="sort"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
              >
                <option value="default">Curated Order</option>
                <option value="name-asc">Alphabetical (A – Z)</option>
                <option value="name-desc">Alphabetical (Z – A)</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Active Filter Pills Bar */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-rajvi-lightGrey flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider text-[#777777] font-semibold mr-1">
            Active Filters:
          </span>

          {selectedCategory !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] bg-[#F7F5F0] border border-rajvi-borderLight text-[#111111]">
              <span>
                Collection:{' '}
                {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
              </span>
              <button
                type="button"
                aria-label="Clear collection filter"
                onClick={() => onCategoryChange('all')}
                className="hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedShape !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] bg-[#F7F5F0] border border-rajvi-borderLight text-[#111111]">
              <span>Shape: {selectedShape}</span>
              <button
                type="button"
                aria-label="Clear shape filter"
                onClick={() => onShapeChange('all')}
                className="hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedColor !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] bg-[#F7F5F0] border border-rajvi-borderLight text-[#111111]">
              <span>Color: {selectedColor}</span>
              <button
                type="button"
                aria-label="Clear color filter"
                onClick={() => onColorChange('all')}
                className="hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedClarity !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] bg-[#F7F5F0] border border-rajvi-borderLight text-[#111111]">
              <span>Clarity: {selectedClarity}</span>
              <button
                type="button"
                aria-label="Clear clarity filter"
                onClick={() => onClarityChange('all')}
                className="hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedSize !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] bg-[#F7F5F0] border border-rajvi-borderLight text-[#111111]">
              <span>Size: {selectedSize} mm</span>
              <button
                type="button"
                aria-label="Clear size filter"
                onClick={() => onSizeChange('all')}
                className="hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedAvailability !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] bg-[#F7F5F0] border border-rajvi-borderLight text-[#111111]">
              <span>Status: {selectedAvailability}</span>
              <button
                type="button"
                aria-label="Clear availability filter"
                onClick={() => onAvailabilityChange('all')}
                className="hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Featured Toggle (only shown when catalogue has both featured and non-featured cuts) */}
      {hasMixedFeatured && (
        <div className="mt-4 pt-4 border-t border-rajvi-lightGrey flex items-center justify-between">
          <label
            htmlFor="filter-featured-only"
            className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-[#111111]"
          >
            <input
              id="filter-featured-only"
              name="featured_only"
              type="checkbox"
              checked={featuredOnly}
              onChange={onFeaturedToggle}
              className="rounded border-rajvi-borderLight text-rajvi-gold focus:ring-rajvi-gold h-4 w-4"
            />
            <span className="font-medium">Show Featured Cuts Only</span>
          </label>
        </div>
      )}
    </div>
  );
}
