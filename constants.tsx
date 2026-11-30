
import { StagingOption, RoomTypeOption } from './types';

export const INTERIOR_ROOM_TYPES: RoomTypeOption[] = [
  { id: 'bathroom', label: 'Bathroom' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'den', label: 'Den' },
  { id: 'dining_room', label: 'Dining Room' },
  { id: 'game_room', label: 'Game Room' },
  { id: 'generic', label: 'Generic' },
  { id: 'great_room', label: 'Great Room' },
  { id: 'office', label: 'Home Office' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'living_room', label: 'Living Room' },
  { id: 'study', label: 'Study' },
];

export const EXTERIOR_SCENE_TYPES: RoomTypeOption[] = [
  { id: 'exterior', label: 'Front Yard' },
  { id: 'backyard', label: 'Back Yard' },
  { id: 'patio', label: 'Patio/Deck' },
];

export const ROOM_TYPES: RoomTypeOption[] = [...INTERIOR_ROOM_TYPES, ...EXTERIOR_SCENE_TYPES];

export const INTERIOR_STYLES: StagingOption[] = [
  {
    id: 'add-remove',
    label: 'Add/Remove Objects',
    description: 'Keep image unchanged, apply custom edits only.',
    tips: 'Be specific with locations. Try: "Add a large potted fiddle-leaf fig tree to the empty corner by the window" for the best results.\n\nThis is a great tool for subtle edits such as "add vase of tulips to table, remove items on mantle or put a fire in the fireplace". It is not a tool to do complex edits that require many steps and generations of the image as this may degrade image quality.',
    previewUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Start from the original photograph and apply only the specific object additions, removals, or adjustments requested by the user while keeping everything else intact.',
    category: 'interior',
    creditCost: 1
  },
  {
    id: 'declutter',
    label: 'Declutter',
    description: 'Remove loose clutter around a room to create a clean space.',
    tips: 'Perfect for lived-in homes. If any items remain, use the Add/Remove Objects style for specific cleanup.',
    previewUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Remove loose personal clutter, cords, trash cans, papers, boxes, and scattered items from floors, tables, kitchen counters, and bathroom vanities while keeping the main furniture and creating a clean, open, listing-ready presentation.',
    category: 'interior',
    creditCost: 1
  },
  {
    id: 'empty',
    label: 'Empty the Room',
    description: 'Remove all furniture for a clean unfurnished view.',
    tips: 'Essential for renovation projects. If any shadows remain from old furniture, refine with: "Smooth out shadows on the floor to make the hardwood look pristine."',
    previewUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Remove all loose furniture, seating, tables, beds, rugs, curtains, wall art, decor, and clutter, reconstructing the clean unobstructed flooring and walls underneath with consistent natural lighting.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'antique',
    label: 'Antique / Vintage',
    description: 'Timeless elegance with vintage furniture and historical charm.',
    tips: 'Best for historic homes. Refine with: "Add a vintage Persian rug and a velvet armchair."',
    previewUrl: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Antique and vintage interior design featuring period-appropriate solid wood furniture with rich patina, tailored velvet or woven upholstery, an heirloom patterned rug, brass accents, and classic framed artwork.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'coastal',
    label: 'Coastal / Beach',
    description: 'Light, airy, and relaxed with coastal-inspired elements.',
    tips: 'Perfect for homes near the water or to create a breezy feel. Use the refinement tool to add subtle sea-glass blue accents.',
    previewUrl: 'https://images.unsplash.com/photo-1616137466211-f939a420be84?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Light, airy coastal interior design with crisp white and warm cream linen upholstery, pale bleached oak and rattan furniture, woven jute rug, soft sea-glass blue and sand accents, and understated natural decor.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'industrial',
    label: 'Industrial',
    description: 'Raw materials, exposed elements, and urban vibes.',
    tips: 'Great for lofts. Enhance the "cool" factor by adding industrial lighting: "Add a floor lamp with an Edison bulb and matte black metal finish."',
    previewUrl: 'https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Urban industrial loft design pairing cognac or distressed leather seating, matte blackened steel frames, solid reclaimed wood tables, textured neutral rugs, and curated contemporary wall art.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'luxury',
    label: 'Luxury',
    description: 'Opulent materials, grand decor, and rich finishes.',
    tips: 'To emphasize value, add metallic accents. Refine with: "Add gold-trimmed decorative trays and marble coasters to the coffee table."',
    previewUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'High-end luxury interior design featuring sculptural designer seating in plush bouclé or velvet, honed marble-top tables, brushed brass details, layered neutral textiles, subtle greenery, and gallery-grade decor.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'minimalist',
    label: 'Minimalist',
    description: 'Simple, intentional, and clutter-free aesthetic.',
    tips: 'Less is more. This style focuses on open space. If it still feels crowded, refine with: "Remove all small decorative items and keep only the largest furniture piece."',
    previewUrl: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Calm minimalist interior design using a restrained warm-neutral palette, essential clean-lined furniture, tactile natural fabrics, unadorned surfaces, and generous open floor space.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'modern',
    label: 'Modern',
    description: 'Clean lines, neutral palette, and sleek furniture.',
    tips: 'Modern staging works best in rooms with high ceilings or large windows. Use the refinement tool to add a bold piece of abstract art to create a focal point.',
    previewUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Contemporary modern interior design with sleek low-profile upholstered furniture, warm walnut or oak wood accents, a cohesive neutral palette, a tailored low-pile area rug, and refined minimal decor.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'rustic',
    label: 'Rustic / Country',
    description: 'Warm wood, cozy textures, and earthy tones.',
    tips: 'Cozy and nostalgic. If the colors feel too saturated, refine with: "Make the leaf colors more natural and earthy."',
    previewUrl: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Warm rustic country interior design featuring solid natural-grain wood furniture, supple leather and woven wool textiles, earthy neutral tones, cozy knit throws, and organic ceramic accents.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'scandinavian',
    label: 'Scandinavian',
    description: 'Functional, bright, and inspired by Nordic design.',
    tips: 'This style thrives on light. If the room looks dark, use the refinement prompt: "Brighten the overall exposure and add a light oak coffee table."',
    previewUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Bright Scandinavian Nordic interior design with pale oak and birch furniture, clean functional silhouettes, soft woven linen and wool textures, light neutral tones, and fresh indoor greenery.',
    category: 'interior',
    creditCost: 4
  },
  {
    id: 'traditional',
    label: 'Traditional',
    description: 'Classic comfort, symmetry, and timeless design elements.',
    tips: 'Great for family homes. If it feels too stiff, refine with: "Add soft throw pillows and a warm area rug to make it inviting."',
    previewUrl: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Timeless traditional interior design with balanced symmetrical furniture layouts, classic upholstered seating, rich finished wood tables, warm ceramic table lamps, a woven traditional rug, and tasteful accent decor.',
    category: 'interior',
    creditCost: 4
  }
];

