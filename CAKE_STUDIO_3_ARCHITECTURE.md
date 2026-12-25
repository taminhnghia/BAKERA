# BAKERA — CAKE STUDIO 3.0 ARCHITECTURE (SMP04.2)

- **Domain Engine**: `src/domain/cakeStudioEngine.ts`
  - `CAKE_SHAPE_PRESETS`: 108 presets across 18 geometric families (Round, Square, Rectangle, Oval, Heart, Star, Hexagon, Flower, Crown, Dome, Number, Alphabet, Bento, Cupcake, Sheet Cake, Sculpted, Multi-Tier, Custom Silhouette).
  - `PIPING_PRESETS`: 84 presets across 28 piping styles (Rosette, Rose, Star, Shell, Reverse Shell, Rope, Ruffle, Pearl, Dot, Leaf, Grass, Basket Weave, Lace, Garland, Swag, Scroll, Wave, Ribbon, Drop Flower, Chrysanthemum, Tulip, Hydrangea, Petal, Zigzag, Beaded Border, Lambeth, Vintage, Korean Buttercream Flowers).
  - `validateCakeStructure()`: computes physical feasibility, estimated weight (kg), servings, recommended board diameter, and dowel requirement.
  - `deriveDietaryAndAllergens()`: derives vegan, gluten-free, low-sugar, and allergen disclosures strictly from selected actual ingredients.
- **3D Renderer**: `src/components/Cake3DViewer.tsx`
  - Three.js PBR studio viewer supporting independent per-tier dimensions, spacing pillars, 4 cake stand styles (`gold`, `ceramic`, `marble`, `wood`), piping pattern rim geometry, and cutaway cross-section mode.
- **Responsive Studio UI**: `src/pages/CakeStudioPage.tsx`
  - Supports **Quick Design** (consumer flow) and **Pro Studio** (3-column creative workspace with shape library, ingredient structure, piping presets, layer manager, 3D / 2D Elevation / Cross-Section canvas, live pricing, Gemini AI concept assist, and save/quotation API integration).
