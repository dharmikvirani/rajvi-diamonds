-- Backfill empty listing SEO fields using the catalogue snapshot.
-- The site appends the brand to the listing title automatically.
WITH listing_seo (slug, meta_title, meta_description) AS (
  VALUES
    ('animal-silhouette-cut', 'Animal Silhouette Diamond', 'Explore the Animal Silhouette Cut by Rajvi Diamonds, a figurative fancy cut with a recognizable outline for custom pendants and motif-led jewellery.'),
    ('car-silhouette-cut', 'Car Silhouette Diamond', 'Explore a car-shaped diamond with a side-profile silhouette. Ask Rajvi Diamonds about using the automotive motif in a custom pendant or jewellery design.'),
    ('christmas-tree-cut', 'Christmas Tree Diamond Cut', 'Explore a Christmas tree-shaped diamond with a tiered outline, suited to festive pendants, seasonal charms and custom jewellery from Rajvi Diamonds.'),
    ('circular-stone-arrangement', 'Circular Diamond Arrangement', 'Explore a circular arrangement of diamonds by Rajvi Diamonds, with stones placed around a central opening for a halo or open-circle jewellery design.'),
    ('cloud-silhouette-cut', 'Cloud Silhouette Diamond', 'Discover a cloud-shaped diamond with a softly rounded outline. Enquire with Rajvi Diamonds for celestial charms, pendants and custom jewellery.'),
    ('clover-silhouette-cut', 'Clover Silhouette Diamond', 'Explore the clover silhouette diamond by Rajvi Diamonds, a rounded botanical motif for a charm, pendant or jewellery design inspired by good fortune.'),
    ('cupcake-motif', 'Cupcake Diamond Motif', 'Explore the Cupcake Motif by Rajvi Diamonds, a sweet-themed diamond design for bakery-inspired charms, birthday gifts and playful custom jewellery.'),
    ('digit-0-cut', 'Digit 0 Diamond Cut', 'Explore the Digit 0 diamond cut from Rajvi Diamonds. Pair the zero-shaped stone with other numbers to mark a date or complete a custom number design.'),
    ('digit-1-cut', 'Digit 1 Diamond Cut', 'Discover a diamond shaped as the number 1 at Rajvi Diamonds. Use the digit on its own or combine it with others for a date, milestone or keepsake.'),
    ('digit-2-cut', 'Digit 2 Diamond Cut', 'Explore the number 2 diamond cut at Rajvi Diamonds, a figure-shaped stone for a special date, a two-digit pairing or a personalized charm.'),
    ('digit-3-cut', 'Digit 3 Diamond Cut', 'Discover the Digit 3 diamond cut by Rajvi Diamonds. Its curved number outline suits custom pendants, date combinations and milestone jewellery.'),
    ('digit-4-cut', 'Digit 4 Diamond Cut', 'Explore a diamond shaped like the number 4. See the angular digit at Rajvi Diamonds for personalized pendants, dates and number jewellery.'),
    ('digit-5-cut', 'Digit 5 Diamond Cut', 'Discover the number 5 diamond cut at Rajvi Diamonds, a distinctive digit for fifth-anniversary gifts, date jewellery or a custom number charm.'),
    ('digit-6-cut', 'Digit 6 Diamond Cut', 'Explore a diamond shaped like the number 6 at Rajvi Diamonds. Use the digit to mark an anniversary, add a date or personalize a custom pendant.'),
    ('digit-7-cut', 'Digit 7 Diamond Cut', 'Explore the Digit 7 diamond cut by Rajvi Diamonds. Set the angular number as a standalone motif or pair it with other digits for a meaningful date.'),
    ('digit-8-cut', 'Digit 8 Diamond Cut', 'Discover a number 8 diamond cut from Rajvi Diamonds, a two-loop outline for a personalized pendant, milestone gift or custom number pairing.'),
    ('digit-9-cut', 'Digit 9 Diamond Cut', 'Explore the number 9 diamond cut from Rajvi Diamonds for date pendants, milestone gifts and jewellery that pairs two or more diamond digits.'),
    ('dog-bone-cut', 'Dog Bone Diamond Cut', 'Explore the dog bone diamond cut by Rajvi Diamonds, a distinctive pet-inspired shape for custom charms, pendants and keepsakes for dog lovers.'),
    ('duck-silhouette-cut', 'Duck Silhouette Diamond', 'Explore a duck-shaped diamond with a recognizable bird profile. Enquire with Rajvi Diamonds about this animal motif for a charm or pendant.'),
    ('elephant-head-silhouette-cut', 'Elephant Head Silhouette Diamond', 'Discover a diamond cut shaped like an elephant head. Explore the animal silhouette at Rajvi Diamonds for custom pendants, charms and symbolic jewellery.'),
    ('faceted-pointed-arm-cross-cut', 'Faceted Pointed-Arm Cross Diamond', 'Explore a diamond cross cut with pointed arms and visible facets. Enquire with Rajvi Diamonds about using it in a pendant or symbolic jewellery design.'),
    ('five-point-star-cut', 'Five-Point Star Diamond Cut', 'Discover a five-point star diamond with a classic celestial outline. Explore the shape at Rajvi Diamonds for pendants, earrings and custom jewellery.'),
    ('flame-silhouette-cut', 'Flame Silhouette Diamond', 'Explore a flame-shaped diamond with an upward taper and a flowing profile, suited to expressive pendants and bespoke jewellery from Rajvi Diamonds.'),
    ('flared-cross-arrangement', 'Flared Cross Diamond Arrangement', 'Explore the Flared Cross Arrangement by Rajvi Diamonds, a diamond composition with arms that widen at the ends for a distinctive cross pendant.'),
    ('flying-bird-silhouette-cut', 'Flying Bird Silhouette Diamond', 'Explore a flying bird-shaped diamond with outstretched wings. Enquire with Rajvi Diamonds about this silhouette for nature-inspired custom jewellery.'),
    ('four-petal-flower-parcel', 'Four-Petal Flower Diamond Parcel', 'Explore the Four-Petal Flower Parcel by Rajvi Diamonds, a floral diamond grouping for a petal-shaped jewellery design or custom setting.'),
    ('hamsa-hand-silhouette-cut', 'Hamsa Hand Silhouette Diamond', 'Explore a hamsa hand-shaped diamond from Rajvi Diamonds, a symbolic silhouette for custom pendants, charms and hand-motif jewellery.'),
    ('horse-head-silhouette-parcel', 'Horse-Head Diamond Parcel', 'Explore the Horse-Head Silhouette Parcel by Rajvi Diamonds and enquire about this equestrian-inspired diamond grouping for a custom jewellery design.'),
    ('kitty-head-cut', 'Kitty-Head Diamond Cut', 'Discover a diamond cut in the shape of a kitty head. See the cat silhouette at Rajvi Diamonds for playful charms, pendants and custom jewellery.'),
    ('letter-a-cut', 'Letter A Diamond Cut', 'Discover the Letter A diamond cut by Rajvi Diamonds. Set the uppercase A as a signature initial or combine it with other letters in a monogram.'),
    ('letter-b-cut', 'Letter B Diamond Cut', 'Explore an uppercase B diamond cut at Rajvi Diamonds. The double-curve letter is suited to an initial pendant, monogram or custom charm.'),
    ('letter-c-cut', 'Letter C Diamond Cut', 'Discover the Letter C diamond cut from Rajvi Diamonds, an open crescent-shaped initial for personalized pendants, charms and monograms.'),
    ('letter-d-cut', 'Letter D Diamond Cut', 'Explore a diamond shaped as the capital letter D. Ask Rajvi Diamonds about this rounded initial for monogram pendants and personalized jewellery.'),
    ('letter-e-cut', 'Letter E Diamond Cut', 'Explore an uppercase E diamond cut from Rajvi Diamonds. Use the straight-lined initial in a pendant, custom name design or letter charm.'),
    ('letter-f-cut', 'Letter F Diamond Cut', 'Discover the Letter F diamond cut at Rajvi Diamonds, a crisp uppercase initial for custom monograms, letter pendants and personalized jewellery.'),
    ('letter-g-cut', 'Letter G Diamond Cut', 'Explore the Letter G diamond cut by Rajvi Diamonds, a rounded uppercase shape with a distinct interior stroke for an initial or monogram piece.'),
    ('letter-h-cut', 'Letter H Diamond Cut', 'Discover a diamond shaped as a capital H. Explore the crossbar silhouette at Rajvi Diamonds for an initial pendant, charm or custom name design.'),
    ('letter-i-cut', 'Letter I Diamond Cut', 'Explore the uppercase I diamond cut at Rajvi Diamonds. Add the letter to an initial pendant, a personalized name design or a diamond monogram.'),
    ('letter-j-cut', 'Letter J Diamond Cut', 'Discover the Letter J diamond cut from Rajvi Diamonds, an uppercase initial with a curved lower stroke for custom pendants, charms and name jewellery.'),
    ('letter-k-cut', 'Letter K Diamond Cut', 'Explore a diamond shaped like the letter K. See the angled uppercase initial at Rajvi Diamonds for a personalized pendant or monogram setting.'),
    ('letter-l-cut', 'Letter L Diamond Cut', 'Explore the Letter L diamond cut at Rajvi Diamonds, a right-angled uppercase initial for letter pendants, charms and personalized name jewellery.'),
    ('letter-m-cut', 'Letter M Diamond Cut', 'Discover an uppercase M diamond cut by Rajvi Diamonds. Feature its angular outline in a signature initial pendant or a multi-letter monogram.'),
    ('letter-n-cut', 'Letter N Diamond Cut', 'Explore the Letter N diamond cut at Rajvi Diamonds, a capital initial with a diagonal stroke for personalized charms, pendants or name designs.'),
    ('letter-o-cut', 'Letter O Diamond Cut', 'Discover a diamond cut in the shape of a capital O. Explore the rounded letter at Rajvi Diamonds for a monogram, initial pendant or name design.'),
    ('letter-p-cut', 'Letter P Diamond Cut', 'Explore the Letter P diamond cut at Rajvi Diamonds, a curved uppercase initial for custom pendants, personalized charms and multi-letter designs.'),
    ('letter-q-cut', 'Letter Q Diamond Cut', 'Discover the Letter Q diamond cut at Rajvi Diamonds, pairing a rounded outline with a distinctive tail for custom initial and monogram jewellery.'),
    ('letter-r-cut', 'Letter R Diamond Cut', 'Explore a diamond shaped as the capital letter R. See the curved top and angled leg at Rajvi Diamonds for initial pendants and custom monograms.'),
    ('letter-s-cut', 'Letter S Diamond Cut', 'Discover the Letter S diamond cut at Rajvi Diamonds, a curved uppercase initial for personalized pendants, letter charms and name jewellery.'),
    ('letter-t-cut', 'Letter T Diamond Cut', 'Explore the Letter T diamond cut by Rajvi Diamonds. The crossbar silhouette suits a standalone initial, paired letters or a custom name setting.'),
    ('letter-u-cut', 'Letter U Diamond Cut', 'Discover the Letter U diamond cut at Rajvi Diamonds, a curved-bottom uppercase initial for custom charms, initial pendants and monograms.'),
    ('letter-v-cut', 'Letter V Diamond Cut', 'Explore a diamond shaped as the capital letter V. Discover the pointed initial at Rajvi Diamonds for monogram jewellery and custom pendants.'),
    ('letter-w-cut', 'Letter W Diamond Cut', 'Discover the Letter W diamond cut by Rajvi Diamonds, a zigzag uppercase initial for personalized charms, pendants and custom name jewellery.'),
    ('letter-x-cut', 'Letter X Diamond Cut', 'Explore an uppercase X diamond cut from Rajvi Diamonds. Use the crossed outline as a letter initial or a geometric accent in a custom jewellery design.'),
    ('letter-y-cut', 'Letter Y Diamond Cut', 'Explore the Letter Y diamond cut at Rajvi Diamonds, a forked uppercase shape for custom initial pendants, letter charms and name jewellery.'),
    ('letter-z-cut', 'Letter Z Diamond Cut', 'Discover the Letter Z diamond cut by Rajvi Diamonds, an uppercase letter with an angular diagonal for personalized pendants and custom monograms.'),
    ('lips-silhouette-cut', 'Lips Silhouette Diamond', 'Explore the lips silhouette diamond by Rajvi Diamonds, a lip-shaped fancy cut for expressive pendants, charms and novelty jewellery.'),
    ('mouse-ear-silhouette-cut', 'Mouse-Ear Silhouette Diamond', 'Explore a mouse-ear silhouette diamond with a rounded profile. Enquire with Rajvi Diamonds about using this playful outline in a custom charm.'),
    ('numeric-cut-collection-0-9', 'Numeric Diamond Cut Collection 0–9', 'Explore diamond cuts shaped as digits 0 through 9 at Rajvi Diamonds. Choose numbers for dates, anniversaries and personalized jewellery designs.'),
    ('oval-cut', 'Oval Cut Diamond', 'Explore the Oval Cut diamond from Rajvi Diamonds, an elongated shape with rounded ends that suits classic rings, pendants and custom settings.'),
    ('pointed-cross-arrangement', 'Pointed Cross Diamond Arrangement', 'Discover a diamond arrangement that forms a pointed cross. Explore the shape at Rajvi Diamonds for pendants and symbolic custom jewellery.'),
    ('pointed-trefoil-cut', 'Pointed Trefoil Diamond Cut', 'Explore the Pointed Trefoil Cut from Rajvi Diamonds, a three-part diamond silhouette with pointed tips for botanical and geometric jewellery designs.'),
    ('rabbit-silhouette-cut', 'Rabbit Silhouette Diamond', 'Discover a rabbit-shaped diamond with a recognizable ear silhouette. Explore the fancy cut at Rajvi Diamonds for custom charms and animal-themed jewellery.'),
    ('rose-octagone', 'Rose Octagone Diamond Cut', 'Explore the Rose Octagone diamond from Rajvi Diamonds, an eight-sided outline with rose-style faceting for geometric rings and bespoke jewellery.'),
    ('rounded-wing-butterfly-cut', 'Rounded-Wing Butterfly Diamond', 'Discover a butterfly-shaped diamond with rounded wings. Explore the outline at Rajvi Diamonds for nature-inspired pendants, earrings or charms.'),
    ('seated-figure-silhouette-cut', 'Seated Buddha Diamond Cut', 'Explore the Seated Buddha Cut by Rajvi Diamonds, a diamond silhouette shaped as a seated figure for symbolic pendants and custom jewellery.'),
    ('six-point-star-cut', 'Six-Point Star Diamond Cut', 'Explore a six-point star diamond with a symmetric geometric outline. Enquire with Rajvi Diamonds about using it in a pendant or custom setting.'),
    ('standing-dog-silhouette-cut', 'Standing Dog Silhouette Diamond', 'Discover a diamond shaped like a standing dog. Explore the profile at Rajvi Diamonds for pet-inspired pendants, charms and custom keepsakes.'),
    ('straight-arm-cross-cut', 'Straight-Arm Cross Diamond', 'Explore a cross-shaped diamond with straight arms. Ask Rajvi Diamonds about using this clean geometric outline in a pendant or custom jewellery setting.'),
    ('swan-silhouette-cut', 'Swan Silhouette Diamond', 'Explore a swan-shaped diamond with a curved neck and bird profile. See the silhouette at Rajvi Diamonds for nature-inspired jewellery designs.'),
    ('swept-wing-butterfly-cut', 'Swept-Wing Butterfly Diamond', 'Explore a butterfly-shaped diamond with swept wings. Ask Rajvi Diamonds about this silhouette for custom earrings, pendants or nature-inspired jewellery.'),
    ('teddy-bear-silhouette-cut', 'Teddy Bear Silhouette Diamond', 'Explore a teddy bear-shaped diamond from Rajvi Diamonds, a playful silhouette for keepsake pendants, charms and custom gift jewellery.'),
    ('three-lobe-novelty-cut', 'Three-Lobe Novelty Diamond Cut', 'Explore a novelty diamond cut with a three-lobe outline. Enquire with Rajvi Diamonds about using this rounded motif in a charm or pendant.'),
    ('thumbs-up-silhouette', 'Thumbs-Up Diamond Silhouette', 'Explore the Thumbs-Up Silhouette by Rajvi Diamonds, a diamond cut in the shape of a familiar hand gesture for novelty charms and pendants.'),
    ('turtle-silhouette-cut', 'Turtle Silhouette Diamond', 'Explore a turtle-shaped diamond from Rajvi Diamonds, an animal silhouette with a rounded shell profile for custom charms and nature-inspired jewellery.'),
    ('uae-map-cut', 'UAE Map Diamond Cut', 'Discover a diamond cut in the outline of the United Arab Emirates. Explore the UAE Map Cut at Rajvi Diamonds for pendants and custom keepsakes.')
),
updated AS (
  UPDATE public.diamonds AS diamond
  SET
    seo_title = CASE
      WHEN diamond.seo_title ~ '[^[:space:]]' THEN diamond.seo_title
      ELSE listing.meta_title
    END,
    seo_description = CASE
      WHEN diamond.seo_description ~ '[^[:space:]]' THEN diamond.seo_description
      ELSE listing.meta_description
    END
  FROM listing_seo AS listing
  WHERE diamond.slug = listing.slug
    AND (
      NOT COALESCE(diamond.seo_title ~ '[^[:space:]]', false)
      OR NOT COALESCE(diamond.seo_description ~ '[^[:space:]]', false)
    )
  RETURNING diamond.slug
)
SELECT
  (SELECT count(*) FROM listing_seo) AS prepared_listings,
  (SELECT count(*) FROM updated) AS updated_listings,
  ARRAY(
    SELECT listing.slug
    FROM listing_seo AS listing
    WHERE NOT EXISTS (SELECT 1 FROM public.diamonds AS diamond WHERE diamond.slug = listing.slug)
    ORDER BY listing.slug
  ) AS missing_snapshot_listings,
  ARRAY(
    SELECT diamond.slug
    FROM public.diamonds AS diamond
    WHERE NOT EXISTS (SELECT 1 FROM listing_seo AS listing WHERE listing.slug = diamond.slug)
      AND (
        NOT COALESCE(diamond.seo_title ~ '[^[:space:]]', false)
        OR NOT COALESCE(diamond.seo_description ~ '[^[:space:]]', false)
      )
    ORDER BY diamond.slug
  ) AS other_listings_missing_seo;
