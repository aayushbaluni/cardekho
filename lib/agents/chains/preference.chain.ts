import type { Car, FilterState, WeightedPreferences } from "../types";

const SIGNAL_WEIGHTS = {
  EXPLICIT_FILTER: 1.0,
  SHORTLIST_PATTERN: 0.8,
  BROWSE_BEHAVIOR: 0.3,
};

export function extractShortlistPatterns(shortlist: Car[]): WeightedPreferences["implicit"] {
  if (!shortlist || shortlist.length === 0) {
    return {
      dominantBodyType: null,
      avgPrice: 0,
      commonTags: [],
      preferredMakes: [],
      transmissionPreference: null,
    };
  }

  // Dominant body type (>60% of shortlist)
  const bodyTypeCounts: Record<string, number> = {};
  shortlist.forEach((car) => {
    bodyTypeCounts[car.body_type] = (bodyTypeCounts[car.body_type] || 0) + 1;
  });
  const dominantBodyType = Object.entries(bodyTypeCounts).find(
    ([, count]) => count / shortlist.length > 0.6
  )?.[0] || null;

  // Average price
  const avgPrice = shortlist.reduce((sum, car) => sum + car.price_lakh, 0) / shortlist.length;

  // Common tags (>50% of shortlist)
  const tagCounts: Record<string, number> = {};
  shortlist.forEach((car) => {
    car.use_case_tags.forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  const commonTags = Object.entries(tagCounts)
    .filter(([, count]) => count / shortlist.length > 0.5)
    .map(([tag]) => tag);

  // Preferred makes (appearing 2+ times)
  const makeCounts: Record<string, number> = {};
  shortlist.forEach((car) => {
    makeCounts[car.make] = (makeCounts[car.make] || 0) + 1;
  });
  const preferredMakes = Object.entries(makeCounts)
    .filter(([, count]) => count >= 2)
    .map(([make]) => make);

  // Transmission preference
  const transmissionCounts: Record<string, number> = {};
  shortlist.forEach((car) => {
    transmissionCounts[car.transmission] = (transmissionCounts[car.transmission] || 0) + 1;
  });
  const transmissionPreference = Object.entries(transmissionCounts).find(
    ([, count]) => count / shortlist.length > 0.7
  )?.[0] || null;

  return {
    dominantBodyType,
    avgPrice: Math.round(avgPrice * 100) / 100,
    commonTags,
    preferredMakes,
    transmissionPreference,
  };
}

export function buildWeightedPreferences(
  filters: FilterState,
  shortlist: Car[]
): WeightedPreferences {
  const implicit = extractShortlistPatterns(shortlist);

  const weights = {
    price: filters.priceRange[0] > 0 || filters.priceRange[1] < 60 ? SIGNAL_WEIGHTS.EXPLICIT_FILTER : 0.5,
    bodyType: filters.bodyTypes.length > 0
      ? SIGNAL_WEIGHTS.EXPLICIT_FILTER
      : implicit.dominantBodyType
        ? SIGNAL_WEIGHTS.SHORTLIST_PATTERN
        : 0.3,
    fuelType: filters.fuelTypes.length > 0 ? SIGNAL_WEIGHTS.EXPLICIT_FILTER : 0.3,
    safety: filters.minSafetyStars > 0 ? SIGNAL_WEIGHTS.EXPLICIT_FILTER : 0.4,
    mileage: 0.5,
    rating: 0.4,
    useCaseTags: filters.useCaseTags.length > 0
      ? SIGNAL_WEIGHTS.EXPLICIT_FILTER
      : implicit.commonTags.length > 0
        ? SIGNAL_WEIGHTS.SHORTLIST_PATTERN
        : 0.3,
  };

  return {
    explicit: {
      priceRange: filters.priceRange,
      bodyTypes: filters.bodyTypes,
      fuelTypes: filters.fuelTypes,
      transmission: filters.transmission,
      minSafetyStars: filters.minSafetyStars,
      useCaseTags: filters.useCaseTags,
    },
    implicit,
    weights,
  };
}

export function serializePreferences(prefs: WeightedPreferences): string {
  const lines: string[] = [];

  lines.push(`Price range: ₹${prefs.explicit.priceRange[0]}L - ₹${prefs.explicit.priceRange[1]}L (weight: ${prefs.weights.price.toFixed(1)})`);

  if (prefs.explicit.bodyTypes.length > 0) {
    lines.push(`Body types: ${prefs.explicit.bodyTypes.join(", ")} (weight: ${prefs.weights.bodyType.toFixed(1)})`);
  } else if (prefs.implicit.dominantBodyType) {
    lines.push(`Inferred body preference: ${prefs.implicit.dominantBodyType} (from shortlist, weight: ${prefs.weights.bodyType.toFixed(1)})`);
  }

  if (prefs.explicit.fuelTypes.length > 0) {
    lines.push(`Fuel types: ${prefs.explicit.fuelTypes.join(", ")} (weight: ${prefs.weights.fuelType.toFixed(1)})`);
  }

  if (prefs.explicit.transmission) {
    lines.push(`Transmission: ${prefs.explicit.transmission}`);
  } else if (prefs.implicit.transmissionPreference) {
    lines.push(`Inferred transmission: ${prefs.implicit.transmissionPreference} (from shortlist)`);
  }

  if (prefs.explicit.minSafetyStars > 0) {
    lines.push(`Min safety: ${prefs.explicit.minSafetyStars} stars (weight: ${prefs.weights.safety.toFixed(1)})`);
  }

  if (prefs.explicit.useCaseTags.length > 0) {
    lines.push(`Use cases: ${prefs.explicit.useCaseTags.join(", ")} (weight: ${prefs.weights.useCaseTags.toFixed(1)})`);
  } else if (prefs.implicit.commonTags.length > 0) {
    lines.push(`Inferred use cases: ${prefs.implicit.commonTags.join(", ")} (from shortlist)`);
  }

  if (prefs.implicit.preferredMakes.length > 0) {
    lines.push(`Brand affinity: ${prefs.implicit.preferredMakes.join(", ")} (from shortlist)`);
  }

  if (prefs.implicit.avgPrice > 0) {
    lines.push(`Avg shortlist price: ₹${prefs.implicit.avgPrice.toFixed(1)}L`);
  }

  return lines.join("\n");
}