export const OUTDOOR_STYLES: StagingOption[] = [
  {
    id: 'add-remove',
    label: 'Add/Remove Objects',
    description: 'Keep image unchanged, apply custom edits only.',
    tips: 'Perfect for exterior tweaks. Try: "Add a modern fire pit and seating set to the patio" or "Remove the trash can from the side of the house". Use specific descriptions for best results.\n\nThis is a great tool for subtle edits such as "add patio chairs to the deck, remove the garden hose or add a walkway". It is not a tool to do complex edits that require many steps and generations of the image as this may degrade image quality.',
    previewUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Start from the original exterior photograph and apply only the specific outdoor additions, removals, or adjustments requested by the user while keeping everything else intact.',
    category: 'outdoor',
    creditCost: 1
  },
  {
    id: 'sunny-bright',
    label: 'Sunny Day Overhaul',
    description: 'Transform overcast or rainy shots into perfect sunny days.',
    tips: 'Perfect for properties photographed in bad weather. This tool combines sky replacement and lawn enhancement with a warm sunlight filter to maximize curb appeal.',
    previewUrl: 'https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Transform overcast or flat weather into a crisp, clear sunny afternoon while keeping the original season intact. Replace the sky with a natural blue sky and light wispy clouds, and bring balanced warm directional sunlight with realistic soft shadows across the house and yard.',
    category: 'outdoor',
    creditCost: 3
  },
  {
    id: 'lawn-manicured',
    label: 'Lawn Replacement',
    description: 'Perfect, lush green grass replacement.',
    tips: 'This tool is magical for curb appeal. If the edges look fuzzy, use refinement: "Sharpen the edges where the lawn meets the driveway."',
    previewUrl: 'https://images.unsplash.com/photo-1592595896551-12b371d546d5?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Replace patchy or brown lawn areas with healthy, freshly mowed natural residential grass showing fine individual blades, subtle organic color variation across light and deeper natural greens, and crisp edges along walkways and garden beds. Keep all existing shadows cast on the lawn from trees, structures, and rooflines faithfully preserved.',
    category: 'outdoor',
    creditCost: 2
  },
  {
    id: 'sky-blue',
    label: 'Sky Replacement',
    description: 'Bright sunny blue sky with soft clouds.',
    tips: 'Use this for properties photographed on overcast days. It instantly makes the home look more cheerful and welcoming.',
    previewUrl: 'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Replace the sky cleanly behind rooflines and fine tree branches with a clear natural blue daytime sky and soft scattered white clouds, gently harmonizing window reflections and sky light wrap on the exterior.',
    category: 'outdoor',
    creditCost: 1
  },
  {
    id: 'declutter-exterior',
    label: 'Declutter Exterior',
    description: 'Remove loose items around the lawn and patio.',
    tips: 'Perfect for lived-in homes. Refine with: "Remove all toys from the grass".',
    previewUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Remove loose outdoor clutter from the lawn, driveway, porch, and patio—such as toys, hoses, sprinklers, bins, and scattered items—reconstructing the clean natural grass, concrete, or decking beneath while keeping all landscaping and permanent features intact.',
    category: 'outdoor',
    creditCost: 1
  },
  {
    id: 'season-autumn',
    label: 'Autumn Season',
    description: 'Fall foliage with oranges and reds.',
    tips: 'Cozy and nostalgic. If the colors feel too saturated, refine with: "Make the leaf colors more natural and earthy."',
    previewUrl: 'https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Transform the landscape into natural mid-autumn with authentic earthy amber, russet, copper, and golden tree foliage, a light natural scattering of fallen leaves along lawn edges, crisp clear autumn daylight, and a clear blue sky.',
    category: 'outdoor',
    creditCost: 5
  },
  {
    id: 'season-spring',
    label: 'Spring Season',
    description: 'Fresh blooms, soft greens, and floral accents.',
    tips: 'Spring symbolizes new beginnings. Add more color by refining: "Add pink cherry blossoms to the trees in the foreground."',
    previewUrl: 'https://images.unsplash.com/photo-1557429287-b2e26467fc2b?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Transform the landscape into fresh mid-spring with tender young green leaves on trees and shrubs, natural seasonal blossoms on existing flowering bushes, healthy green grass, bright crisp daylight, and a clear blue sky.',
    category: 'outdoor',
    creditCost: 5
  },
  {
    id: 'season-summer',
    label: 'Summer Season',
    description: 'Vibrant green trees, bright sun, blue sky.',
    tips: 'Great for selling vacation homes. If the foliage is too sparse, refine with: "Add more leaves to the trees to make them look full and lush."',
    previewUrl: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Transform the landscape into peak summer by filling existing trees and shrubs with full, species-appropriate dense green foliage (keeping the exact existing tree positions and counts), converting lawn areas to rich healthy summer green grass with subtle tonal variation, and matching background trees in lush summer density under bright natural sunlight and a clear blue sky.',
    category: 'outdoor',
    creditCost: 5
  },
  {
    id: 'season-winter',
    label: 'Winter Season',
    description: 'Snowy landscape and cozy winter atmosphere.',
    tips: 'Help buyers imagine a cozy holiday home. Refine with: "Add a light dusting of snow to the window sills for a more realistic touch."',
    previewUrl: 'https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Transform the landscape into a crisp winter scene with realistic, softly textured snow resting naturally on the lawn, roof slopes, and tree branches, cool clear winter sunlight, subtle blue-tinted shadows in the snow, and a clear winter blue sky.',
    category: 'outdoor',
    creditCost: 5
  },
  {
    id: 'twilight',
    label: 'Twilight / Dusk',
    description: 'Evening ambiance with warm window glow.',
    tips: 'The "Hero" shot for any luxury listing. Refine by adding a "Warm golden glow to all exterior lighting fixtures" to maximize the premium feel.',
    previewUrl: 'https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?auto=format&fit=crop&q=80&w=200&h=150',
    prompt: 'Transform the daytime scene into blue-hour real estate twilight with a deep indigo-to-warm-horizon dusk sky, warm golden interior lighting glowing naturally through every window, and existing porch, soffit, and landscape fixtures illuminated with soft warm light falloff across surrounding surfaces.',
    category: 'outdoor',
    creditCost: 5
  }
];

export const ALL_STYLES = [...INTERIOR_STYLES, ...OUTDOOR_STYLES];
