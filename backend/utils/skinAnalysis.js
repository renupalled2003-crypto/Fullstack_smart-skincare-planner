const concernTerms = {
  Acne: ["cleanser", "cleanses", "impurities", "oil"],
  Pimples: ["cleanser", "cleanses", "impurities", "oil"],
  Blackheads: ["cleanser", "cleanses", "impurities", "oil"],
  "Dark spots": ["sunscreen", "ultraviolet", "sun exposure"],
  Pigmentation: ["sunscreen", "ultraviolet", "sun exposure"],
  "Uneven skin tone": ["sunscreen", "ultraviolet", "sun exposure"],
  Wrinkles: ["sunscreen", "ultraviolet", "sun exposure"],
  Dryness: ["hydration", "moisture", "dry skin"]
};

function analyzeSkinProfile(answers) {
  const oilinessPoints = {
    "Within 2 hours": 3,
    "By midday": 2,
    "By evening": 1,
    Rarely: 0
  }[answers.oilinessLevel];
  const drynessPoints = { None: 0, Mild: 1, Moderate: 2, Severe: 3 }[answers.drynessLevel];
  const oilScore = oilinessPoints + (answers.skinFeelAfterWashing === "Oily" ? 2 : 0);
  const dryScore = drynessPoints + (answers.skinFeelAfterWashing === "Tight" ? 2 : 0);

  let skinType = "Normal";
  if (answers.sensitivity === "Very sensitive") {
    skinType = "Sensitive";
  } else if (oilScore >= 2 && dryScore >= 2) {
    skinType = "Combination";
  } else if (answers.sensitivity === "Mildly sensitive" && oilScore < 3 && dryScore < 3) {
    skinType = "Sensitive";
  } else if (dryScore >= 2 && dryScore > oilScore) {
    skinType = "Dry";
  } else if (oilScore >= 2 && oilScore > dryScore) {
    skinType = "Oily";
  }

  const explanation = skinType === "Combination"
    ? "Your answers show both noticeable oiliness and dryness, which is why combination skin was suggested."
    : skinType === "Sensitive"
      ? "Your reported sensitivity is the strongest signal in this suggestion."
      : skinType === "Dry"
        ? "Tightness after washing and your reported dryness outweigh the oiliness signals."
        : skinType === "Oily"
          ? "Your face becomes oily relatively quickly, and oiliness outweighs the dryness signals."
          : "Your answers indicate little dryness or rapid oiliness, which is most consistent with normal skin.";

  return { skinType, explanation };
}

function recommendationReason(product, skinType, concerns, additionalConcerns) {
  const text = `${product.name} ${product.category} ${product.description} ${product.purpose}`.toLowerCase();
  const matchedConcerns = concerns.filter(concern =>
    (concernTerms[concern] || []).some(term => text.includes(term))
  );
  const extraConcernTerms = additionalConcerns
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(term => term.length > 3);
  const matchesAdditionalConcern = extraConcernTerms.some(term => text.includes(term));
  const reasons = [`Listed as suitable for ${skinType.toLowerCase()} skin.`];

  if (matchedConcerns.length) {
    const concern = matchedConcerns[0];
    if (["Acne", "Pimples", "Blackheads"].includes(concern)) {
      reasons.push(`Its gentle cleansing purpose may support a basic routine for ${concern.toLowerCase()} concerns; it is not a treatment.`);
    } else if (["Dark spots", "Pigmentation", "Uneven skin tone", "Wrinkles"].includes(concern)) {
      reasons.push(`Daily sun protection can be a supportive routine step for ${concern.toLowerCase()}; this product does not treat it.`);
    } else {
      reasons.push(`Its stated purpose aligns with your ${concern.toLowerCase()} concern.`);
    }
  } else if (matchesAdditionalConcern) {
    reasons.push("Its listed purpose matches part of the additional concern you described.");
  }

  return { reason: reasons.join(" "), hasConcernMatch: matchedConcerns.length > 0 || matchesAdditionalConcern };
}

function rankProducts(products, skinType, concerns = [], additionalConcerns = "") {
  const typeCategoryOrder = {
    Normal: ["Cleanser", "Moisturizer", "Sunscreen"],
    Dry: ["Moisturizer", "Serum", "Cleanser"],
    Oily: ["Cleanser", "Moisturizer", "Sunscreen"],
    Combination: ["Cleanser", "Moisturizer", "Sunscreen"],
    Sensitive: ["Cleanser", "Moisturizer", "Sunscreen"]
  };
  const preferredCategories = typeCategoryOrder[skinType] || [];

  return products
    .filter(product => Array.isArray(product.suitableSkinTypes) && product.suitableSkinTypes.includes(skinType))
    .map(product => {
      const { reason, hasConcernMatch } = recommendationReason(product, skinType, concerns, additionalConcerns);
      const categoryPosition = preferredCategories.indexOf(product.category);
      const categoryScore = categoryPosition === -1 ? 0 : 3 - categoryPosition;
      return {
        product,
        reason,
        score: (hasConcernMatch ? 10 : 0) + categoryScore
      };
    })
    .sort((left, right) => right.score - left.score || left.product.name.localeCompare(right.product.name))
    .slice(0, 3)
    .map(({ product, reason }) => ({ product, reason }));
}

module.exports = { analyzeSkinProfile, rankProducts };
