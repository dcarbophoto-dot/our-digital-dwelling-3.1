/**
 * Deterministic paragraph-level copy rewrites for published HeyCatch articles
 * so every key paragraph stands on its own when quoted away from the page
 * (g_self_contained): noun-led first sentences, explicit specifics (product,
 * tool, numbers, timeframe, reader role), and no pronoun/back-reference openers.
 *
 * Matching uses normalized plain text of each <p> block: if a paragraph is later
 * edited in HeyCatch CMS, it no longer matches and the new CMS copy renders as-is.
 */

interface ParagraphRewrite {
  matchText: string;
  replacementHtml: string;
}

const ARTICLE_PARAGRAPH_REWRITES: Record<string, readonly ParagraphRewrite[]> = {
  'how-to-increase-curb-appeal': [
    {
      matchText:
        'To increase curb appeal, fix what a buyer sees in the first ten seconds from the street: the lawn, the front door, the entry lighting, and the walkway. Work outside-in in that order, then capture the result with clean listing photos. This walkthrough sequences each fix by what buyers actually register first, so your time and budget go to the changes that sell the drive-by.',
      replacementHtml:
        '<p>To increase curb appeal, home sellers and Realtors should fix what a buyer sees in the first ten seconds from the street: the lawn, the front door, the entry lighting, and the walkway. Work outside-in in that order, then capture the finished exterior in clean MLS listing photos. Each step in this curb appeal guide is ordered by what buyers register first so seller time and budget go to the upgrades that sell the drive-by.</p>',
    },
    {
      matchText:
        'Start with what the camera sees from the street: the lawn, the front door, the windows, and anything covering them. Those four spots carry most of the first impression, so dollars spent there beat dollars spent anywhere else on the listing.',
      replacementHtml:
        '<p>Home sellers and listing agents get the highest curb appeal return by fixing what the camera sees from the street: the lawn, the front door, the windows, and anything blocking them. Focusing the exterior prep budget on those four street-facing focal points outperforms spending elsewhere on the listing.</p>',
    },
    {
      matchText:
        'Small spends move fast on camera. A mowed, edged lawn and blown-off walkway cost nothing but an hour. A fresh doormat, potted plants by the entrance, and a new house number run $20–$50 each. Turn brown grass green and gray skies blue in the photos themselves rather than paying for turf or waiting on weather.',
      replacementHtml:
        '<p>Low-cost curb appeal upgrades under $50 make an immediate difference in real estate listing photos. Mowing and edging the lawn and blowing off the walkway take one hour and cost nothing, while a fresh doormat, potted plants by the front entrance, and new house numbers run $20–$50 each. Turning brown grass green and gray skies blue in the listing photos themselves avoids paying for new turf or waiting on clear weather.</p>',
    },
    {
      matchText:
        'Pressure-wash the driveway, siding, and porch. Touch up trim paint and clear overgrown shrubs off the windows. Each takes a Saturday, costs little beyond rental equipment, and shows up clearly in listing photos.',
      replacementHtml:
        '<p>For homeowners preparing an exterior listing shoot, pressure-washing the driveway, siding, and porch, touching up trim paint, and cutting overgrown shrubs back from windows deliver visible curb appeal gains in a single Saturday. Each weekend exterior refresh costs little beyond rental equipment and shows up clearly in MLS listing photos.</p>',
    },
    {
      matchText:
        'Cracked driveway seams, a tilted mailbox and weeds through walkway joints say "no one has looked at this in years." Fill the cracks, straighten the post, trim the edges. These jobs cost hours, not thousands, which matters when you compare them against bigger exterior spends: the Cost vs. Value report tracks what projects like a new roof or garage door actually return at sale (Remodeling Cost vs. Value).',
      replacementHtml:
        '<p>Cracked driveway seams, a tilted mailbox, and weeds through walkway joints signal deferred maintenance to home buyers before they step inside. Sealing driveway cracks, straightening the mailbox post, and trimming walkway edges take hours rather than thousands of dollars, which matters when comparing quick curb appeal fixes against major exterior projects tracked in the Cost vs. Value report for roofs and garage doors (<a href="https://www.remodeling.hw.net/cost-vs-value/">Remodeling Cost vs. Value</a>).</p>',
    },
    {
      matchText:
        "Start at the front door, because that is where a buyer's eyes land first. A bed flanking the entrance with two or three layered plants, tall in back, low in front, reads as cared-for even when the rest of the yard is plain. Fresh mulch in a dark tone costs little and makes the whole bed look deliberate. Skip novelty planters and seasonal clutter; one clean bed beats five half-finished ones.",
      replacementHtml:
        "<p>Front-yard landscaping for curb appeal starts at the front door, where home buyers' eyes land first. A planting bed flanking the entrance with two or three layered plants, tall in back and low in front, reads as cared-for even when the rest of the yard is plain. Fresh dark mulch costs little and makes the entry bed look deliberate, while skipping novelty planters and seasonal clutter keeps the listing photo focused.</p>",
    },
    {
      matchText:
        'If the door closes cleanly, has no rot, and the frame is solid, paint is the cheap fix. A front door repaint typically costs a fraction of a new door, and it shows up immediately in listing photos: buyers scrolling past a vacant listing see the color and the condition before anything else. Sand, prime, and use an exterior-grade paint, then shoot the entry on an overcast day so the color reads true.',
      replacementHtml:
        '<p>When a home\'s front door closes cleanly, has no wood rot, and sits in a solid frame, repainting the front door is the lowest-cost curb appeal upgrade. A front door repaint costs a fraction of a replacement door and stands out immediately in real estate listing photos, where buyers scrolling past a vacant listing judge entry color and condition first. Sand, prime, apply exterior-grade paint, and photograph the front door on an overcast day so the finish reads true.</p>',
    },
    {
      matchText:
        'A 1990s brass handle set, cracked sidelight glass, or a warped slab tells buyers the interior may be just as dated. Replacement makes sense when the door itself is the problem, not the finish. Whatever you choose, keep the photo honest: NAR guidance holds that listing photos should accurately represent the property, so fix the door rather than retouch it out (NAR).',
      replacementHtml:
        '<p>A dated 1990s brass handle set, cracked sidelight glass, or a warped front door slab signals to home buyers that the interior may be neglected too. Replacing the front door makes sense when the door structure itself fails rather than the paint finish. Whatever home sellers choose, NAR guidance holds that MLS listing photos must accurately represent the property, so repair or replace the front door physically rather than retouching it out (<a href="https://www.nar.realtor">NAR</a>).</p>',
    },
    {
      matchText:
        'A dark exterior reads as vacant even when the home is occupied. Porch and path lighting fixes that: warm bulbs at the front door, low fixtures along the walkway, and landscape lights on the biggest tree or shrub pull the eye toward the entrance instead of the shadows.',
      replacementHtml:
        '<p>A dark home exterior reads as vacant to buyers even when the house is occupied. Porch and path lighting solves the dark-exterior problem: warm bulbs at the front door, low fixtures along the walkway, and landscape uplights on the main tree or shrub draw the eye toward the entrance instead of the shadows.</p>',
    },
    {
      matchText:
        'Swap dim or mismatched bulbs for warm-white ones in matching fixtures. Light the walkway, the steps, and the house numbers so the entry is visible from the street. This costs a weekend and a few fixtures, and it shows up clearly in photos.',
      replacementHtml:
        '<p>Upgrading exterior porch and walkway fixtures with matching warm-white bulbs lights the front steps, path, and house numbers so the entrance reads clearly from the street after dark. Replacing dim exterior bulbs and installing matching path fixtures takes one weekend, costs only a few fixtures, and stands out clearly in dusk real estate listing photos.</p>',
    },
    {
      matchText:
        'A true twilight shot means scheduling a photographer at dusk, which adds cost and coordination. A day-to-dusk conversion does the same thing to an existing photo: golden-hour sky, warm glow in the windows. Our Digital Dwelling handles that conversion, along with gray-sky and brown-lawn fixes, in seconds, with 4K downloads ready for the MLS.',
      replacementHtml:
        '<p>Scheduling a real estate photographer for a true twilight exterior shoot adds cost and dusk timing coordination. A day-to-dusk twilight photo conversion gives an existing daylight exterior shot a golden-hour sky and warm interior window glow without a second shoot. Our Digital Dwelling handles day-to-dusk twilight conversions, along with gray-sky and brown-lawn fixes, in seconds with 4K downloads ready for the MLS.</p>',
    },
    {
      matchText:
        'If the yard is thin or the landscaping looks sparse, a few inexpensive touches help: mulch along the walkway, two matching planters by the door, and a lawn edge that is actually straight.',
      replacementHtml:
        '<p>When a home\'s front yard looks sparse before a listing shoot, three low-cost curb appeal touches add instant structure: fresh mulch along the walkway, two matching planters flanking the front door, and a straight lawn edge along the driveway.</p>',
    },
    {
      matchText:
        'Physical fixes only go so far if the shoot happens on a gray day or after a dry August. This is where photo fixes earn their keep: sky replacement turns a flat white sky blue, and lawn retouching turns brown grass green, so the exterior shot matches the effort you put in on the ground.',
      replacementHtml:
        '<p>Physical curb appeal prep only goes so far when a real estate listing shoot falls on a gray overcast day or after a dry August. Exterior photo editing fills the gap: sky replacement turns a flat white sky blue, and lawn retouching turns brown grass green so the MLS exterior photo reflects the on-site prep.</p>',
    },
    {
      matchText:
        'The same goes for the entry shot. If the porch still shows a bin or a cluttered corner after cleanup, digital item removal takes it out. Professional virtual staging and editing typically runs $20–$50 per image (Realtor discussion of virtual staging rates), which adds up fast when you stage several exterior shots per listing.',
      replacementHtml:
        '<p>Digital item removal cleans up front-entry listing photos when a trash bin, garden hose, or cluttered porch corner remains after physical staging. Professional virtual staging and real estate photo editing typically runs $20–$50 per image (<a href="https://reddit.sentinel-team.org/posts/1qv7a3a/snapshots/2026-02-04T01%3A00%3A24.308116Z">Realtor discussion of virtual staging rates</a>), which adds up quickly when agents edit several exterior shots per listing.</p>',
    },
    {
      matchText:
        'Shoot the exterior first, on the day the work is finished. Front door, walkway, landscaping, and house numbers are the shots buyers see in the first grid row, so take them in full daylight before the twilight conversion. Keep the original photos too, in case you need to show before-and-after context.',
      replacementHtml:
        '<p>Listing agents and photographers should shoot exterior curb appeal photos on the day yard and entryway prep finishes, while the lawn and walkway look cleanest. Because the front door, walkway, landscaping, and house numbers appear in the first MLS photo grid row, capture them in full daylight before creating a twilight conversion and keep the original daylight files for before-and-after reference.</p>',
    },
    {
      matchText:
        'Most high-impact fixes cost under $100 total: mowing and edging the lawn, a doormat, two potted plants, and new house numbers. A weekend of pressure washing and trim touch-ups adds rental equipment costs. Photo fixes like sky and lawn retouching typically run $20–$50 per image, though some tools offer them free with a trial.',
      replacementHtml:
        '<p>Most high-impact curb appeal improvements cost under $100 total: mowing and edging the lawn, adding a fresh doormat, placing two potted plants at the front door, and installing new house numbers. A weekend of pressure washing and trim paint touch-ups adds rental equipment costs, while exterior photo fixes like sky replacement and lawn retouching typically run $20–$50 per image unless handled with a free trial.</p>',
    },
    {
      matchText:
        'Yes. Browser-based tools handle both fixes without editing skills or special software. Our Digital Dwelling turns gray skies blue and brown lawns green, and results are ready in seconds with 4K downloads. The rule stays the same as any photo edit: adjust the sky and lighting, but keep the property itself exactly as a buyer would see it in person.',
      replacementHtml:
        '<p>Realtors and home sellers can fix a gray sky or brown lawn in exterior listing photos using browser-based AI tools with no Photoshop or editing skills required. Our Digital Dwelling turns overcast skies blue and dry lawns green in seconds with 4K MLS-ready downloads, while keeping the property itself unchanged from what buyers will see in person.</p>',
    },
    {
      matchText:
        'Mow, edge, and blow the walkway, then clear the porch of bins, hoses, and toys. That takes an hour and costs nothing. If the sky turns gray or the lawn still photographs brown, a sky and lawn retouch on the photos themselves is the fastest fallback, delivering the exterior shot you wanted without waiting on weather or grass recovery.',
      replacementHtml:
        '<p>The fastest zero-cost curb appeal improvement before a real estate listing shoot is mowing, edging, and blowing the walkway, then clearing trash bins, hoses, and toys off the front porch in under an hour. If weather turns gray or the lawn still photographs brown, sky and lawn photo retouching delivers an MLS-ready exterior shot without waiting on clear weather or grass recovery.</p>',
    },
  ],
  'sky-replacement-in-photoshop-tool-or-manual-mask': [
    {
      matchText:
        'The dialog ships with preset skies grouped by type, and you can load your own image as a sky. Pick one that matches the light direction in your photo: a sunset sky on a shot taken at noon will read as fake to anyone scrolling listings.',
      replacementHtml:
        "<p>Photoshop's Sky Replacement dialog ships with preset skies grouped by lighting type and lets photographers load custom sky photos. Choose a replacement sky that matches the sun angle in the exterior listing photo, because a sunset sky dropped onto a noon shot reads as fake to home buyers scrolling MLS listings.</p>",
    },
    {
      matchText: 'This is where realistic results are won or lost. The long paragraph worth quoting:',
      replacementHtml:
        "<p>Fine-tuning the lighting and edge sliders inside Photoshop's Sky Replacement dialog determines whether an edited real estate exterior photo looks natural to home buyers:</p>",
    },
    {
      matchText:
        'The sliders decide whether buyers believe the photo. Lighting Mode changes the color temperature of the foreground so the house looks lit by the same sun as the sky. Light Direction rotates where that light appears to come from; leave it wrong and shadows point one way while the sky says another. Edge Lighting adds a rim glow along rooflines and branches, which sells the composite but turns orange and obvious if you push it past around 50. Brightness and Scale control how the sky itself sits behind the home. Work top to bottom, zoom to 100%, and check the roofline and window glass, because those are the two places a bad blend shows first.',
      replacementHtml:
        "<p>Photoshop's Sky Replacement sliders determine whether home buyers trust an edited listing photo. Lighting Mode adjusts foreground color temperature so the house looks lit by the same sun as the replacement sky, while Light Direction rotates the apparent sun angle so shadows match the sky. Edge Lighting adds a rim glow along rooflines and branches that helps blend the composite but turns visibly orange past about 50, and Brightness and Scale position the sky behind the home. Work top to bottom, zoom to 100%, and inspect the roofline and window glass where bad blends appear first.</p>",
    },
    {
      matchText:
        "Before clicking OK, set Output to New Layers. That gives you the sky and the adjusted foreground on separate layers, so you can lower the sky's opacity, fix a stray edge with a brush, or undo one change without redoing the whole replacement. Flatten only when you export the final JPEG.",
      replacementHtml:
        "<p>Before clicking OK in Photoshop's Sky Replacement dialog, set Output to New Layers so the replacement sky and adjusted foreground stay editable on separate layers. Separate layers let real estate photo editors lower sky opacity, brush out stray roofline edges, or undo a single adjustment without redoing the sky swap, flattening only on final JPEG export.</p>",
    },
    {
      matchText:
        "Photoshop's Sky Replacement works well on a clean horizon with open sky above it. It fails when the sky shows up through something, or when the edge between sky and structure is busy. These are the three situations that break it most often on listing photos.",
      replacementHtml:
        "<p>Photoshop's automatic Sky Replacement tool works reliably on exterior listing photos with a clean horizon and open sky above the roofline. Automatic selection breaks down when sky appears through glass or behind busy roofline edges, especially in the three listing-photo scenarios below.</p>",
    },
    {
      matchText:
        "The tool struggles with complex edges where sky meets structure: gable ends, chimneys, TV antennas, neighboring rooflines. It can halo the edge, bleed the new sky into shingles, or leave a strip of the old sky along the roofline. Adobe's own guidance on making precise selections and masks in Photoshop (https://helpx.adobe.com/photoshop/user-guide.html) describes the manual masking workflow you need when automatic selection is not enough.",
      replacementHtml:
        "<p>Photoshop's automatic Sky Replacement tool struggles with complex architectural edges where sky meets gable ends, chimneys, TV antennas, or neighboring rooflines. Automatic masking can halo the edge, bleed the new sky into roof shingles, or leave a strip of gray sky along the roofline; Adobe's guidance on making precise selections and masks in Photoshop (https://helpx.adobe.com/photoshop/user-guide.html) covers the manual masking workflow required when automatic selection falls short.</p>",
    },
    {
      matchText:
        "Use Select Sky, then refine the edge with the Select and Mask workspace: paint in what the tool missed, brush out what it grabbed, and feather the edge by a pixel or two so the transition isn't a hard line. Save the mask as a channel so you can re-edit without rebuilding it. On a vacant listing with bare trees against a washed-out sky, expect this to take longer than the automatic route.",
      replacementHtml:
        "<p>Manual sky masking in Photoshop starts with Select Sky followed by edge refinement in the Select and Mask workspace: paint in missed sky gaps, brush out over-selected rooflines, and feather the edge by 1 to 2 pixels to avoid hard cut lines. Save the refined mask as a channel so you can re-edit without rebuilding it, and expect bare winter trees on a vacant listing photo to take longer than Photoshop's automatic sky swap.</p>",
    },
    {
      matchText:
        "The trade-off is control. Lightroom edits are adjustments to what the camera captured; Photoshop's swap replaces pixels wholesale, which is where over-the-top sunsets and erased rooflines creep in. Either way, NAR guidance tells agents to keep listing photos accurate and disclose material edits, so a replaced sky should stay believable rather than dramatic (NAR guidance on listing photo editing).",
      replacementHtml:
        '<p>The trade-off between Adobe Lightroom and Photoshop sky editing is pixel-level control. Lightroom adjusts exposure and color on the original sky the camera captured, whereas Photoshop\'s Sky Replacement swaps sky pixels wholesale, where over-the-top sunsets or erased rooflines can creep in. Either way, NAR guidance tells Realtors to keep listing photos accurate and disclose material edits so a replaced sky stays believable rather than dramatic (<a href="https://www.nar.realtor">NAR guidance on listing photo editing</a>).</p>',
    },
    {
      matchText:
        "If you shoot on a phone and have no Photoshop, AI tools do the whole edit for you. Here's how the common options line up for a solo agent:",
      replacementHtml:
        '<p>Solo real estate agents shooting exterior listing photos on a phone without Adobe Photoshop can use browser-based AI sky replacement tools to automate the full edit:</p>',
    },
    {
      matchText:
        'Budget context matters too. Per-image virtual staging from services like BoxBrownie is commonly quoted in the $20–$50 range per image by agents discussing costs (discussion of virtual staging pricing), so whatever tool you use, keep the edit proportionate to what the photo needs.',
      replacementHtml:
        '<p>Per-image photo editing budget matters for listing agents comparing DIY Photoshop sky masking against outsourced retouching. Per-image virtual staging from services like BoxBrownie is commonly quoted in the $20–$50 range by real estate agents (<a href="https://reddit.sentinel-team.org/posts/1qv7a3a/snapshots/2026-02-04T01%3A00%3A24.308116Z">discussion of virtual staging pricing</a>), so choose a workflow proportionate to what the exterior photo needs.</p>',
    },
    {
      matchText:
        'Zoom to 100% and scan the edges where sky meets rooflines, trees, and chimneys. Halos, hard cut lines, or a doorway the tool erased to fit furniture are the details that make a listing look off. Fix them with a small manual mask before the photo goes MLS-ready, or skip the editing entirely and have a tool like Our Digital Dwelling handle sky and lawn fixes for you in seconds.',
      replacementHtml:
        '<p>Before exporting an edited exterior listing photo for the MLS, zoom to 100% in Photoshop and scan every edge where the replacement sky meets rooflines, trees, and chimneys. Halos, hard cut lines, or accidentally clipped structural details make a listing look artificial; clean stray edges with a manual mask or use a browser-based tool like Our Digital Dwelling to handle sky and lawn fixes in seconds.</p>',
    },
    {
      matchText:
        'The usual causes are a mismatched light direction, a color temperature that disagrees with the light hitting the lawn and siding, and halos along rooflines or branches where the selection bled. Glass that still reflects the old gray sky is another giveaway. Zoom to 100%, check the roofline and windows first, and fix stray edges with a small manual mask.',
      replacementHtml:
        '<p>Fake-looking sky replacements in real estate listing photos usually come from mismatched sun direction, a sky color temperature that disagrees with the light hitting the lawn and siding, and selection halos along rooflines or branches. Window glass still reflecting the original gray sky is another giveaway, so zoom to 100% on rooflines and windows first and touch up stray edges with a manual mask.</p>',
    },
  ],
};

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function normalizeParagraphText(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

export function applySelfContainedCopyFixes(slug: string, rawHtml: string): string {
  const rewrites = ARTICLE_PARAGRAPH_REWRITES[slug];
  if (!rewrites || rewrites.length === 0 || !rawHtml) {
    return rawHtml;
  }

  const lookup = new Map<string, string>();
  for (const item of rewrites) {
    lookup.set(normalizeParagraphText(item.matchText), item.replacementHtml);
  }

  return rawHtml.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (fullMatch, innerHtml: string) => {
    const key = normalizeParagraphText(innerHtml);
    return lookup.get(key) ?? fullMatch;
  });
}
