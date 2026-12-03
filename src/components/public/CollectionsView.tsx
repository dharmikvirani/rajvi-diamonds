'use client';

import React, { useState, useMemo } from 'react';
import { Category, Diamond } from '@/lib/types';
import DiamondCard from './DiamondCard';
import DiamondFilterBar from './DiamondFilterBar';
import { PackageSearch } from 'lucide-react';

interface CollectionsViewProps {
  initialDiamonds: Diamond[];
  categories: Category[];
  initialCategoryFilter?: string;
  whatsappNumber?: string;
  siteUrl?: string;
}

export default function CollectionsView({
  initialDiamonds,
  categories,
  initialCategoryFilter = 'all',
  whatsappNumber = '',
  siteUrl = 'https://www.rajvidiamonds.com',
}: CollectionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryFilter);
  const [selectedShape, setSelectedShape] = useState('all');
  const [selectedSize, setSelectedSize] = useState('all');
  const [selectedColor, setSelectedColor] = useState('all');
  const [selectedClarity, setSelectedClarity] = useState('all');
  const [selectedAvailability, setSelectedAvailability] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  // Only include categories that actually have products in the catalogue (or are currently selected)
  const meaningfulCategories = useMemo(() => {
    const usedIds = new Set(initialDiamonds.map((d) => d.category_id).filter(Boolean));
    return categories.filter(
      (c) => usedIds.has(c.id) || c.slug === selectedCategory
    );
  }, [categories, initialDiamonds, selectedCategory]);

  const availableShapes = useMemo(() => {
    const set = new Set<string>();
    initialDiamonds.forEach((d) => {
      if (d.shape) set.add(d.shape);
    });
    return Array.from(set).sort();
  }, [initialDiamonds]);

  const availableSizes = useMemo(() => {
    const set = new Set<number>();
    initialDiamonds.forEach((d) => {
      (d.sizes || []).forEach((s) => {
        if (s.is_available) set.add(s.size_mm);
      });
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [initialDiamonds]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    initialDiamonds.forEach((d) => {
      if (Array.isArray(d.available_colors)) {
        d.available_colors.forEach((c) => c && set.add(c.trim()));
      }
      if (d.color && d.color.trim()) {
        d.color.split(',').forEach((c) => c && set.add(c.trim()));
      }
    });
    return Array.from(set).sort();
  }, [initialDiamonds]);

  const availableClarities = useMemo(() => {
    const set = new Set<string>();
    initialDiamonds.forEach((d) => {
      if (Array.isArray(d.available_clarities)) {
        d.available_clarities.forEach((c) => c && set.add(c.trim()));
      }
      if (d.clarity && d.clarity.trim()) {
        d.clarity.split(',').forEach((c) => c && set.add(c.trim()));
      }
    });
    return Array.from(set).sort();
  }, [initialDiamonds]);

  const availableStatuses = useMemo(() => {
    const set = new Set<string>();
    initialDiamonds.forEach((d) => {
      if (d.availability_status) set.add(d.availability_status.trim());
    });
    return Array.from(set).sort();
  }, [initialDiamonds]);

  const hasMixedFeatured = useMemo(() => {
    const hasFeatured = initialDiamonds.some((d) => d.is_featured);
    const hasNonFeatured = initialDiamonds.some((d) => !d.is_featured);
    return hasFeatured && hasNonFeatured;
  }, [initialDiamonds]);

  const filteredDiamonds = useMemo(() => {
    let result = [...initialDiamonds];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.short_description.toLowerCase().includes(q) ||
          d.shape.toLowerCase().includes(q) ||
          (d.category?.name && d.category.name.toLowerCase().includes(q)) ||
          (d.color && d.color.toLowerCase().includes(q)) ||
          (d.clarity && d.clarity.toLowerCase().includes(q)) ||
          (d.available_colors && d.available_colors.some((c) => c.toLowerCase().includes(q))) ||
          (d.available_clarities && d.available_clarities.some((c) => c.toLowerCase().includes(q)))
      );
    }

    if (selectedCategory !== 'all') {
      result = result.filter((d) => {
        const cat = categories.find((c) => c.id === d.category_id);
        return cat?.slug === selectedCategory;
      });
    }

    if (selectedShape !== 'all') {
      result = result.filter((d) => d.shape === selectedShape);
    }

    if (selectedSize !== 'all') {
      const targetSize = parseFloat(selectedSize);
      result = result.filter((d) =>
        (d.sizes || []).some((s) => s.is_available && Math.abs(s.size_mm - targetSize) < 0.01)
      );
    }

    if (selectedColor !== 'all') {
      const qColor = selectedColor.toLowerCase();
      result = result.filter(
        (d) =>
          d.color?.toLowerCase() === qColor ||
          (d.available_colors && d.available_colors.some((c) => c.toLowerCase() === qColor))
      );
    }

    if (selectedClarity !== 'all') {
      const qClarity = selectedClarity.toLowerCase();
      result = result.filter(
        (d) =>
          d.clarity?.toLowerCase() === qClarity ||
          (d.available_clarities && d.available_clarities.some((c) => c.toLowerCase() === qClarity))
      );
    }

    if (selectedAvailability !== 'all') {
      const qAvail = selectedAvailability.toLowerCase();
      result = result.filter((d) => d.availability_status?.toLowerCase() === qAvail);
    }

    if (featuredOnly) {
      result = result.filter((d) => d.is_featured);
    }

    if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name-desc') {
      result.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      result.sort((a, b) => a.display_order - b.display_order);
    }

    return result;
  }, [
    initialDiamonds,
    searchQuery,
    selectedCategory,
    selectedShape,
    selectedSize,
    selectedColor,
    selectedClarity,
    selectedAvailability,
    featuredOnly,
    sortBy,
    categories,
  ]);

  const displayedDiamonds = filteredDiamonds.slice(0, visibleCount);
  const hasMore = visibleCount < filteredDiamonds.length;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedShape('all');
    setSelectedSize('all');
    setSelectedColor('all');
    setSelectedClarity('all');
    setSelectedAvailability('all');
    setFeaturedOnly(false);
    setSortBy('default');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <DiamondFilterBar
        categories={meaningfulCategories}
        availableShapes={availableShapes}
        availableSizes={availableSizes}
        availableColors={availableColors}
        availableClarities={availableClarities}
        availableStatuses={availableStatuses}
        hasMixedFeatured={hasMixedFeatured}
        totalCatalogCount={initialDiamonds.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedShape={selectedShape}
        onShapeChange={setSelectedShape}
        selectedSize={selectedSize}
        onSizeChange={setSelectedSize}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
        selectedClarity={selectedClarity}
        onClarityChange={setSelectedClarity}
        selectedAvailability={selectedAvailability}
        onAvailabilityChange={setSelectedAvailability}
        sortBy={sortBy}
        onSortChange={setSortBy}
        featuredOnly={featuredOnly}
        onFeaturedToggle={() => setFeaturedOnly((prev) => !prev)}
        onResetFilters={handleResetFilters}
        totalResults={filteredDiamonds.length}
      />

      {displayedDiamonds.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-7">
          {displayedDiamonds.map((diamond) => (
            <DiamondCard
              key={diamond.id}
              diamond={diamond}
              whatsappNumber={whatsappNumber}
              siteUrl={siteUrl}
              theme="light"
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 sm:py-20 bg-white border border-rajvi-borderLight p-8">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#F7F5F0] border border-rajvi-gold/30 flex items-center justify-center text-rajvi-gold">
            <PackageSearch className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#111111] font-normal mb-2">
            No Diamond Cuts Match Your Selection
          </h2>
          <p className="text-xs sm:text-sm text-[#777777] max-w-md mx-auto mb-6 leading-relaxed">
            Try clearing your active filters or contact our Surat cutting desk for bespoke silhouettes and calibrated millimeter orders.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-6 py-3 bg-[#111111] hover:bg-rajvi-gold text-white hover:text-[#111111] font-semibold text-xs uppercase tracking-widest transition-colors"
            >
              Clear All Filters
            </button>
            <a
              href="/contact"
              className="px-6 py-3 bg-[#F7F5F0] border border-rajvi-borderLight hover:border-rajvi-gold text-[#111111] font-semibold text-xs uppercase tracking-widest transition-colors"
            >
              Custom Requirement Inquiry
            </a>
          </div>
        </div>
      )}

      {hasMore && (
        <div className="text-center mt-12">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="px-8 py-3.5 bg-white border border-rajvi-borderLight hover:border-rajvi-gold text-[#111111] text-xs uppercase tracking-widest font-semibold transition-colors"
          >
            Load More Cuts ({filteredDiamonds.length - visibleCount} Remaining)
          </button>
        </div>
      )}
    </div>
  );
}
